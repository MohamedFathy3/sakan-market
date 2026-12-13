"use client";
import { useRouter } from "next/navigation";
import { listingSchema } from "@/schemas/listing";
import { PURPOSE_LABELS, TYPE_LABELS, type CreateListingDto } from "@/types/listing";
import { GenericForm, type FieldConfig } from "./generic-form";

const fields: FieldConfig<CreateListingDto>[] = [
  { name: "title", label: "عنوان الإعلان" },
  { name: "purpose", label: "نوع الإعلان", type: "select", options: Object.entries(PURPOSE_LABELS).map(([value, label]) => ({ value, label })) },
  { name: "type", label: "نوع الوحدة", type: "select", options: Object.entries(TYPE_LABELS).map(([value, label]) => ({ value, label })) },
  { name: "price", label: "السعر بالجنيه (لليلة لو إيجار)", type: "number" },
  { name: "city", label: "المكان" },
  { name: "rooms", label: "عدد الغرف", type: "number" },
  { name: "area", label: "المساحة (متر)", type: "number" },
  { name: "imageUrl", label: "لينك الصورة (اختياري)" },
  { name: "description", label: "الوصف", type: "textarea" },
];

export function ListingForm({ initial, submitLabel, onSubmit }: {
  initial?: CreateListingDto;
  submitLabel: string;
  onSubmit: (dto: CreateListingDto) => Promise<unknown>;
}) {
  const router = useRouter();
  return (
    <GenericForm
      schema={listingSchema}
      fields={fields}
      defaultValues={initial ?? { title: "", description: "", purpose: "rent", type: "chalet", city: "", imageUrl: "" }}
      submitLabel={submitLabel}
      onSubmit={async (dto) => {
        await onSubmit(dto);
        router.push("/dashboard/listings");
      }}
    />
  );
}
