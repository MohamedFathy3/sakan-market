import Form from "next/form";
import { Button } from "@/components/ui/button";
import { controlClass, Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { TYPE_LABELS, type ListingFilters } from "@/types/listing";

// بحث بالـ URL: بيشتغل من السيرفر وينفع للـ SEO والمشاركة
export function SearchBar({ q, purpose, city, type, maxPrice, stacked }: ListingFilters & { stacked?: boolean }) {
  return (
    <Form action="/listings" className={cn("grid gap-3", !stacked && "sm:grid-cols-2 lg:grid-cols-3")}>
      <fieldset className="flex gap-1 rounded-lg border border-border p-1">
        <legend className="sr-only">نوع الإعلان</legend>
        {[["", "الكل"], ["rent", "إيجار"], ["sale", "بيع"]].map(([value, label]) => (
          <label key={value} className="flex-1 cursor-pointer rounded-md py-1.5 text-center text-sm font-semibold has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:ring-2">
            <input type="radio" name="purpose" value={value} defaultChecked={(purpose ?? "") === value} className="sr-only" />
            {label}
          </label>
        ))}
      </fieldset>
      <Input name="q" defaultValue={q} placeholder="كلمة البحث" aria-label="بحث" />
      <Input name="city" defaultValue={city} placeholder="المكان" aria-label="المكان" />
      <select name="type" defaultValue={type ?? ""} className={controlClass} aria-label="نوع الوحدة">
        <option value="">كل الأنواع</option>
        {Object.entries(TYPE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
      <Input name="maxPrice" type="number" min={0} defaultValue={maxPrice} placeholder="أقصى سعر" aria-label="أقصى سعر" />
      <Button>بحث</Button>
    </Form>
  );
}
