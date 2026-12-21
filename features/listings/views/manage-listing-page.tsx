"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, use, useState } from "react";
import { BookingsCalendar } from "@/features/bookings/components/bookings-calendar";
import { PriceEditor } from "@/features/listings/components/price-editor";
import { QueryState } from "@/components/dashboard/query-state";
import { UnitHeader } from "@/features/listings/components/unit-header";
import { UnitSettings } from "@/features/listings/components/unit-settings";
import { ListingForm } from "@/features/listings/components/listing-form";
import { RoleOnly } from "@/features/auth/components/can";
import { Card } from "@/components/ui/card";
import { useListing, useListingMutations } from "@/features/listings/hooks/use-listings";
import { SELLERS } from "@/features/auth/domain/roles";
import { rentPeriodOf } from "@/features/listings/domain/rent-period";
import type { Listing } from "@/features/listings/types/listing.types";

const TABS = { details: "التفاصيل", prices: "الأسعار", calendar: "التقويم", settings: "الإعدادات" };
type Tab = keyof typeof TABS;

function Manage({ listing }: { listing: Listing }) {
  const requested = useSearchParams().get("tab") as Tab | null;
  const [tab, setTab] = useState<Tab>(requested && requested in TABS ? requested : "details");
  const [saved, setSaved] = useState(false);
  const { update } = useListingMutations();
  const tabs = (Object.keys(TABS) as Tab[]).filter((key) => (key !== "calendar" && key !== "settings") || listing.purpose === "rent");

  return (
    <>
      <div className="manage">
      <UnitHeader listing={listing} />
      <div className="manage-main">
      <div className="tabs" role="tablist">
        {tabs.map((key) => (
          <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => setTab(key)}>{TABS[key]}</button>
        ))}
      </div>
      {tab === "details" && (
        <Card className="p-6">
          <ListingForm
                        initial={listing}
            submitLabel="حفظ التفاصيل"
            onSubmit={async (dto) => {
              setSaved(false);
              const updated = await update.mutateAsync({ id: listing.id, dto });
              setSaved(true);
              // نظام الإيجار اتغير والسعر محتاج يتحدد من جديد
              if (!updated.price) setTab("prices");
            }}
          />
          {saved && <p role="status" className="mt-3 text-center font-bold text-primary">اتحفظ ✓</p>}
        </Card>
      )}
      {tab === "prices" && <PriceEditor key={rentPeriodOf(listing)} listing={listing} />}
      {tab === "calendar" && <BookingsCalendar listingId={listing.id} />}
      {tab === "settings" && <UnitSettings listing={listing} />}
      </div>
      </div>
    </>
  );
}

export function ManageListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const query = useListing(id);
  return (
    <RoleOnly roles={SELLERS}>
      <Link href="/dashboard/listings" className="font-semibold text-primary">← كل الوحدات</Link>
      <QueryState query={query}>
        {(listing) => (
          <Suspense>
            <Manage listing={listing} />
          </Suspense>
        )}
      </QueryState>
    </RoleOnly>
  );
}
