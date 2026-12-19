"use client";
import { useState } from "react";
import { BookingsCalendar } from "@/features/bookings/components/bookings-calendar";
import { DataTable, type Column } from "@/components/dashboard/data-table";
import { QueryState } from "@/components/dashboard/query-state";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/context/auth-context";
import { useBookings, useBookingStatus, useCommissionPaid } from "@/features/bookings/hooks/use-bookings";
import { formatDate, formatPrice } from "@/lib/utils";
import { BOOKING_LABELS, type Booking } from "@/features/bookings/types/booking.types";

const statusClass = { new: "status-pending", confirmed: "status-approved", cancelled: "status-rejected" };

export function BookingsPage() {
  const { user } = useAuth();
  const query = useBookings();
  const change = useBookingStatus();
  const payout = useCommissionPaid();
  const sales = user?.role === "sales";
  const [tab, setTab] = useState<"calendar" | "list">(sales ? "list" : "calendar");

  const columns: Column<Booking>[] = [
    { header: "العميل", cell: (b) => b.name },
    { header: "الموبايل", cell: (b) => <span dir="ltr">{b.phone}</span> },
    { header: "الوحدة", cell: (b) => b.listingTitle },
    { header: "الوصول", cell: (b) => formatDate(b.checkIn) },
    { header: "المغادرة", cell: (b) => formatDate(b.checkOut) },
    { header: "الإجمالي", cell: (b) => <>{formatPrice(b.total)}{b.deposit ? <small className="block text-muted">عربون {formatPrice(b.deposit)}</small> : null}{b.promoCode && <small className="block text-muted">كود {b.promoCode}</small>}</> },
    ...(sales ? [] : [{ header: "المسوق", cell: (b: Booking) => b.referrerName ?? "—" }]),
    {
      header: "العمولة",
      cell: (b) => !b.commission ? "—" : (
        <>
          {formatPrice(b.commission)}
          <small className="block text-muted">{b.commissionPaid ? "اتدفعت ✓" : b.status === "confirmed" ? "مستحقة" : "بعد التأكيد"}</small>
          {!sales && b.status === "confirmed" && (
            <button type="button" className="text-xs font-bold text-primary" onClick={() => payout.mutate({ id: b.id, paid: !b.commissionPaid })}>{b.commissionPaid ? "تراجع" : "سجّل الدفع"}</button>
          )}
        </>
      ),
    },
    { header: "الحالة", cell: (b) => <span className={`status ${statusClass[b.status]}`}>{BOOKING_LABELS[b.status]}</span> },
    ...(sales ? [] : [{
      header: "إجراءات",
      cell: (b: Booking) => (
        <div className="flex gap-2">
          {b.status !== "confirmed" && <Button onClick={() => change.mutate({ id: b.id, status: "confirmed" })}>أكد</Button>}
          {b.status !== "cancelled" && <Button variant="outline" onClick={() => window.confirm(`تلغي حجز ${b.name}؟`) && change.mutate({ id: b.id, status: "cancelled" })}>الغي</Button>}
        </div>
      ),
    }]),
  ];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{sales ? "حجوزات من لينكك" : "الحجوزات والعملاء"}</h1>
        {!sales && (
          <div className="seg" role="tablist" aria-label="طريقة العرض">
            <button type="button" role="tab" aria-selected={tab === "calendar"} aria-pressed={tab === "calendar"} onClick={() => setTab("calendar")}>التقويم</button>
            <button type="button" role="tab" aria-selected={tab === "list"} aria-pressed={tab === "list"} onClick={() => setTab("list")}>القائمة</button>
          </div>
        )}
      </div>
      {change.error && <p role="alert" className="text-destructive">{change.error.message}</p>}
      {tab === "calendar" && !sales ? <BookingsCalendar /> : <QueryState query={query}>{(rows) => <DataTable columns={columns} rows={rows} />}</QueryState>}
    </>
  );
}
