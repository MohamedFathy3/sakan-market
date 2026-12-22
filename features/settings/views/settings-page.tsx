"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { QueryState } from "@/components/dashboard/query-state";
import { controlClass } from "@/components/ui/input";
import { useAuth } from "@/features/auth/context/auth-context";
import { RoleOnly } from "@/features/auth/components/can";
import { SELLERS } from "@/features/auth/domain/roles";
import { UnitSettings } from "@/features/listings/components/unit-settings";
import { priceKind } from "@/features/listings/domain/rent-period";
import { useMyListings } from "@/features/listings/hooks/use-listings";
import type { Listing } from "@/features/listings/types/listing.types";

const ALL = "all";

// قواعد الحجز والدفع والإقامة لوحدات الإيجار باليوم: لوحدة واحدة أو لكلهم مرة واحدة
function Settings({ units }: { units: Listing[] }) {
  const { user } = useAuth();
  const mine = user?.role === "admin" ? "كل الوحدات" : "كل وحداتي";
  const requested = useSearchParams().get("unit");
  const [choice, setChoice] = useState(units.some((u) => u.id === requested) ? requested! : units.length > 1 ? ALL : units[0]?.id ?? "");
  if (!units.length) {
    return <p className="empty-state">الإعدادات دي لوحدات الإيجار باليوم، ولسه مفيش عندك وحدة منهم. <Link href="/dashboard/listings/new" className="font-bold text-primary">ضيف وحدة</Link></p>;
  }
  const all = choice === ALL;
  const base = all ? units[0] : units.find((u) => u.id === choice) ?? units[0];

  return (
    <>
      <label className="field max-w-md">الإعدادات دي لـ
        <select className={controlClass} value={choice} onChange={(e) => setChoice(e.target.value)}>
          {units.length > 1 && <option value={ALL}>{mine} ({units.length})</option>}
          {units.map((u) => <option key={u.id} value={u.id}>{u.title}</option>)}
        </select>
      </label>
      {all && <p className="setting-hint">القيم اللي ظاهرة جاية من «{base.title}». أي قسم تحفظه هيتطبق على {units.length} وحدات، والأقسام اللي ما تحفظهاش بتفضل زي ما هي في كل وحدة.</p>}
      <UnitSettings key={choice} listing={base} targets={all ? units.map((u) => u.id) : [base.id]} />
    </>
  );
}

export function SettingsPage() {
  const query = useMyListings();
  return (
    <RoleOnly roles={SELLERS}>
      <h1 className="text-2xl font-bold">الإعدادات</h1>
      <p className="text-muted">قواعد الحجز، والعربون وطرق الدفع، ومواعيد الدخول والخروج وقواعد البيت.</p>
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
