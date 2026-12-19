"use client";
import { useRouter } from "next/navigation";
import { ListingForm } from "@/features/listings/components/listing-form";
import { RoleOnly } from "@/features/auth/components/can";
import { Card } from "@/components/ui/card";
import { useListingMutations } from "@/features/listings/hooks/use-listings";
import { SELLERS } from "@/features/auth/domain/roles";

export function NewListingPage() {
  const router = useRouter();
  const { create } = useListingMutations();
  return (
    <RoleOnly roles={SELLERS}>
      <h1 className="text-2xl font-bold">وحدة جديدة</h1>
      <Card className="max-w-3xl p-6">
        <ListingForm
          submitLabel="ضيف الوحدة"
          onSubmit={async (dto) => {
            const listing = await create.mutateAsync(dto);
            router.push(`/dashboard/listings/${listing.id}?tab=prices`);
          }}
        />
      </Card>
    </RoleOnly>
  );
}
