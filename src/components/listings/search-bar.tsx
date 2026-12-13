import Form from "next/form";
import { Button } from "@/components/ui/button";
import { controlClass, Input } from "@/components/ui/input";
import type { ListingFilters } from "@/types/listing";

// بحث بالـ URL: بيشتغل من السيرفر وينفع للـ SEO والمشاركة
export function SearchBar({ q, purpose, city }: ListingFilters) {
  return (
    <Form action="/listings" className="grid gap-2 sm:grid-cols-[1fr_10rem_10rem_auto]">
      <Input name="q" defaultValue={q} placeholder="دور على شاليه، شقة، فيلا..." aria-label="بحث" />
      <Input name="city" defaultValue={city} placeholder="المكان" aria-label="المكان" />
      <select name="purpose" defaultValue={purpose ?? ""} className={controlClass} aria-label="نوع الإعلان">
        <option value="">بيع وإيجار</option>
        <option value="rent">إيجار</option>
        <option value="sale">بيع</option>
      </select>
      <Button>بحث</Button>
    </Form>
  );
}
