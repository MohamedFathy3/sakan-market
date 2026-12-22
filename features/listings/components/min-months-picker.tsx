"use client";
import { MIN_MONTH_CHOICES, monthsText } from "../domain/rent-period";

// أقل مدة للإيجار الشهري: شهر، شهرين، ٣، ٦، سنة، أو أي رقم تاني
export function MinMonthsPicker({ value, onChange }: { value: number; onChange: (months: number) => void }) {
  const custom = !(MIN_MONTH_CHOICES as readonly number[]).includes(value);
  return (
    <div className="min-months">
      <div className="min-months-head"><b>أقل مدة إيجار</b><small>العميل مش هيقدر يأجر أقل من كده</small></div>
      <div className="min-months-chips" role="radiogroup" aria-label="أقل مدة إيجار">
        {MIN_MONTH_CHOICES.map((n) => (
          <button key={n} type="button" role="radio" aria-checked={value === n} className={value === n ? "on" : ""} onClick={() => onChange(n)}>{monthsText(n)}</button>
        ))}
        <label className={`min-months-other ${custom ? "on" : ""}`}>
          غير كده
          <input type="number" min={1} max={36} inputMode="numeric" value={custom ? value : ""} placeholder="—" aria-label="عدد الشهور"
            onChange={(e) => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 36) onChange(n); }} />
          شهر
        </label>
      </div>
    </div>
  );
}
