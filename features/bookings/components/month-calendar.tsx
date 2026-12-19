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

// شبكة شهر واحد. كل صفحة بتقول شكل اليوم إيه
export function MonthCalendar({ today, day, onPick }: { today: string; day: (date: string) => DayState; onPick: (date: string) => void }) {
  const [month, setMonth] = useState(0);
  const base = new Date(today);
  const first = Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + month, 1);
  const length = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + month + 1, 0)).getUTCDate();

  return (
    <>
      <div className="booking-month">
        <button type="button" onClick={() => setMonth(month - 1)} disabled={month === 0} aria-label="الشهر السابق">→</button>
        <strong>{formatDay(toIso(first), { month: "long", year: "numeric" })}</strong>
        <button type="button" onClick={() => setMonth(month + 1)} disabled={month === 11} aria-label="الشهر التالي">←</button>
      </div>
      <div className="booking-grid">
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
    </>
  );
}
