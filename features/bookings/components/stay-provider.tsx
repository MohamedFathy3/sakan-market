"use client";
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { BookingPolicy } from "@/features/listings/domain/booking-policy";
import { PricingCalculator, type Quote } from "@/features/listings/domain/pricing-calculator";
import type { Listing } from "@/features/listings/types/listing.types";
import type { DateRange } from "@/features/bookings/types/booking.types";
import { addDays } from "@/lib/date";
import { arabicNumber, todayIso, type DayState } from "./month-calendar";

export type BookingListing = Pick<Listing, "id" | "title" | "city" | "price" | "pricing" | "contactPhone" | "guests" | "minNights" | "rules" | "terms" | "stay">;

interface StayValue {
  listing: BookingListing;
  today: string; // فاضي لحد ما الصفحة تفتح في المتصفح
  checkIn: string;
  checkOut: string;
  minNights: number;
  price: Quote | null;
  guests: string;
  setGuests: (guests: string) => void;
  day: (date: string) => DayState;
  pick: (date: string) => void;
  clear: () => void;
  dialog: RefObject<HTMLDialogElement | null>;
  open: () => void;
}

const StayContext = createContext<StayValue | null>(null);

// التواريخ المختارة مشتركة بين كارت السعر، والكالندر اللي في الصفحة، ونافذة الحجز
export function StayProvider({ listing, booked = [], initial, children }: {
  listing: BookingListing;
  booked?: DateRange[];
  initial?: { checkIn?: string; checkOut?: string; guests?: number };
  children: ReactNode;
}) {
  const policy = useMemo(() => new BookingPolicy(listing), [listing]);
  const pricing = useMemo(() => new PricingCalculator(listing), [listing]);
  const [today, setToday] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(initial?.guests ? String(Math.min(initial.guests, listing.guests ?? initial.guests)) : "");
  const dialog = useRef<HTMLDialogElement>(null);
  const maxNights = listing.rules?.maxNights ?? 365;
  const notice = listing.rules?.noticeDays ?? 0;
  const minNights = checkIn ? policy.minNights(checkIn) : 1;
  const earliest = today && addDays(today, notice);

  const isBooked = (date: string) => booked.some((r) => date >= r.checkIn && date < r.checkOut);
  // الفترة مينفعش تعدي على أيام محجوزة
  const crosses = (from: string, to: string) => booked.some((r) => from < r.checkOut && to > r.checkIn);
  const canCheckOut = (date: string) => !!checkIn && !checkOut && date >= addDays(checkIn, minNights) && date <= addDays(checkIn, maxNights) && !crosses(checkIn, date);

  // التواريخ اللي جاية من البحث
  const { checkIn: from, checkOut: to } = initial ?? {};
  useEffect(() => {
    const now = todayIso();
    setToday(now);
    const valid = from && to && from >= addDays(now, notice) && to >= addDays(from, policy.minNights(from)) && to <= addDays(from, maxNights) && !crosses(from, to);
    setCheckIn(valid ? from : "");
    setCheckOut(valid ? to : "");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- مرة واحدة لكل وحدة أو تواريخ جاية من اللينك
  }, [listing.id, from, to]);

  const pick = (date: string) => {
    if (canCheckOut(date)) setCheckOut(date);
    else if (!isBooked(date) && date >= earliest) {
      setCheckIn(date);
      setCheckOut("");
    }
  };

  const day = (date: string): DayState => {
    const edge = date === checkIn || date === checkOut;
    const inside = !!checkOut && date > checkIn && date < checkOut;
    return {
      note: isBooked(date) ? "محجوز" : arabicNumber(pricing.nightPrice(date)),
      className: `${edge ? "is-edge" : ""} ${inside ? "is-inside" : ""} ${isBooked(date) ? "is-booked" : ""}`,
      disabled: (isBooked(date) || date < earliest) && !canCheckOut(date),
      pressed: edge,
    };
  };

  const value: StayValue = {
    listing, today, checkIn, checkOut, minNights, guests, setGuests, day, pick, dialog,
    price: checkIn && checkOut ? pricing.quote(checkIn, checkOut) : null,
    clear: () => { setCheckIn(""); setCheckOut(""); },
    open: () => dialog.current?.showModal(),
  };
  return <StayContext.Provider value={value}>{children}</StayContext.Provider>;
}

export function useStay() {
  const context = useContext(StayContext);
  if (!context) throw new Error("useStay لازم يتستخدم جوه StayProvider");
  return context;
}
