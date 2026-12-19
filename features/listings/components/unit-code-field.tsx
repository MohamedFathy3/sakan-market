"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cleanUnitCode, generateUnitCode } from "../domain/unit-code";

// كارت كود الوحدة: بيتولد في الفورم وينفع يتعدل، وبيتحفظ مع الوحدة في الباك اند الوهمي
export function UnitCodeField({ value, onChange }: { value: string; onChange: (code: string) => void }) {
  return (
    <fieldset className="form-card col-span-full grid gap-3">
      <legend>كود الوحدة</legend>
      <div className="flex flex-wrap items-center gap-2">
        <Input dir="ltr" className="max-w-56" value={value} onChange={(e) => onChange(cleanUnitCode(e.target.value))} placeholder="SK-XXXXXX" aria-label="كود الوحدة" />
        <Button type="button" variant="outline" onClick={() => onChange(generateUnitCode())}>{value ? "كود جديد" : "ولّد كود"}</Button>
      </div>
    </fieldset>
  );
}
