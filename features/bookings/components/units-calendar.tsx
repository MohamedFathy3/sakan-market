"use client";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PricingCalculator } from "@/features/listings/domain/pricing-calculator";
import { useListingMutations } from "@/features/listings/hooks/use-listings";
import type { Listing } from "@/features/listings/types/listing.types";
import { addDays, isWeekend, nightsBetween } from "@/lib/date";
import { cn, formatPrice } from "@/lib/utils";
import { useBookingStatus } from "../hooks/use-bookings";
import { BOOKING_LABELS, type Booking } from "../types/booking.types";
import { ManualBookingDialog, type BookingDraft } from "./manual-booking-dialog";
import { arabicNumber, formatDay, todayIso } from "./month-calendar";

const SHORT_DAYS = ["أحد", "إثنين", "ثلاثاء", "أربع", "خميس", "جمعة", "سبت"];
const SPECIAL = "سعر خاص";
const VIEWS = { fortnight: { label: "أسبوعين", days: 14 }, month: { label: "شهر", days: 30 } } as const;
type View = keyof typeof VIEWS;

interface Range { listingId: string; from: string; to: string } // to = آخر ليلة (شامل)

const groupOf = (l: Listing) => l.phase || l.zone || l.city;

// تقويم كل الوحدات: صفوف الوحدات × أيام. اختار أيام من وحدة وبعدها اقفلها أو حط سعر خاص أو سجّل حجز
export function UnitsCalendar({ listings, bookings }: { listings: Listing[]; bookings: Booking[] }) {
  const { settings } = useListingMutations();
  const statusChange = useBookingStatus();
  const [today] = useState(todayIso);
  const [start, setStart] = useState(today);
  const [view, setView] = useState<View>("fortnight");
  const [group, setGroup] = useState("");
  const [search, setSearch] = useState("");
  const [prices, setPrices] = useState(true);
  const [anchor, setAnchor] = useState<{ listingId: string; date: string } | null>(null);
  const [range, setRange] = useState<Range | null>(null);
  const [special, setSpecial] = useState<string | null>(null);
  const [draft, setDraft] = useState<BookingDraft | null>(null);
  const [selected, setSelected] = useState<Booking | null>(null);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [message, setMessage] = useState("");

  const length = VIEWS[view].days;
  const days = useMemo(() => Array.from({ length }, (_, i) => addDays(start, i)), [start, length]);
  const end = days[length - 1];
  const groups = [...new Set(listings.map(groupOf))];
  const needle = search.trim();
  const rows = listings.filter((l) => (!group || groupOf(l) === group) && (!needle || l.title.includes(needle)));
  const live = bookings.filter((b) => b.status !== "cancelled");

  const close = () => { setAnchor(null); setRange(null); setSpecial(null); setMessage(""); };

  const pick = (listingId: string, date: string) => {
    setMessage("");
    if (!anchor || anchor.listingId !== listingId) {
      setAnchor({ listingId, date });
      setRange(null);
      return;
    }
    const [from, to] = [anchor.date, date].sort();
    setRange({ listingId, from, to });
    setAnchor(null);
  };

  const inRange = (listingId: string, date: string) =>
    (range?.listingId === listingId && date >= range.from && date <= range.to) || (anchor?.listingId === listingId && anchor.date === date);

  const listing = range && listings.find((l) => l.id === range.listingId);
  const checkOut = range ? addDays(range.to, 1) : "";
  const nights = range ? nightsBetween(range.from, checkOut) : 0;
  const rangeDays = range ? Array.from({ length: nights }, (_, i) => addDays(range.from, i)) : [];
  const bookedInRange = !!listing && live.some((b) => b.listingId === listing.id && b.status === "confirmed" && range!.from < b.checkOut && checkOut > b.checkIn);
  const allClosed = !!listing && rangeDays.every((d) => listing.blocked?.includes(d));
  const estimate = listing && range ? new PricingCalculator(listing).quote(range.from, checkOut).total : 0;

  const run = async (action: () => Promise<unknown>, done: string) => {
    try {
      await action();
      setMessage(done);
      setRange(null);
      setSpecial(null);
    } catch (error) {
      setMessage((error as Error).message);
    }
  };

  const toggleBlock = () => listing && run(() => {
    const current = listing.blocked ?? [];
    const blocked = allClosed ? current.filter((d) => !rangeDays.includes(d)) : [...new Set([...current, ...rangeDays])].sort();
    return settings.mutateAsync({ id: listing.id, blocked });
  }, allClosed ? "اتفتحت الأيام" : "اتقفلت الأيام");

  const applySpecial = (price: number) => listing && run(() => {
    if (!(price > 0)) throw new Error("اكتب سعر أكبر من صفر");
    const current = listing.pricing ?? { months: {}, occasions: [] };
    const occasion = { id: crypto.randomUUID(), name: SPECIAL, from: range!.from, to: range!.to, price };
    // الجديد في الأول عشان ياخد الأولوية، وأي سعر خاص قديم جواه بيتشال
    const rest = current.occasions.filter((o) => !(o.name === SPECIAL && o.from >= occasion.from && o.to <= occasion.to));
    return settings.mutateAsync({ id: listing.id, pricing: { ...current, occasions: [occasion, ...rest] } });
  }, "اتحدد السعر الخاص");

  const shift = (direction: 1 | -1) => setStart(addDays(start, direction * length));

  return (
    <div className="units-cal">
      <div className="cal-toolbar">
        <Button type="button" onClick={() => setDraft({ listingId: rows[0]?.id ?? listings[0]?.id ?? "", checkIn: today, checkOut: addDays(today, 1) })} disabled={listings.length === 0}>+ حجز جديد</Button>
        <div className="cal-chips" role="group" aria-label="المكان">
          {["", ...groups].map((name) => (
            <button key={name} type="button" aria-pressed={group === name} onClick={() => setGroup(name)}>{name || "الكل"}</button>
          ))}
        </div>
      </div>
      <div className="cal-toolbar">
        <div className="cal-nav">
          <button type="button" onClick={() => shift(-1)} aria-label="الفترة السابقة">→</button>
          <strong>{formatDay(start, { weekday: "long", day: "numeric" })} - {formatDay(end, { weekday: "long", day: "numeric", month: "long" })}</strong>
          <button type="button" onClick={() => shift(1)} aria-label="الفترة التالية">←</button>
          <button type="button" className="cal-today" onClick={() => setStart(today)}>النهاردة</button>
        </div>
        <div className="seg" role="group" aria-label="العرض">
          {(Object.keys(VIEWS) as View[]).map((key) => <button key={key} type="button" aria-pressed={view === key} onClick={() => setView(key)}>{VIEWS[key].label}</button>)}
        </div>
        <label className="switch cal-prices"><span>الأسعار</span><input type="checkbox" checked={prices} onChange={(e) => setPrices(e.target.checked)} /></label>
        {listings.length > 1 && <Input className="max-w-52" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="دور على وحدة" aria-label="بحث عن وحدة" />}
      </div>

      <ul className="calendar-legend">
        <li className="is-edge">مؤكد</li>
        <li className="is-pending">مستني العربون</li>
        <li className="is-closed">مقفول</li>
        <li className="is-weekend">ويكند</li>
      </ul>

      <div className="cal-scroll">
        <div className="cal-grid" style={{ "--n": length } as React.CSSProperties}>
          <div className="cal-row cal-head">
            <div className="cal-unit">{rows.length} وحدة</div>
            {days.map((date, i) => (
              <div key={date} className={cn("cal-daytitle", isWeekend(date) && "is-weekend", date === today && "is-today")} style={{ gridColumn: i + 2 }}>
                <small>{SHORT_DAYS[new Date(date).getUTCDay()]}</small>
                <b>{arabicNumber(Number(date.slice(8)))}</b>
              </div>
            ))}
          </div>

          {rows.length === 0 && <p className="p-6 text-center text-sm text-muted">مفيش وحدات مطابقة.</p>}
          {rows.map((l) => {
            const calc = new PricingCalculator(l);
            const mine = live.filter((b) => b.listingId === l.id && b.checkIn <= end && b.checkOut > start);
            return (
              <div key={l.id} className="cal-row">
                <div className="cal-unit">
                  <img src={l.imageUrl} alt="" />
                  <span><b>{l.title}</b><small>{groupOf(l)}</small></span>
                </div>
                {days.map((date, i) => {
                  const closed = l.blocked?.includes(date);
                  return (
                    <button
                      key={date}
                      type="button"
                      style={{ gridColumn: i + 2 }}
                      className={cn("cal-cell", isWeekend(date) && "is-weekend", closed && "is-closed", date < today && "is-past", inRange(l.id, date) && "is-selected")}
                      aria-label={`${l.title} ${formatDay(date)}`}
                      aria-pressed={inRange(l.id, date)}
                      onClick={() => pick(l.id, date)}
                    >
                      {closed ? "×" : prices ? arabicNumber(calc.nightPrice(date)) : ""}
                    </button>
                  );
                })}
                {mine.map((b) => {
                  const first = Math.max(0, days.indexOf(b.checkIn) === -1 ? 0 : days.indexOf(b.checkIn));
                  const last = Math.min(length - 1, days.indexOf(addDays(b.checkOut, -1)) === -1 ? length - 1 : days.indexOf(addDays(b.checkOut, -1)));
                  return (
                    <button
                      key={b.id}
                      type="button"
                      className={cn("cal-bar", b.status === "new" && "is-pending")}
                      style={{ gridColumn: `${first + 2} / span ${last - first + 1}` }}
                      title={`${b.name} • ${BOOKING_LABELS[b.status]}`}
                      onClick={() => { close(); setSelected(b); }}
                    >
                      {b.name}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
      {anchor && !range && <p className="cal-hint" role="status">اختار آخر ليلة في الفترة (دوس على نفس اليوم لو ليلة واحدة).</p>}
      {!anchor && !range && <p className="cal-hint">دوس على أول يوم وبعدها آخر يوم علشان تقفل أو تحط سعر خاص أو تسجل حجز.</p>}
      {message && !range && <p className="cal-hint font-bold" role="status">{message}</p>}

      {range && listing && (
        <div className="cal-popup" role="dialog" aria-label="اختيار أيام" onClick={(event) => event.target === event.currentTarget && close()}>
          <div className="panel">
            <h3>اخترت {arabicNumber(nights)} {nights === 1 ? "ليلة" : "ليالي"}</h3>
            <p>{listing.title}، من {formatDay(range.from, { weekday: "long", day: "numeric", month: "long" })} لحد {formatDay(checkOut, { weekday: "long", day: "numeric", month: "long" })}</p>
            <p className="cal-estimate">بالأسعار الحالية حوالي {formatPrice(estimate)}</p>
            {bookedInRange && <p role="alert" className="text-sm text-destructive">فيه حجز مؤكد في الأيام دي، اختار أيام تانية.</p>}
            {message && <p role="alert" className="text-sm text-destructive">{message}</p>}
            {special === null ? (
              <div className="cal-actions">
                <Button type="button" disabled={bookedInRange} onClick={() => { setDraft({ listingId: listing.id, checkIn: range.from, checkOut }); close(); }}>سجل حجز</Button>
                <Button type="button" variant="outline" disabled={settings.isPending || (bookedInRange && !allClosed)} onClick={toggleBlock}>{allClosed ? "افتح الأيام" : "اقفل الأيام"}</Button>
                <Button type="button" variant="outline" onClick={() => setSpecial("")}>سعر خاص</Button>
              </div>
            ) : (
              <form className="cal-actions" onSubmit={(event) => { event.preventDefault(); applySpecial(Number(special)); }}>
                <Input type="number" min="1" autoFocus value={special} onChange={(e) => setSpecial(e.target.value)} placeholder="سعر الليلة بالجنيه" aria-label="سعر الليلة" />
                <Button type="submit" disabled={settings.isPending}>تطبيق على {arabicNumber(nights)} ليالي</Button>
                <Button type="button" variant="outline" onClick={() => setSpecial(null)}>رجوع</Button>
              </form>
            )}
            <button type="button" className="cal-cancel" onClick={close}>إلغاء</button>
          </div>
        </div>
      )}

      {selected && (
        <div className="cal-popup" role="dialog" aria-label="تفاصيل الحجز" onClick={(event) => event.target === event.currentTarget && setSelected(null)}>
          <div className="panel">
            <h3>{selected.name}</h3>
            <p>{selected.listingTitle}</p>
            <dl className="details-table">
              <div><dt>الوصول</dt><dd>{formatDay(selected.checkIn, { day: "numeric", month: "long", weekday: "long" })}</dd></div>
              <div><dt>المغادرة</dt><dd>{formatDay(selected.checkOut, { day: "numeric", month: "long", weekday: "long" })}</dd></div>
              <div><dt>الإجمالي</dt><dd>{formatPrice(selected.total)}</dd></div>
              {selected.paid ? <div><dt>المدفوع</dt><dd>{formatPrice(selected.paid)} • الباقي {formatPrice(Math.max(selected.total - selected.paid, 0))}</dd></div> : null}
              {selected.phone && <div><dt>الموبايل</dt><dd dir="ltr">{selected.phone}</dd></div>}
              {selected.source && <div><dt>المصدر</dt><dd>{selected.source}</dd></div>}
              {selected.notes && <div><dt>ملاحظات</dt><dd>{selected.notes}</dd></div>}
              <div><dt>الحالة</dt><dd>{BOOKING_LABELS[selected.status]}</dd></div>
            </dl>
            {statusChange.error && <p role="alert" className="text-sm text-destructive">{statusChange.error.message}</p>}
            <div className="cal-actions">
              <Button type="button" variant="outline" onClick={() => { setEditingBooking(selected); setSelected(null); }}>تعديل الحجز</Button>
              {selected.status !== "confirmed" && <Button type="button" disabled={statusChange.isPending} onClick={() => statusChange.mutate({ id: selected.id, status: "confirmed" }, { onSuccess: () => setSelected(null) })}>أكد الحجز</Button>}
              <Button type="button" variant="outline" disabled={statusChange.isPending} onClick={() => window.confirm(`تلغي حجز ${selected.name}؟`) && statusChange.mutate({ id: selected.id, status: "cancelled" }, { onSuccess: () => setSelected(null) })}>الغي الحجز</Button>
            </div>
            <button type="button" className="cal-cancel" onClick={() => setSelected(null)}>إغلاق</button>
          </div>
        </div>
      )}

      <ManualBookingDialog
        listings={listings}
        draft={draft}
        booking={editingBooking}
        onClose={() => { setDraft(null); setEditingBooking(null); }}
      />
    </div>
  );
}
