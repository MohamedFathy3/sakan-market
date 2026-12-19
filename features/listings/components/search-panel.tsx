import Form from "next/form";
import type { ReactNode } from "react";
import { TYPE_LABELS, type ListingFilters } from "../types/listing.types";

const icon = (d: ReactNode) => (
  <svg className="sb-icon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{d}</svg>
);
const ICONS = {
  pin: icon(<><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></>),
  city: icon(<><path d="M4 21V7l7-3v17" /><path d="M11 21V10l9 3v8" /><path d="M3 21h18" /></>),
  phase: icon(<><path d="M3 11l9-7 9 7" /><path d="M5 10v10h14V10" /></>),
  cal: icon(<><rect x="3.5" y="5" width="17" height="15" rx="2" /><path d="M8 3v4M16 3v4M3.5 10h17" /></>),
  user: icon(<><circle cx="12" cy="8" r="3.5" /><path d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6" /></>),
  search: icon(<><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></>),
};

function Field({ label, children, icon: i }: { label: string; children: ReactNode; icon: ReactNode }) {
  return (
    <label className="sb-field">
      {i}
      <span className="sb-text"><span className="sb-label">{label}</span>{children}</span>
    </label>
  );
}

// البحث بالـ URL: بيشتغل من السيرفر وينفع للـ SEO والمشاركة
export function SearchPanel({ q, purpose, city, phase, type, maxPrice, checkIn, checkOut, guests, cities, phases }: ListingFilters & { cities: string[]; phases: string[] }) {
  return (
    <Form action="/listings" className="search-bar" key={[q, purpose, city, phase, type, maxPrice, checkIn, checkOut, guests].join("|")}>
      <div className="sb-main">
        <Field label="الوجهة" icon={ICONS.pin}>
          <input name="q" defaultValue={q} placeholder="منطقة أو اسم وحدة" aria-label="البحث" />
        </Field>
        <Field label="المدينة" icon={ICONS.city}>
          <select name="city" defaultValue={city ?? ""} aria-label="المدينة">
            <option value="">كل المدن</option>
            {cities.map((name) => <option key={name}>{name}</option>)}
          </select>
        </Field>
        <Field label="المرحلة" icon={ICONS.phase}>
          <select name="phase" defaultValue={phase ?? ""} aria-label="المرحلة">
            <option value="">كل المراحل</option>
            {phases.map((name) => <option key={name}>{name}</option>)}
          </select>
        </Field>
        <Field label="الوصول" icon={ICONS.cal}>
          <input type="date" name="checkIn" defaultValue={checkIn} aria-label="الوصول" />
        </Field>
        <Field label="المغادرة" icon={ICONS.cal}>
          <input type="date" name="checkOut" defaultValue={checkOut} aria-label="المغادرة" />
        </Field>
        <Field label="الضيوف" icon={ICONS.user}>
          <input type="number" name="guests" min="1" max="100" defaultValue={guests} placeholder="عدد الأفراد" aria-label="عدد الأفراد" />
        </Field>
        <button type="submit" className="sb-submit">{ICONS.search}<span>ابحث الآن</span></button>
      </div>
      <div className="sb-extra">
        <div className="sb-seg" role="radiogroup" aria-label="الغرض">
          {[["", "الكل"], ["rent", "إيجار"], ["sale", "بيع"]].map(([value, label]) => (
            <label key={value}>
              <input type="radio" name="purpose" value={value} defaultChecked={(purpose ?? "") === value} />
              <span>{label}</span>
            </label>
          ))}
        </div>
        <select name="type" defaultValue={type ?? ""} aria-label="نوع الوحدة">
          <option value="">كل الأنواع</option>
          {Object.entries(TYPE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <input type="number" name="maxPrice" min="0" defaultValue={maxPrice} placeholder="أقصى سعر للّيلة" aria-label="أقصى سعر" />
      </div>
    </Form>
  );
}
