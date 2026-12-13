"use client";
import { ListingForm } from "@/components/forms/listing-form";
import { Can } from "@/components/guards/can";
import { Card } from "@/components/ui/card";
import { useListingMutations } from "@/hooks/use-listings";

export default function NewListingPage() {
  const { create } = useListingMutations();
  return (
    <Can permission="listings.create" fallback={<p>الصفحة دي مش متاحة لحسابك.</p>}>
      <h1 className="text-2xl font-bold">إعلان جديد</h1>
      <Card className="max-w-xl"><ListingForm submitLabel="نشر" onSubmit={create.mutateAsync} /></Card>
    </Can>
  );
}
