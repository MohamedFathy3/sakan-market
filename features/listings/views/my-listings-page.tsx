"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { QueryState } from "@/components/dashboard/query-state";
import { RoleOnly } from "@/features/auth/components/can";
import { useAuth } from "@/features/auth/context/auth-context";
import { SELLERS } from "@/features/auth/domain/roles";
import { useBookings } from "@/features/bookings/hooks/use-bookings";
import { useCleaningMutations } from "@/features/cleaning/hooks/use-cleaning";
import { PROMOTION_COSTS } from "@/features/points/config/costs";
import { PointsBalance } from "@/features/points/components/points-balance";
import { usePointsMutations } from "@/features/points/hooks/use-points";
import { ShareUnitsLink } from "@/features/sales/components/share-units-link";
import { useListingMutations, useMyListings } from "@/features/listings/hooks/use-listings";
import { rentPeriodOf } from "@/features/listings/domain/rent-period";
import { STATUS_LABELS, type Listing } from "@/features/listings/types/listing.types";
import { placeOfListing } from "@/features/listings/wizard/wizard-state";
import { addDays, today } from "@/lib/date";
import { formatNumber } from "@/lib/number-format";
import { matchesSearch } from "@/lib/text";
import { formatPrice } from "@/lib/utils";

type Filter = "all" | "night" | "month" | "sale" | "review" | `place:${string}`;
const WEEKDAYS = ["الأحد", "الاتنين", "التلات", "الأربع", "الخميس", "الجمعة", "السبت"];

const roomsText = (n: number) => (n === 1 ? "غرفة" : n === 2 ? "غرفتين" : `${formatNumber(n)} غرف`);

// قايمة الوحدات في لوحة التحكم: بحث، فلاتر بالعدد، والنهارده متاحة ولا محجوزة، وتظهر على الموقع ولا لأ
export function MyListingsPage() {
  const role = useAuth().user?.role;
  const admin = role === "admin";
  const owner = role === "owner" || role === "company";
  const query = useMyListings();
  const bookings = useBookings().data ?? [];
  const { moderate, remove, settings } = useListingMutations();
  const { request: cleaning } = useCleaningMutations();
  const { promote } = usePointsMutations();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState<string[]>([]);
  const [menu, setMenu] = useState("");
  const [notice, setNotice] = useState("");
  const menuBox = useRef<HTMLDivElement>(null);
  const error = moderate.error ?? remove.error ?? cleaning.error ?? promote.error ?? settings.error;

  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent) => { if (!menuBox.current?.contains(e.target as Node)) setMenu(""); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [menu]);

  // النهارده: محجوزة لحد يوم كذا، مقفولة، ولا متاحة
  const now = today();
  const todayStatus = (l: Listing) => {
    if (l.purpose !== "rent" || rentPeriodOf(l) === "monthly") return null;
    const stay = bookings.find((b) => b.listingId === l.id && b.status !== "cancelled" && b.checkIn <= now && b.checkOut > now);
    if (stay) {
      const out = stay.checkOut;
      const label = out === addDays(now, 1) ? "لبكره" : Date.parse(out) - Date.parse(now) < 7 * 86_400_000 ? `لحد ${WEEKDAYS[new Date(out).getUTCDay()]}` : `لحد ${out.slice(8)}/${out.slice(5, 7)}`;
      return { kind: "booked", text: `محجوزة ${label}` };
    }
    if (l.blocked?.includes(now)) return { kind: "blocked", text: "مقفولة النهارده" };
    return { kind: "free", text: "متاحة النهارده" };
  };

  const toggleHidden = (l: Listing) => settings.mutate({ id: l.id, hidden: !l.hidden });

  return (
    <RoleOnly roles={SELLERS}>
      <QueryState query={query}>
        {(all) => {
          const kind = (l: Listing) => (l.purpose === "sale" ? "sale" : rentPeriodOf(l) === "monthly" ? "month" : "night");
          const places = Object.entries(all.reduce<Record<string, number>>((acc, l) => { const p = placeOfListing(l); if (p) acc[p] = (acc[p] ?? 0) + 1; return acc; }, {}))
            .sort((a, b) => b[1] - a[1]).slice(0, 6);
          const pending = all.filter((l) => l.status !== "approved").length;
          type Chip = { value: Filter; label: string; n: number };
          const base: Chip[] = [
            { value: "all", label: "الكل", n: all.length },
            { value: "night", label: "بالليلة", n: all.filter((l) => kind(l) === "night").length },
            { value: "month", label: "شهري", n: all.filter((l) => kind(l) === "month").length },
            { value: "sale", label: "للبيع", n: all.filter((l) => kind(l) === "sale").length },
          ];
          if (pending) base.push({ value: "review", label: "مش منشورة", n: pending });
          places.forEach(([p, n]) => base.push({ value: `place:${p}`, label: p, n }));
          const chips = base.filter((c) => c.value === "all" || c.n > 0);
          const rows = all.filter((l) =>
            (filter === "all" || (filter === "review" ? l.status !== "approved" : filter.startsWith("place:") ? placeOfListing(l) === filter.slice(6) : kind(l) === filter)) &&
            (!search.trim() || matchesSearch(search, [l.title, l.code, l.city, l.zone, l.village, l.phase])));
          const allOn = rows.length > 0 && rows.every((r) => selected.includes(r.id));
          const chosen = all.filter((l) => selected.includes(l.id));
          const bulkHidden = async (hidden: boolean) => {
            for (const l of chosen) await settings.mutateAsync({ id: l.id, hidden });
            setNotice(`${hidden ? "اتخفت" : "ظهرت"} ${formatNumber(chosen.length)} وحدات`);
            setSelected([]);
          };

          return (
            <div className="units">
              <header className="units-head">
                <h1>الوحدات <small>{formatNumber(all.length)} وحدة</small></h1>
                <Link href="/dashboard/listings/new" className="units-new"><span aria-hidden>+</span> وحدة جديدة</Link>
              </header>

              {(admin || role === "owner" || role === "broker") && (
                <nav className="units-tabs" aria-label="الأقسام">
                  <span className="on">الوحدات {formatNumber(all.length)}</span>
                  <Link href="/dashboard/activities">خدمات وأنشطة</Link>
                </nav>
              )}

              <div className="units-filters">
                <label className="units-search">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M11 4a7 7 0 1 1 0 14a7 7 0 1 1 0-14M20 20l-4-4" /></svg>
                  <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="دوّر بالاسم أو الكود" aria-label="دوّر بالاسم أو الكود" />
                </label>
                {chips.map((c) => (
                  <button key={c.value} type="button" className={`units-chip ${filter === c.value ? "on" : ""}`} aria-pressed={filter === c.value} onClick={() => setFilter(c.value)}>
                    {c.label} <span>{formatNumber(c.n)}</span>
                  </button>
                ))}
              </div>

              {error && <p role="alert" className="text-destructive">{error.message}</p>}
              {notice && !error && <p role="status" className="font-bold text-primary">{notice}</p>}

              {selected.length > 0 && (
                <div className="units-bulk">
                  <b>اخترت {formatNumber(selected.length)}</b>
                  <button type="button" onClick={() => bulkHidden(false)}>اظهرهم على الموقع</button>
                  <button type="button" onClick={() => bulkHidden(true)}>اخفيهم</button>
                  <button type="button" className="ghost" onClick={() => setSelected([])}>إلغاء</button>
                </div>
              )}

              {rows.length === 0 ? <p className="empty-state">مفيش وحدات بالفلتر ده.</p> : (
                <div className="units-table" role="table" aria-label="الوحدات">
                  <div className="units-row units-th" role="row">
                    <span role="columnheader"><input type="checkbox" aria-label="اختار الكل" checked={allOn} onChange={(e) => setSelected(e.target.checked ? rows.map((r) => r.id) : [])} /></span>
                    <span role="columnheader">الوحدة</span>
                    <span role="columnheader">المكان</span>
                    <span role="columnheader">السعة</span>
                    <span role="columnheader">السعر</span>
                    <span role="columnheader">النهاردة</span>
                    <span role="columnheader">على الموقع</span>
                    <span role="columnheader" className="sr-only">إجراءات</span>
                  </div>
                  {rows.map((l) => {
                    const period = rentPeriodOf(l);
                    const status = todayStatus(l);
                    return (
                      <div key={l.id} className={`units-row ${selected.includes(l.id) ? "is-picked" : ""}`} role="row">
                        <span role="cell"><input type="checkbox" aria-label={`اختار ${l.title}`} checked={selected.includes(l.id)} onChange={(e) => setSelected((s) => (e.target.checked ? [...s, l.id] : s.filter((x) => x !== l.id)))} /></span>
                        <span role="cell" className="units-unit">
                          <Link href={`/dashboard/listings/${l.id}`}><img src={l.imageUrl} alt="" /></Link>
                          <span>
                            <Link href={`/dashboard/listings/${l.id}`} className="t">{l.title}</Link>
                            <small>
                              {l.code && <bdi dir="ltr">{l.code}</bdi>}
                              {l.status !== "approved" && <em className={`status status-${l.status}`}>{STATUS_LABELS[l.status]}</em>}
                              {l.featured && <em className="units-tag">مميزة</em>}
                              {l.elite && <em className="units-tag elite">Elite</em>}
                            </small>
                          </span>
                        </span>
                        <span role="cell" className="units-muted">{placeOfListing(l) || l.city}</span>
                        <span role="cell" className="units-muted">{[l.rooms > 0 && roomsText(l.rooms), l.guests && `${formatNumber(l.guests)} أفراد`, !l.rooms && `${formatNumber(l.area)} م²`].filter(Boolean).join(" • ") || "—"}</span>
                        <span role="cell" className="units-price">
                          {l.price ? <b>{formatPrice(l.price)}</b> : <span className="units-muted">لسه متحددش</span>}
                          <small>{l.purpose === "sale" ? "سعر البيع" : period === "monthly" ? "في الشهر" : l.pricing?.weekend ? `الويكند ${formatPrice(l.pricing.weekend)}` : "في الليلة"}</small>
                        </span>
                        <span role="cell">{status ? <span className={`units-today ${status.kind}`}>{status.text}</span> : <span className="units-muted">—</span>}</span>
                        <span role="cell">
                          <button type="button" role="switch" aria-checked={!l.hidden} aria-label={`${l.title} ظاهرة على الموقع`} className={`units-switch ${l.hidden ? "" : "on"}`} disabled={settings.isPending} onClick={() => toggleHidden(l)}><i /></button>
                        </span>
                        <span role="cell" className="units-menu-cell" ref={menu === l.id ? menuBox : undefined}>
                          <button type="button" className="units-dots" aria-label={`إجراءات ${l.title}`} aria-expanded={menu === l.id} onClick={() => setMenu(menu === l.id ? "" : l.id)}>⋮</button>
                          {menu === l.id && (
                            <div className="units-menu" role="menu">
                              <Link role="menuitem" href={`/dashboard/listings/${l.id}`}>تعديل الوحدة</Link>
                              <Link role="menuitem" href={`/dashboard/listings/${l.id}?tab=prices`}>الأسعار</Link>
                              <Link role="menuitem" href={`/dashboard/listings/${l.id}?tab=calendar`}>التقويم</Link>
                              {l.purpose === "rent" && <Link role="menuitem" href={`/dashboard/settings?unit=${l.id}`}>قواعد الحجز</Link>}
                              <a role="menuitem" href={`/listings/${l.id}`} target="_blank" rel="noopener noreferrer">افتحها على الموقع ↗</a>
                              {admin && l.status !== "approved" && <button role="menuitem" type="button" onClick={() => { moderate.mutate({ id: l.id, status: "approved" }); setMenu(""); }}>وافق عليها</button>}
                              {admin && l.status !== "rejected" && <button role="menuitem" type="button" onClick={() => { moderate.mutate({ id: l.id, status: "rejected" }); setMenu(""); }}>ارفضها</button>}
                              {admin && l.status === "approved" && <button role="menuitem" type="button" onClick={() => { moderate.mutate({ id: l.id, featured: !l.featured }); setMenu(""); }}>{l.featured ? "إلغاء التمييز" : "ميّزها"}</button>}
                              {admin && l.status === "approved" && <button role="menuitem" type="button" onClick={() => { moderate.mutate({ id: l.id, elite: !l.elite }); setMenu(""); }}>{l.elite ? "إلغاء Elite" : "Elite"}</button>}
                              {admin && l.purpose === "rent" && l.status === "approved" && <button role="menuitem" type="button" onClick={() => { cleaning.mutate({ id: l.id, requested: true }, { onSuccess: () => setNotice(`اتبعت أمر تنظيف لـ «${l.title}»`) }); setMenu(""); }}>اطلب تنظيف</button>}
                              {owner && l.status === "approved" && !l.featured && <button role="menuitem" type="button" onClick={() => { setMenu(""); if (window.confirm(`تميّز «${l.title}» بـ ${PROMOTION_COSTS.featured} نقطة؟`)) promote.mutate({ id: l.id, kind: "featured" }, { onSuccess: () => setNotice(`اتميزت «${l.title}»`) }); }}>ميّزها • {formatNumber(PROMOTION_COSTS.featured)} نقطة</button>}
                              {owner && l.status === "approved" && !l.elite && <button role="menuitem" type="button" onClick={() => { setMenu(""); if (window.confirm(`تخليها Elite بـ ${PROMOTION_COSTS.elite} نقطة؟`)) promote.mutate({ id: l.id, kind: "elite" }, { onSuccess: () => setNotice(`«${l.title}» بقت Elite`) }); }}>Elite • {formatNumber(PROMOTION_COSTS.elite)} نقطة</button>}
                              <button role="menuitem" type="button" className="danger" onClick={() => { setMenu(""); if (window.confirm(`تحذف «${l.title}»؟ ده مش بيرجع.`)) remove.mutate(l.id); }}>احذفها</button>
                            </div>
                          )}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="units-extra">
                <ShareUnitsLink />
                <PointsBalance />
              </div>
            </div>
          );
        }}
      </QueryState>
    </RoleOnly>
  );
}
