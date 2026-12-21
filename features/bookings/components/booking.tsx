"use client";

import { useEffect, useState, type FormEvent } from "react";
import { arabicNumber, formatDay, MonthCalendar } from "@/features/bookings/components/month-calendar";
import { useStay } from "@/features/bookings/components/stay-provider";
import { BookingPolicy } from "@/features/listings/domain/booking-policy";
import { partnerCut } from "@/lib/pricing";
import { useAuth } from "@/features/auth/context/auth-context";
import { siteConfig } from "@/config/site";
import { formatPrice, whatsappUrl } from "@/lib/utils";
import { ApiError } from "@/lib/api-client";
import { promoService } from "@/features/promos/services/promo.service";
import { bookingService } from "@/features/bookings/services/booking.service";

// نافذة الحجز: التواريخ من StayProvider، وهنا الكود والبيانات وإرسال الطلب
export function Booking({ referrer }: { referrer?: string }) {
  const { listing, today, checkIn, checkOut, minNights, price, guests, day, pick, clear, dialog } = useStay();
  const [code, setCode] = useState("");
  const [promo, setPromo] = useState<{ code: string; discount: number } | null>(null);
  const [promoError, setPromoError] = useState("");
  const [sent, setSent] = useState(false);
  const [guestName, setGuestName] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const policy = new BookingPolicy(listing);

  // تواريخ جديدة = حساب جديد
  useEffect(() => {
    setSent(false);
    setError("");
    setPromo(null);
    setPromoError("");
  }, [checkIn, checkOut]);

  const applyCode = async () => {
    setPromoError("");
    try {
      setPromo(await promoService.check({ code, listingId: listing.id, checkIn, checkOut }));
    } catch (failure) {
      if (!(failure instanceof ApiError)) throw failure;
      setPromo(null);
      setPromoError(failure.message);
    }
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!checkIn || !checkOut) return;
    const data = new FormData(event.currentTarget);
    setSending(true);
    setError("");
    try {
      await bookingService.create({
        listingId: listing.id, name: String(data.get("name")), phone: String(data.get("phone")),
        checkIn, checkOut, referrer,
        guests: Number(data.get("guests")) || undefined, promoCode: promo?.code,
      });
      setGuestName(String(data.get("name")));
      setSent(true);
    } catch (failure) {
      if (!(failure instanceof ApiError)) throw failure;
      setError(Object.values(failure.errors ?? {})[0]?.[0] ?? failure.message);
    } finally {
      setSending(false);
    }
  };

  const partnerPercent = useAuth().user?.partnerDiscount ?? 0;
  const partner = price ? partnerCut(price.total, partnerPercent) : 0;
  const total = price ? price.total - partner - (promo?.discount ?? 0) : 0;
  const step = !checkIn ? "اختار يوم الوصول" : !checkOut ? `اختار يوم المغادرة${minNights > 1 ? ` (أقل مدة ${arabicNumber(minNights)} ليالي)` : ""}` : "راجع تفاصيل الحجز";

  return (
    <dialog ref={dialog} className="booking" onClick={(event) => event.target === dialog.current && dialog.current?.close()}>
      {today && (
        <div className="booking-body">
          <button type="button" className="booking-close" onClick={() => dialog.current?.close()} aria-label="إغلاق">×</button>
          <h2>{listing.title}</h2>
          <p className="booking-city">{listing.city}</p>
          <p className="booking-step" aria-live="polite">{step}</p>

          <MonthCalendar
            key={checkIn.slice(0, 7)}
            today={today}
            startAt={checkIn}
            onPick={pick}
            day={day}
          />

          {price && (
            <>
              <div className="booking-summary">
                <h3>ملخص الحجز</h3>
                <p><span>الوصول</span><b>{formatDay(checkIn)}</b></p>
                <p><span>المغادرة</span><b>{formatDay(checkOut)}</b></p>
                <p><span>عدد الليالي</span><b>{arabicNumber(price.nights)}</b></p>
                <p><span>سعر الليالي</span><b>{formatPrice(price.subtotal)}</b></p>
                {partner > 0 && <p><span>خصم الشركات {arabicNumber(partnerPercent)}٪</span><b>- {formatPrice(partner)}</b></p>}
                {promo && <p><span>كود {promo.code}</span><b>- {formatPrice(promo.discount)}</b></p>}
                <p className="booking-total"><span>الإجمالي</span><b>{formatPrice(total)}</b></p>
                {policy.deposit(total) > 0 && <p><span>العربون لتأكيد الحجز</span><b>{formatPrice(policy.deposit(total))}</b></p>}
                {policy.deposit(total) > 0 && <p><span>الباقي</span><b>{policy.balanceText()}</b></p>}
                {policy.insurance(listing.price) > 0 && <p><span>تأمين مسترد</span><b>{formatPrice(policy.insurance(listing.price))}</b></p>}
                {listing.terms?.cancellation && <p className="booking-policy">{listing.terms.cancellation}</p>}
                {!sent && (
                  <div className="promo-row">
                    <input dir="ltr" value={code} onChange={(e) => setCode(e.target.value)} placeholder="كود الخصم" aria-label="كود الخصم" />
                    <button type="button" onClick={applyCode} disabled={!code.trim()}>طبّق</button>
                  </div>
                )}
                {promoError && <p role="alert">{promoError}</p>}
                <button type="button" onClick={clear}>× امسح التواريخ</button>
              </div>
              {sent ? (
                <>
                  <p className="booking-done" role="status">طلبك اتسجل، وصاحب الوحدة هيأكده معاك.</p>
              <a
                className="booking-whatsapp"
                target="_blank"
                rel="noopener noreferrer"
                href={
                  whatsappUrl(listing, siteConfig.url, referrer, [
                        `الوصول: ${formatDay(checkIn)}`,
                        `المغادرة: ${formatDay(checkOut)}`,
                        `عدد الليالي: ${arabicNumber(price.nights)}`,
                        `الإجمالي: ${formatPrice(total)}`,
                      ])
                }
              >
                أكد معانا على واتساب
              </a>
                </>
              ) : (
                <form className="booking-form" onSubmit={submit}>
                  <input name="name" required minLength={2} placeholder="اسمك" aria-label="اسمك" autoComplete="name" />
                  <input name="phone" required type="tel" dir="ltr" placeholder="01xxxxxxxxx" aria-label="رقم الموبايل" autoComplete="tel" />
                  {listing.guests && <input name="guests" type="number" min="1" max={listing.guests} key={guests} defaultValue={guests} placeholder={`عدد الأفراد (أقصى ${listing.guests})`} aria-label="عدد الأفراد" />}
                  {listing.stay?.agree && listing.stay.rules.length > 0 && (
                    <label className="booking-agree"><input type="checkbox" required /> <span>موافق على قواعد البيت: {listing.stay.rules.join("، ")}</span></label>
                  )}
                  {error && <p role="alert">{error}</p>}
                  <p className="muted-note">بإرسال الطلب انت موافق على <a href="/privacy" target="_blank" rel="noopener noreferrer">سياسة الخصوصية</a>.</p>
                  <button type="submit" disabled={sending}>{sending ? "لحظة..." : "ابعت طلب الحجز"}</button>
                </form>
              )}
            </>
          )}
        </div>
      )}
    </dialog>
  );
}
