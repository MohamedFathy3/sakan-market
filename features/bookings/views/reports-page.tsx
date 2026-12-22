"use client";
import { useState } from "react";
import { DataTable } from "@/components/dashboard/data-table";
import { QueryState } from "@/components/dashboard/query-state";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/features/auth/context/auth-context";
import { useBookings } from "@/features/bookings/hooks/use-bookings";
import { BookingReport } from "@/features/bookings/domain/booking-report";
import { formatDate, formatPrice } from "@/lib/utils";
import { BOOKING_LABELS, type Booking } from "@/features/bookings/types/booking.types";
import { isSales } from "@/features/auth/domain/roles";

function Report({ bookings }: { bookings: Booking[] }) {
  const { user } = useAuth();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const report = new BookingReport(bookings, from, to, isSales(user?.role));
  const { rows } = report;
  const totals = report.totals(formatPrice);

  return (
    <>
      <div className="no-print flex flex-wrap items-end gap-3">
        <label className="field">الوصول من<Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
        <label className="field">إلى<Input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
        <Button onClick={() => window.print()}>تصدير PDF</Button>
      </div>
      <div className="report">
        <header className="report-head">
          <Logo />
          <p><b>تقرير الحجوزات</b><span>{user?.name} • {formatDate(new Date().toISOString())}</span>{(from || to) && <span dir="ltr">{from || "…"} → {to || "…"}</span>}</p>
        </header>
        <dl className="report-totals">
          {totals.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
        <DataTable
          rows={rows}
          columns={[
            { header: "العميل", cell: (b) => b.name },
            { header: "الوحدة", cell: (b) => b.listingTitle },
            { header: "الوصول", cell: (b) => formatDate(b.checkIn) },
            { header: "ليالي", cell: (b) => b.nights },
            { header: "الإجمالي", cell: (b) => formatPrice(b.total) },
            { header: "الحالة", cell: (b) => BOOKING_LABELS[b.status] },
          ]}
        />
      </div>
    </>
  );
}

export function ReportsPage() {
  const query = useBookings();
  return (
    <>
      <h1 className="no-print text-2xl font-bold">التقارير</h1>
      <QueryState query={query}>{(rows) => <Report bookings={rows} />}</QueryState>
    </>
  );
}
