"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { formatDay, MonthCalendar, todayIso } from "@/features/bookings/components/month-calendar";
import { nightsBetween } from "@/lib/date";
import { nightsLabel } from "@/lib/number-format";

const short = (date: string) => formatDay(date, { day: "numeric", month: "long" });

// خانة واحدة للوصول والمغادرة: أول دوسة دخول، التانية خروج، واللي في النص بيتحدد لوحده
export function DateRangeField({ icon, defaultCheckIn = "", defaultCheckOut = "" }: { icon: ReactNode; defaultCheckIn?: string; defaultCheckOut?: string }) {
  const [checkIn, setCheckIn] = useState(defaultCheckIn);
  const [checkOut, setCheckOut] = useState(defaultCheckOut);
  const [today, setToday] = useState(""); // فيه قيمة = الكالندر مفتوح
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const isOpen = today !== "";

  useEffect(() => {
    if (!isOpen) return;
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setToday("");
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setToday("");
      trigger.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  const pick = (date: string) => {
    if (checkIn && !checkOut && date > checkIn) setCheckOut(date);
    else {
      setCheckIn(date);
      setCheckOut("");
    }
  };

  const clear = () => {
    setCheckIn("");
    setCheckOut("");
  };

  const value = checkIn ? `${short(checkIn)} ← ${checkOut ? short(checkOut) : "المغادرة"}` : "اختار التواريخ";
  const step = !checkIn ? "اختار يوم الوصول" : !checkOut ? "اختار يوم المغادرة" : nightsLabel(nightsBetween(checkIn, checkOut));

  return (
    <div ref={root} className="sb-field sb-dates">
      <button ref={trigger} type="button" className="sb-dates-trigger" aria-haspopup="dialog" aria-expanded={isOpen} onClick={() => setToday(isOpen ? "" : todayIso())}>
        {icon}
        <span className="sb-text">
          <span className="sb-label">الوصول والمغادرة</span>
          <span className="sb-dates-value">{value}</span>
        </span>
      </button>
      {checkIn && checkOut && (
        <>
          <input type="hidden" name="checkIn" value={checkIn} />
          <input type="hidden" name="checkOut" value={checkOut} />
        </>
      )}
      {isOpen && (
        <div className="sb-dates-popup" role="dialog" aria-label="اختيار تواريخ الوصول والمغادرة">
          <p className="sb-dates-step" aria-live="polite">{step}</p>
          <MonthCalendar
            today={today}
            startAt={checkIn}
            onPick={pick}
            day={(date) => {
              const edge = date === checkIn || date === checkOut;
              const inside = !!checkOut && date > checkIn && date < checkOut;
              return { className: edge ? "is-edge" : inside ? "is-inside" : "", pressed: edge || inside };
            }}
          />
          <div className="sb-dates-actions">
            <button type="button" onClick={clear} disabled={!checkIn}>مسح</button>
            <button type="button" className="is-done" onClick={() => { setToday(""); trigger.current?.focus(); }}>تم</button>
          </div>
        </div>
      )}
    </div>
  );
}
