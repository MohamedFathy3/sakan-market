"use client";
import { AreaStat, BarStat, DonutStat } from "@/components/dashboard/charts";
import { QueryState } from "@/components/dashboard/query-state";
import { Card } from "@/components/ui/card";
import { PointsBalance } from "@/features/points/components/points-balance";
import { ShareUnitsLink } from "@/features/sales/components/share-units-link";
import { useAuth } from "@/features/auth/context/auth-context";
import { useBookings } from "@/features/bookings/hooks/use-bookings";
import { useMyListings } from "@/features/listings/hooks/use-listings";
import { countBy } from "@/lib/chart-data";
import { OverviewStats, type StatCard } from "@/features/dashboard/domain/overview-stats";
import { formatPrice } from "@/lib/utils";
import { useVisitStats } from "@/features/sales/hooks/use-visits";
import { useUsers } from "@/features/users/hooks/use-users";
import { ROLE_LABELS, type User } from "@/features/auth/types/auth.types";
import { BOOKING_LABELS } from "@/features/bookings/types/booking.types";
import { STATUS_LABELS, type Listing } from "@/features/listings/types/listing.types";
import { isSales } from "@/features/auth/domain/roles";

const statusColors = { approved: "#1f9d6b", pending: "var(--accent)", rejected: "#d64545", confirmed: "#1f9d6b", new: "var(--accent)", cancelled: "#d64545" };
const formatNumber = (n: number) => new Intl.NumberFormat("ar-EG").format(n);

function Stats({ items }: { items: StatCard[] }) {
  return (
    <div className="stat-grid">
      {items.map(([label, value]) => (
        <Card key={label} className="stat-card"><p>{label}</p><p className="stat-value">{value}</p></Card>
      ))}
    </div>
  );
}

function Overview({ overview, user, listings, users }: { overview: OverviewStats; user: User; listings: Listing[]; users: User[] }) {
  const { stats, isSales } = overview;
  return (
    <>
      <Stats items={overview.cards()} />
      <div className="chart-grid">
        {isSales ? (
          <AreaStat title="الحجوزات من لينكك" description="حسب شهر الوصول" data={stats.byMonth((m) => m.count)} />
        ) : (
          <AreaStat title="الأرباح" description="الحجوزات المؤكدة حسب شهر الوصول" data={stats.confirmed.byMonth((m) => m.revenue)} format={formatPrice} />
        )}
        <DonutStat title="حالة الحجوزات" data={countBy(stats.bookings, BOOKING_LABELS, (b) => b.status, statusColors)} />
        <BarStat title="أكتر الوحدات حجز" data={overview.topUnits()} />
        {!isSales && <DonutStat title="حالة الإعلانات" data={countBy(listings, STATUS_LABELS, (l) => l.status, statusColors)} />}
        {user.role === "admin" && <BarStat title="المستخدمين حسب النوع" data={countBy(users, ROLE_LABELS, (u) => u.role)} />}
      </div>
    </>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  const listings = useMyListings();
  const bookings = useBookings();
  const users = useUsers(user?.role === "admin" || user?.role === "company");
  const visits = useVisitStats(isSales(user?.role));
  if (!user) return null;

  return (
    <>
      <h1 className="text-2xl font-bold">أهلاً {user.name}</h1>
      <ShareUnitsLink />
      <PointsBalance />
      <QueryState query={listings}>
        {(units) => (
          <QueryState query={bookings}>
            {(rows) => {
              const team = users.data ?? [];
              const overview = new OverviewStats(user, units, rows, team, visits.data?.total ?? 0, { number: formatNumber, price: formatPrice });
              return <Overview overview={overview} user={user} listings={units} users={team} />;
            }}
          </QueryState>
        )}
      </QueryState>
    </>
  );
}
