"use client";
import { use } from "react";
import { QueryState } from "@/components/dashboard/query-state";
import { ListingForm } from "@/components/forms/listing-form";
import { Card } from "@/components/ui/card";
import { useListing, useListingMutations } from "@/hooks/use-listings";

export default function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { update } = useListingMutations();
  return (
    <>
      <h1 className="text-2xl font-bold">تعديل الإعلان</h1>
      <QueryState query={useListing(id)}>
        {(listing) => (
          <Card className="max-w-xl">
            <ListingForm
              initial={{
                ...listing,
                imageUrl: listing.imageUrl === "/placeholder.svg" ? "" : listing.imageUrl,
              }}
              submitLabel="حفظ"
              onSubmit={(dto) => update.mutateAsync({ id, dto })}
            />
          </Card>
        )}
      </QueryState>
    </>
  );
}
