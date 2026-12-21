"use client";
import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition, type FormEvent } from "react";
import { formatNumber } from "@/lib/number-format";
import { searchHref } from "../domain/listing-search-params";
import { MAX_BATHROOMS, MAX_ROOMS } from "../schemas/listing.schema";
import type { ListingFacets } from "../server/listing-search";
import { TYPE_LABELS, type ListingFilters } from "../types/listing.types";

type Changes = Partial<ListingFilters>;
const PANEL_KEYS = ["minPrice", "maxPrice", "availability", "rooms", "bathrooms", "type", "amenity"] as const;

const toggled = <T,>(list: T[] | undefined, item: T) => {
  const next = list?.includes(item) ? list.filter((value) => value !== item) : [...(list ?? []), item];
  return next.length ? next : undefined;
};

function Checks<T extends string>({ title, options, selected, onToggle, disabled, hint }: {
  title: string; options: { value: T; label: string }[]; selected?: T[]; onToggle: (value: T) => void; disabled?: boolean; hint?: string;
}) {
  return (
    <fieldset disabled={disabled}>
      <legend>{title}</legend>
      {hint && <p className="lf-hint">{hint}</p>}
      {options.map((option) => (
        <label key={option.value} className="lf-check">
          <input type="checkbox" checked={selected?.includes(option.value) ?? false} onChange={() => onToggle(option.value)} />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}

function Numbers({ title, max, value, onPick }: { title: string; max: number; value?: number; onPick: (value?: number) => void }) {
  return (
    <fieldset>
      <legend>{title}</legend>
      <div className="lf-numbers">
        {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
          <button key={n} type="button" aria-pressed={value === n} aria-label={`${title}: ${formatNumber(n)}${n === max ? " أو أكتر" : ""}`} onClick={() => onPick(value === n ? undefined : n)}>
            {formatNumber(n)}{n === max && "+"}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function PriceRange({ bounds, min, max, onApply }: { bounds: ListingFacets["price"]; min?: number; max?: number; onApply: (changes: Changes) => void }) {
  const [low, setLow] = useState(min ? String(min) : "");
  const [high, setHigh] = useState(max ? String(max) : "");
  const apply = (nextLow = low, nextHigh = high) => {
    let [from, to] = [Number(nextLow) || undefined, Number(nextHigh) || undefined];
    if (from && to && from > to) [from, to] = [to, from];
    if (from !== min || to !== max) onApply({ minPrice: from, maxPrice: to });
  };
  const submit = (event: FormEvent) => { event.preventDefault(); apply(); };

  const clamp = (value: number) => (bounds ? Math.min(bounds.max, Math.max(bounds.min, value)) : value);
  const from = bounds ? clamp(Number(low) || bounds.min) : 0;
  const to = bounds ? clamp(Number(high) || bounds.max) : 0;
  const percent = (value: number) => (bounds ? ((value - bounds.min) / (bounds.max - bounds.min)) * 100 : 0);

  return (
    <fieldset>
      <legend>السعر بالجنيه</legend>
      <form className="lf-price" onSubmit={submit}>
        <input type="number" min="0" inputMode="numeric" placeholder="من" aria-label="أقل سعر" value={low} onChange={(e) => setLow(e.target.value)} onBlur={() => apply()} />
        <span aria-hidden>–</span>
        <input type="number" min="0" inputMode="numeric" placeholder="إلى" aria-label="أقصى سعر في الفلاتر" value={high} onChange={(e) => setHigh(e.target.value)} onBlur={() => apply()} />
        <button type="submit" className="sr-only">طبّق السعر</button>
      </form>
      {bounds && (
        <div className="lf-slider">
          <span className="lf-slider-fill" style={{ insetInlineStart: `${percent(from)}%`, insetInlineEnd: `${100 - percent(to)}%` }} />
          <input type="range" aria-label="شريط أقل سعر" min={bounds.min} max={bounds.max} step={bounds.step} value={from}
            onChange={(e) => { const value = Math.min(Number(e.target.value), to); setLow(value <= bounds.min ? "" : String(value)); }}
            onPointerUp={() => apply()} onKeyUp={() => apply()} />
          <input type="range" aria-label="شريط أقصى سعر" min={bounds.min} max={bounds.max} step={bounds.step} value={to}
            onChange={(e) => { const value = Math.max(Number(e.target.value), from); setHigh(value >= bounds.max ? "" : String(value)); }}
            onPointerUp={() => apply()} onKeyUp={() => apply()} />
        </div>
      )}
    </fieldset>
  );
}

export function ListingFiltersPanel({ filters: applied, facets, basePath }: { filters: ListingFilters; facets: ListingFacets; basePath: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false); // للموبايل
  const [pending, startTransition] = useTransition();
  // الاختيار بيظهر على طول، وكذا دوسة ورا بعض ما بيضيعوش
  const [filters, setFilters] = useOptimistic(applied);

  const change = (changes: Changes) => startTransition(() => {
    const next = { ...filters, ...changes };
    setFilters(next);
    router.push(searchHref(basePath, next), { scroll: false });
  });

  const active = PANEL_KEYS.filter((key) => filters[key] !== undefined).length;
  const hasDates = !!filters.checkIn;
  const types = [...new Set([...facets.types, ...(filters.type ?? [])])];
  const amenities = [...new Set([...facets.amenities, ...(filters.amenity ?? [])])];

  return (
    <aside className={`listing-filters ${open ? "is-open" : ""}`} aria-label="فلاتر الوحدات" aria-busy={pending}>
      <button type="button" className="lf-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>الفلاتر{active > 0 && ` (${formatNumber(active)})`}</button>
      <div className="lf-body">
        <div className="lf-head">
          <h2>الفلاتر</h2>
          {active > 0 && <button type="button" onClick={() => change(Object.fromEntries(PANEL_KEYS.map((key) => [key, undefined])))}>امسح الكل</button>}
        </div>
        <PriceRange key={`${applied.minPrice}-${applied.maxPrice}`} bounds={facets.price} min={filters.minPrice} max={filters.maxPrice} onApply={change} />
        <Checks
          title="التوافر"
          disabled={!hasDates}
          hint={hasDates ? undefined : "اختار تواريخ الوصول والمغادرة الأول."}
          options={[{ value: "exact" as const, label: "متاح في تواريخي بالظبط" }, { value: "flex" as const, label: "مرن: قبلها أو بعدها لحد ٣ أيام" }]}
          selected={filters.availability}
          onToggle={(value) => change({ availability: toggled(filters.availability, value) })}
        />
        <Numbers title="الغرف" max={MAX_ROOMS} value={filters.rooms} onPick={(rooms) => change({ rooms })} />
        <Numbers title="الحمامات" max={MAX_BATHROOMS} value={filters.bathrooms} onPick={(bathrooms) => change({ bathrooms })} />
        {types.length > 0 && <Checks title="نوع الوحدة" options={types.map((value) => ({ value, label: TYPE_LABELS[value] }))} selected={filters.type} onToggle={(value) => change({ type: toggled(filters.type, value) })} />}
        {amenities.length > 0 && <Checks title="المميزات" options={amenities.map((value) => ({ value, label: value }))} selected={filters.amenity} onToggle={(value) => change({ amenity: toggled(filters.amenity, value) })} />}
      </div>
    </aside>
  );
}
