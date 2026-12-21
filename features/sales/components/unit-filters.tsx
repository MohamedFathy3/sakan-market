"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { controlClass, Input } from "@/components/ui/input";
import { ListingFilter } from "@/features/listings/domain/listing-filter";
import { PURPOSE_LABELS, TYPE_LABELS, type Listing, type ListingType, type Purpose } from "@/features/listings/types/listing.types";
import { arabicNumber } from "@/features/bookings/components/month-calendar";

const EMPTY = { q: "", purpose: "", type: "", city: "", phase: "", rooms: "", maxPrice: "", pickedOnly: false };
type Filters = typeof EMPTY;

const ROOMS = [1, 2, 3, 4];
const always = { isAvailable: () => true }; // الفلترة هنا من غير تواريخ
const unique = (values: (string | undefined)[]) => [...new Set(values.filter((v): v is string => !!v))];

// نفس فلتر الموقع + عدد الغرف ووحدات البروفايل
function applyFilters(all: Listing[], filters: Filters, picks: string[]) {
  const shared = new ListingFilter({
    q: filters.q.trim() || undefined,
    purpose: (filters.purpose || undefined) as Purpose | undefined,
    type: filters.type ? [filters.type as ListingType] : undefined,
    city: filters.city || undefined,
    phase: filters.phase || undefined,
    maxPrice: Number(filters.maxPrice) || undefined,
  }, always);
  return shared.apply(all).filter((l) => l.rooms >= Number(filters.rooms) && (!filters.pickedOnly || picks.includes(l.id)));
}

export function useUnitFilters() {
  const [filters, setFilters] = useState<Filters>(EMPTY);
  return {
    filters,
    // تغيير المدينة بيفضّي المرحلة عشان ما تفضلش مرحلة من مدينة تانية
    set: (changes: Partial<Filters>) => setFilters((current) => ({ ...current, ...("city" in changes ? { phase: "" } : {}), ...changes })),
    reset: () => setFilters(EMPTY),
    apply: (all: Listing[], picks: string[]) => applyFilters(all, filters, picks),
  };
}

export function UnitFilters({ all, shown, state }: { all: Listing[]; shown: number; state: ReturnType<typeof useUnitFilters> }) {
  const { filters, set, reset } = state;
  const active = Object.values(filters).some(Boolean);
  const cities = unique(all.map((l) => l.city));
  const phases = unique(all.filter((l) => !filters.city || l.city === filters.city).map((l) => l.phase));

  return (
    <section className="panel unit-filters" aria-label="فلترة الوحدات">
      <Input type="search" className="unit-filters-search" value={filters.q} onChange={(e) => set({ q: e.target.value })} placeholder="دوّر باسم الوحدة أو المكان" aria-label="بحث" />
      <select className={controlClass} value={filters.purpose} onChange={(e) => set({ purpose: e.target.value })} aria-label="بيع أو إيجار">
        <option value="">بيع وإيجار</option>
        {Object.entries(PURPOSE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
      <select className={controlClass} value={filters.type} onChange={(e) => set({ type: e.target.value })} aria-label="نوع الوحدة">
        <option value="">كل الأنواع</option>
        {Object.entries(TYPE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
      <select className={controlClass} value={filters.city} onChange={(e) => set({ city: e.target.value })} aria-label="المدينة">
        <option value="">كل المدن</option>
        {cities.map((name) => <option key={name}>{name}</option>)}
      </select>
      <select className={controlClass} value={filters.phase} onChange={(e) => set({ phase: e.target.value })} disabled={phases.length === 0} aria-label="المرحلة">
        <option value="">كل المراحل</option>
        {phases.map((name) => <option key={name}>{name}</option>)}
      </select>
      <select className={controlClass} value={filters.rooms} onChange={(e) => set({ rooms: e.target.value })} aria-label="عدد الغرف">
        <option value="">أي عدد غرف</option>
        {ROOMS.map((n) => <option key={n} value={n}>{n === 1 ? "غرفة أو أكتر" : n === 2 ? "غرفتين أو أكتر" : `${arabicNumber(n)} غرف أو أكتر`}</option>)}
      </select>
      <Input type="number" min="0" inputMode="numeric" value={filters.maxPrice} onChange={(e) => set({ maxPrice: e.target.value })} placeholder="أقصى سعر" aria-label="أقصى سعر بالجنيه" />
      <div className="unit-filters-foot">
        <label>
          <input type="checkbox" checked={filters.pickedOnly} onChange={(e) => set({ pickedOnly: e.target.checked })} />
          اللي في بروفايلي بس
        </label>
        <span role="status">{active ? `${arabicNumber(shown)} من ${arabicNumber(all.length)} وحدة` : `${arabicNumber(all.length)} وحدة`}</span>
        {active && <Button type="button" variant="outline" onClick={reset}>امسح الفلاتر</Button>}
      </div>
    </section>
  );
}
