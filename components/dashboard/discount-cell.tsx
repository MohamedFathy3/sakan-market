"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { User } from "@/features/auth/types/auth.types";

// الأدمن بيعدل نسبة خصم الشركة من الجدول مباشرة
export function DiscountCell({ user, onSave }: { user: User; onSave: (discount: number) => void }) {
  const [value, setValue] = useState(String(user.discount ?? 0));
  const number = Number(value);
  const valid = value !== "" && number >= 0 && number <= 50;
  return (
    <div className="discount-cell">
      <input type="number" min={0} max={50} value={value} onChange={(e) => setValue(e.target.value)} aria-label={`خصم ${user.name}`} />
      <span>٪</span>
      <Button variant="outline" disabled={!valid || number === (user.discount ?? 0)} onClick={() => onSave(number)}>حفظ</Button>
    </div>
  );
}
