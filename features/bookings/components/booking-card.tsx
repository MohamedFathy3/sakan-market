"use client";
import type { ReactNode } from "react";
import { useAuth } from "@/features/auth/context/auth-context";
import { BookingPolicy } from "@/features/listings/domain/booking-policy";
import { PricingCalculator } from "@/features/listings/domain/pricing-calculator";
import { addDays } from "@/lib/date";
import { nightsLabel } from "@/lib/number-format";
import { partnerCut } from "@/lib/pricing";
import { formatPrice } from "@/lib/utils";
import { arabicNumber, formatDay } from "./month-calendar";
import { PartnerPrice } from "./partner-price";
import { useStay } from "./stay-provider";

const short = (date: string) => formatDay(date, { day: "numeric", month: "long", year: "numeric" });

// كارت السعر على الجنب: التواريخ والأفراد وتفصيل الحساب. children: زراير التواصل
export function BookingCard({ children }: { children: ReactNode }) {
  const { listing, checkIn, checkOut, price, guests, setGuests, open } = useStay();
  const percent = useAuth().user?.partnerDiscount ?? 0;
  const policy = new BookingPolicy(listing);
  const nightly = price ? Math.round(price.total / price.nights) : listing.price;

  // الليالي اللي بنفس السعر في سطر واحد
  const rates = new Map<number, number>();
  if (price) {
    const calculator = new PricingCalculator(listing);
    for (let i = 0; i < price.nights; i++) {
      const night = calculator.nightPrice(addDays(checkIn, i));
      rates.set(night, (rates.get(night) ?? 0) + 1);
    }
  }
  const cut = price ? partnerCut(price.total, percent) : 0;
  const total = price ? price.total - cut : 0;
  const deposit = policy.deposit(total);
  const insurance = policy.insurance(listing.price);

  return (
    <div className="unit-card-box">
      <strong className="unit-price"><PartnerPrice price={nightly} unit={rates.size > 1 ? "متوسط الليلة" : "/ الليلة"} /></strong>
      {listing.pricing?.monthly && <span className="unit-monthly">أو <PartnerPrice price={listing.pricing.monthly} unit="/ الشهر" />، بالاتفاق مع صاحب الوحدة</span>}
      <div className="stay-box">
        <button type="button" onClick={open}><small>الوصول</small>{checkIn ? short(checkIn) : "اختار التاريخ"}</button>
        <button type="button" onClick={open}><small>المغادرة</small>{checkOut ? short(checkOut) : "اختار التاريخ"}</button>
        {listing.guests && (
          <label>
            <small>الأفراد</small>
            <select value={guests} onChange={(event) => setGuests(event.target.value)}>
              <option value="">اختار العدد</option>
              {Array.from({ length: listing.guests }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n === 1 ? "فرد واحد" : n === 2 ? "فردين" : `${arabicNumber(n)} ${n <= 10 ? "أفراد" : "فرد"}`}</option>)}
            </select>
          </label>
        )}
      </div>
      <button type="button" className="unit-reserve" onClick={open}>{price ? "احجز الآن" : "اختار التواريخ واحجز"}</button>
      {children}
      <p className="unit-note">مش هتدفع حاجة دلوقتي، الطلب بيتأكد مع صاحب الوحدة الأول.</p>
      {price && (
        <dl className="unit-bill">
          {[...rates].map(([rate, nights]) => <div key={rate}><dt>{formatPrice(rate)} × {nightsLabel(nights)}</dt><dd>{formatPrice(rate * nights)}</dd></div>)}
          {cut > 0 && <div><dt>خصم الشركات {arabicNumber(percent)}٪</dt><dd>- {formatPrice(cut)}</dd></div>}
          <div className="is-total"><dt>الإجمالي</dt><dd>{formatPrice(total)}</dd></div>
          {deposit > 0 && <div><dt>منهم عربون لتأكيد الحجز</dt><dd>{formatPrice(deposit)}</dd></div>}
          {insurance > 0 && <div><dt>تأمين مسترد (غير الإجمالي)</dt><dd>{formatPrice(insurance)}</dd></div>}
        </dl>
      )}
    </div>
  );
}

// شريط ثابت تحت على الموبايل
export function BookingBar() {
  const { listing, price, open } = useStay();
  return (
    <div className="unit-bar">
      <p><strong><PartnerPrice price={price ? price.total : listing.price} /></strong><small>{price ? nightsLabel(price.nights) : "الليلة"}</small></p>
      <button type="button" className="unit-reserve" onClick={open}>{price ? "احجز الآن" : "اختار التواريخ"}</button>
    </div>
  );
}
