"use client";
import { formatStay } from "@/lib/date";
import { nightsLabel } from "@/lib/number-format";
import { MonthCalendar } from "./month-calendar";
import { useStay } from "./stay-provider";

// كالندر الصفحة: شهرين جنب بعض، ونفس التواريخ اللي في كارت السعر
export function StayCalendar() {
  const { today, checkIn, checkOut, minNights, price, day, pick, clear } = useStay();
  const title = price ? `${nightsLabel(price.nights)} • ${formatStay(checkIn, checkOut)}` : !checkIn ? "اختار يوم الوصول" : "اختار يوم المغادرة";
  return (
    <section className="unit-section stay-calendar">
      <div className="stay-calendar-head">
        <h2 aria-live="polite">{title}</h2>
        {checkIn && <button type="button" onClick={clear}>امسح التواريخ</button>}
      </div>
      {checkIn && !checkOut && minNights > 1 && <p>أقل مدة من اليوم ده {nightsLabel(minNights)}.</p>}
      {today ? <MonthCalendar months={2} today={today} startAt={checkIn} onPick={pick} day={day} /> : <div className="stay-calendar-empty" />}
    </section>
  );
}
