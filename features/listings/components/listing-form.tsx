"use client";
import { z } from "zod";
import { listingSchema } from "../schemas/listing.schema";
import { useEffect, useState } from "react";
import { RENT_PERIOD_LABELS, rentPeriodOf } from "../domain/rent-period";
import { UnitCodeField } from "./unit-code-field";
import { generateUnitCode } from "../domain/unit-code";
import { splitLines } from "@/lib/text";
import { DETAIL_LABELS, PURPOSE_LABELS, TYPE_LABELS, type CreateListingDto, type DetailKey, type Listing } from "../types/listing.types";
import { GenericForm, type FieldConfig } from "@/components/forms/generic-form";
import { useLocations } from "@/features/locations/hooks";
import { describeLocation, locationChoices } from "@/features/locations/domain/location-choices";
import { LOCATION_LEVELS, type LocationOption } from "@/features/locations/types/location.types";
import { useUnitOptions } from "@/features/unit-options/hooks";
import { UNIT_OPTION_TYPE_LABELS, type UnitOption, type UnitOptionType } from "@/features/unit-options/types/unit-option.types";
import { formatPrice } from "@/lib/utils";

// السعر بيتحدد من تاب الأسعار، وصورة الغلاف بتتاخد من أول صورة، فالاتنين مش في الفورم
const formSchema = listingSchema.omit({ price: true, imageUrl: true, amenities: true, services: true, cleaningRules: true }).extend({
  amenities: z.array(z.string()),
  services: z.array(z.string()),
  cleaningRules: z.array(z.string()),
}).refine((dto) => dto.purpose !== "rent" || !!dto.furnished, { path: ["furnished"], message: "حدد الوحدة مفروشة ولا لأ" });
type Dto = z.infer<typeof formSchema>;

const options = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ value, label }));

const BASIC = "بيانات الوحدة";
const LOCATION = "الموقع";
const PHOTOS = "الصور";
const EXTRAS = "المميزات والخدمات والقواعد ولوائح التنظيف";

const checklistOptions = (options: UnitOption[], type: UnitOptionType, selected: string[]) => {
  const available = options.filter((option) => option.active && option.type === type).map((option) => {
    const value = type === "service" && option.price ? `${option.name} | ${option.price}` : option.name;
    const label = type === "service" && option.price ? `${option.name} — ${formatPrice(option.price)} جنيه` : option.name;
    return { value, label };
  });
  const complete = [...available];
  selected.forEach((value) => {
    if (!complete.some((option) => option.value === value)) complete.push({ value, label: `${value} (اختيار قديم)` });
  });
  return complete;
};

// الفورم متقسم كروت: كل كارت = section
const fieldsFor = (locations: LocationOption[], unitOptions: UnitOption[]): FieldConfig<Dto>[] => {
  return [
    { section: BASIC, name: "title", label: "عنوان الإعلان", wide: true },
    { section: BASIC, name: "purpose", label: "نوع الإعلان", type: "select", options: options(PURPOSE_LABELS), clearOnChange: ["furnished"] },
    {
      section: BASIC, name: "furnished", label: "مفروش ولا غير مفروش؟", type: "select",
      options: [{ value: "", label: "اختار" }, ...options(DETAIL_LABELS.furnished.values)],
      clearOnChange: ["rentPeriod"],
    },
    {
      section: BASIC, name: "rentPeriod", label: "نظام الإيجار (غير المفروش بالشهر بس)", type: "select", showWhen: { field: "purpose", equals: "rent" },
      options: (values) => (values.furnished === "no" ? [{ value: "monthly", label: RENT_PERIOD_LABELS.monthly }] : options(RENT_PERIOD_LABELS)),
    },
    { section: BASIC, name: "type", label: "نوع الوحدة", type: "select", options: options(TYPE_LABELS) },
    { section: BASIC, name: "rooms", label: "عدد الغرف", type: "number" },
    { section: BASIC, name: "bathrooms", label: "عدد الحمامات", type: "number" },
    { section: BASIC, name: "garages", label: "عدد الجراجات", type: "number" },
    { section: BASIC, name: "area", label: "المساحة (متر)", type: "number" },
    { section: BASIC, name: "guests", label: "أقصى عدد أفراد (اختياري)", type: "number", showWhen: { field: "purpose", equals: "rent" } },
    ...(Object.keys(DETAIL_LABELS) as DetailKey[]).filter((name) => name !== "furnished").map((name) => ({
      section: BASIC,
      name,
      label: `${DETAIL_LABELS[name].label} (اختياري)`,
      type: "select" as const,
      showWhen: { field: "purpose", equals: "sale" },
      options: [{ value: "", label: "—" }, ...Object.entries(DETAIL_LABELS[name].values).map(([value, label]) => ({ value, label }))],
    })),
    { section: BASIC, name: "downPayment", label: "المقدم بالجنيه (لو تقسيط)", type: "number", showWhen: { field: "purpose", equals: "sale" } },
    {
      section: LOCATION, name: "city", label: "اكتب اسم المكان واختاره", type: "lookup", wide: true,
      lookup: {
        fills: [...LOCATION_LEVELS],
        choices: locationChoices(locations),
        summary: describeLocation,
        placeholder: "مثال: مراسي، مارينا 5، القاهرة الجديدة",
        empty: "المكان ده مش موجود. الأدمن يقدر يضيفه من «مواقع الوحدات».",
      },
    },
    { section: PHOTOS, name: "gallery", label: "صور الوحدة", type: "photos", wide: true },
    {
      section: EXTRAS, name: "amenities", label: UNIT_OPTION_TYPE_LABELS.amenity, type: "checkboxes", wide: true,
      options: (values) => checklistOptions(unitOptions, "amenity", values.amenities),
    },
    { section: EXTRAS, name: "houseRules", label: "قواعد البيت (قاعدة في كل سطر)", type: "textarea", wide: true },
    {
      section: EXTRAS, name: "services", label: UNIT_OPTION_TYPE_LABELS.service, type: "checkboxes", wide: true,
      options: (values) => checklistOptions(unitOptions, "service", values.services),
    },
    {
      section: EXTRAS, name: "cleaningRules", label: UNIT_OPTION_TYPE_LABELS.cleaningRule, type: "checkboxes", wide: true,
      options: (values) => checklistOptions(unitOptions, "cleaningRule", values.cleaningRules),
    },
    { section: "الوصف", name: "description", label: "الوصف", type: "textarea", wide: true },
  ];
};

export function ListingForm({ initial, submitLabel, onSubmit }: {
  initial?: Listing;
  submitLabel: string;
  onSubmit: (dto: CreateListingDto) => Promise<unknown>;
}) {
  const locationQuery = useLocations().query;
  const unitOptionQuery = useUnitOptions().query;
  const locations = locationQuery.data ?? [];
  const unitOptions = unitOptionQuery.data ?? [];
  const fields = fieldsFor(locations, unitOptions);
  // كل الصور بتتعرض في مكان واحد
  // الكود بيتولد أول ما الفورم يفتح (للوحدة الجديدة) وبعدها يتعدل براحته
  const [code, setCode] = useState(initial?.code ?? "");
  useEffect(() => { if (!initial?.code) setCode((c) => c || generateUnitCode()); }, [initial?.code]);
  const photos = initial && [...new Set([initial.imageUrl, ...splitLines(initial.gallery)])].filter((url) => url && url !== "/placeholder.svg").join("\n");
  const cityLocation = initial && locations.find((location) => location.active && location.level === "city" && location.name === initial.city);
  const governorate = initial?.governorate || locations.find((location) => location.id === cityLocation?.parentId)?.name || "";
  return (
    <div className="grid gap-4">
      <UnitCodeField value={code} onChange={setCode} />
      {locationQuery.isError && <p role="alert" className="text-sm text-destructive">تعذر تحميل اختيارات الموقع. حدّث الصفحة وحاول مرة أخرى.</p>}
      {unitOptionQuery.isError && <p role="alert" className="text-sm text-destructive">تعذر تحميل المميزات والخدمات. حدّث الصفحة وحاول مرة أخرى.</p>}
      <GenericForm
        key={`${initial?.id ?? "new"}-${locations.length}-${unitOptions.length}`}
        schema={formSchema}
        columns={2}
        fields={fields}
        defaultValues={initial
          ? {
              ...initial,
              furnished: initial.furnished ?? "",
              rentPeriod: rentPeriodOf(initial) ?? "",
              governorate,
              gallery: photos,
              amenities: splitLines(initial.amenities),
              services: splitLines(initial.services),
              cleaningRules: splitLines(initial.cleaningRules),
            }
          : {
              title: "", description: "", purpose: "rent", type: "chalet", furnished: "", rentPeriod: "daily", governorate: "", city: "", zone: "", village: "", phase: "",
              bathrooms: 1, garages: 0, gallery: "", amenities: [], houseRules: "", services: [], cleaningRules: [],
            }}
        submitLabel={submitLabel}
        onSubmit={async (dto) => {
          await onSubmit({
            ...dto,
            rentPeriod: dto.purpose !== "rent" ? undefined : dto.furnished === "no" ? "monthly" : dto.rentPeriod || "daily",
            amenities: dto.amenities.join("\n"),
            services: dto.services.join("\n"),
            cleaningRules: dto.cleaningRules.join("\n"),
            imageUrl: "",
            code,
          });
        }}
      />
    </div>
  );
}
