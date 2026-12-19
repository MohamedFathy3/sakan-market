"use client";
import { listingSchema } from "../schemas/listing.schema";
import type { z } from "zod";
import { useEffect, useState } from "react";
import { UnitCodeField } from "./unit-code-field";
import { generateUnitCode } from "../domain/unit-code";
import { splitLines } from "@/lib/text";
import { DETAIL_LABELS, PURPOSE_LABELS, TYPE_LABELS, type CreateListingDto, type DetailKey, type Listing } from "../types/listing.types";
import { GenericForm, type FieldConfig } from "@/components/forms/generic-form";

// السعر بيتحدد من تاب الأسعار، فمش في الفورم
const formSchema = listingSchema.omit({ price: true });
type Dto = z.infer<typeof formSchema>;

const options = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ value, label }));

const BASIC = "بيانات الوحدة";
const LOCATION = "الموقع";
const PHOTOS = "الصور";
const EXTRAS = "المميزات والقواعد والخدمات ولوائح التنظيف";

// الفورم متقسم كروت: كل كارت = section
const fields: FieldConfig<Dto>[] = [
  { section: BASIC, name: "title", label: "عنوان الإعلان", wide: true },
  { section: BASIC, name: "purpose", label: "نوع الإعلان", type: "select", options: options(PURPOSE_LABELS) },
  { section: BASIC, name: "type", label: "نوع الوحدة", type: "select", options: options(TYPE_LABELS) },
  { section: BASIC, name: "rooms", label: "عدد الغرف", type: "number" },
  { section: BASIC, name: "bathrooms", label: "عدد الحمامات", type: "number" },
  { section: BASIC, name: "garages", label: "عدد الجراجات", type: "number" },
  { section: BASIC, name: "area", label: "المساحة (متر)", type: "number" },
  { section: BASIC, name: "guests", label: "أقصى عدد أفراد (اختياري)", type: "number", showWhen: { field: "purpose", equals: "rent" } },
  ...(Object.keys(DETAIL_LABELS) as DetailKey[]).map((name) => ({
    section: BASIC,
    name,
    label: `${DETAIL_LABELS[name].label} (اختياري)`,
    type: "select" as const,
    showWhen: { field: "purpose", equals: "sale" },
    options: [{ value: "", label: "—" }, ...Object.entries(DETAIL_LABELS[name].values).map(([value, label]) => ({ value, label }))],
  })),
  { section: BASIC, name: "downPayment", label: "المقدم بالجنيه (لو تقسيط)", type: "number", showWhen: { field: "purpose", equals: "sale" } },
  { section: LOCATION, name: "governorate", label: "المحافظة" },
  { section: LOCATION, name: "city", label: "المدينة" },
  { section: LOCATION, name: "zone", label: "المنطقة" },
  { section: LOCATION, name: "village", label: "القرية" },
  { section: LOCATION, name: "phase", label: "المرحلة" },
  { section: PHOTOS, name: "gallery", label: "صور الوحدة", type: "photos", wide: true },
  { section: EXTRAS, name: "amenities", label: "المميزات (ميزة في كل سطر)", type: "textarea", wide: true },
  { section: EXTRAS, name: "houseRules", label: "قواعد البيت (قاعدة في كل سطر)", type: "textarea", wide: true },
  { section: EXTRAS, name: "services", label: "الخدمات (خدمة في كل سطر، والمدفوعة: الاسم ثم علامة | ثم السعر)", type: "textarea", wide: true },
  { section: EXTRAS, name: "cleaningRules", label: "لوائح التنظيف (لائحة في كل سطر)", type: "textarea", wide: true },
  { section: "الوصف", name: "description", label: "الوصف", type: "textarea", wide: true },
];

export function ListingForm({ initial, submitLabel, onSubmit }: {
  initial?: Listing;
  submitLabel: string;
  onSubmit: (dto: CreateListingDto) => Promise<unknown>;
}) {
  // كل الصور بتتعرض في مكان واحد
  // الكود بيتولد أول ما الفورم يفتح (للوحدة الجديدة) وبعدها يتعدل براحته
  const [code, setCode] = useState(initial?.code ?? "");
  useEffect(() => { if (!initial?.code) setCode((c) => c || generateUnitCode()); }, [initial?.code]);
  const photos = initial && [...new Set([initial.imageUrl, ...splitLines(initial.gallery)])].filter((url) => url && url !== "/placeholder.svg").join("\n");
  return (
    <div className="grid gap-4">
      <UnitCodeField value={code} onChange={setCode} />
      <GenericForm
        schema={formSchema}
        columns={2}
        fields={fields}
        defaultValues={initial ? { ...initial, gallery: photos } : { title: "", description: "", purpose: "rent", type: "chalet", governorate: "", city: "", zone: "", village: "", phase: "", bathrooms: 1, garages: 0, imageUrl: "", gallery: "", amenities: "", houseRules: "", services: "", cleaningRules: "" }}
        submitLabel={submitLabel}
        onSubmit={async (dto) => {
          await onSubmit({ ...dto, imageUrl: "", code });
        }}
      />
    </div>
  );
}
