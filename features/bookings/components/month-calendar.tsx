"use client";

import { useState, type ReactNode } from "react";
import { toIso } from "@/lib/date";

const DAY = 86_400_000;
const WEEK_DAYS = ["أحد", "اتنين", "تلات", "أربع", "خميس", "جمعة", "سبت"];
export const formatDay = (day: string, options: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long", year: "numeric" }) =>
  new Intl.DateTimeFormat("ar-EG", { ...options, timeZone: "UTC" }).format(Date.parse(day));
export const arabicNumber = (n: number) => new Intl.NumberFormat("ar-EG").format(n);

export const todayIso = () => {
  const now = new Date();
  return toIso(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
};

export interface DayState {
  note?: ReactNode;
  className?: string;
  disabled?: boolean;
  pressed?: boolean;
}

// شبكة شهر واحد. كل صفحة بتقول شكل اليوم إيه (startAt: يفتح على شهر التاريخ ده)
export function MonthCalendar({ today, startAt, months = 1, day, onPick }: { today: string; startAt?: string; months?: 1 | 2; day: (date: string) => DayState; onPick: (date: string) => void }) {
  const base = new Date(today);
  const [month, setMonth] = useState(() => {
    if (!startAt) return 0;
    const start = new Date(startAt);
    const offset = (start.getUTCFullYear() - base.getUTCFullYear()) * 12 + start.getUTCMonth() - base.getUTCMonth();
    return Math.min(11, Math.max(0, offset));
  });

  const grids = Array.from({ length: months }, (_, offset) => {
    const first = Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + month + offset, 1);
    const length = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + month + offset + 1, 0)).getUTCDate();
    return { first, length };
  });

  return (
    <>
      <div className="booking-month">
        <button type="button" onClick={() => setMonth(month - 1)} disabled={month === 0} aria-label="الشهر السابق">→</button>
        {grids.map(({ first }) => <strong key={first}>{formatDay(toIso(first), { month: "long", year: "numeric" })}</strong>)}
        <button type="button" onClick={() => setMonth(month + 1)} disabled={month === 11} aria-label="الشهر التالي">←</button>
      </div>
      <div className={months === 2 ? "booking-months" : undefined}>
        {grids.map(({ first, length }) => (
          <div key={first} className="booking-grid">
            {WEEK_DAYS.map((name) => <span key={name} className="booking-weekday">{name}</span>)}
            {Array.from({ length: new Date(first).getUTCDay() }, (_, index) => <span key={index} />)}
            {Array.from({ length }, (_, index) => {
              const date = toIso(first + index * DAY);
              const state = day(date);
              return (
                <button
                  key={date}
                  type="button"
                  className={`booking-day ${date === today ? "is-today" : ""} ${state.className ?? ""}`}
                  disabled={date < today || state.disabled}
                  aria-pressed={state.pressed}
                  aria-label={formatDay(date)}
                  onClick={() => onPick(date)}
                >
                  {arabicNumber(index + 1)}
                  {date >= today && state.note && <small>{state.note}</small>}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </>
  );
}
