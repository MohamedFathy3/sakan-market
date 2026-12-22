"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { QueryState } from "@/components/dashboard/query-state";
import { RoleOnly } from "@/features/auth/components/can";
import { SELLERS } from "@/features/auth/domain/roles";
import { UnitSettings } from "@/features/listings/components/unit-settings";
import { priceKind } from "@/features/listings/domain/rent-period";
import { useMyListings } from "@/features/listings/hooks/use-listings";
import type { Listing } from "@/features/listings/types/listing.types";

// قواعد الحجز والدفع والإقامة لوحدات الإيجار باليوم. كل قسم بتختار جواه الوحدات اللي هيتطبق عليها
function Settings({ units }: { units: Listing[] }) {
  const requested = useSearchParams().get("unit");
  if (!units.length) {
    return <p className="empty-state">الإعدادات دي لوحدات الإيجار باليوم، ولسه مفيش عندك وحدة منهم. <Link href="/dashboard/listings/new" className="font-bold text-primary">ضيف وحدة</Link></p>;
  }
  const initial = units.some((u) => u.id === requested) ? [requested!] : units.map((u) => u.id);
  return <UnitSettings key={initial.join()} units={units} initial={initial} />;
}

export function SettingsPage() {
  const query = useMyListings();
  return (
    <RoleOnly roles={SELLERS}>
      <h1 className="text-2xl font-bold">إعدادات الحجز</h1>
      <p className="text-muted">افتح أي قسم، اختار الوحدات اللي عايز تطبّق عليها، وعدّل واحفظ.</p>
      <QueryState query={query}>
        {(listings) => (
          <Suspense>
            <Settings units={listings.filter((l) => priceKind(l) === "night")} />
          </Suspense>
        )}
      </QueryState>
    </RoleOnly>
  );
}
