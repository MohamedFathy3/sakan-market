"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { z } from "zod";
import { CrudFormCard } from "@/components/dashboard/crud-form-card";
import { DataTable } from "@/components/dashboard/data-table";
import { QueryState } from "@/components/dashboard/query-state";
import { ToggleButton } from "@/components/dashboard/toggle-button";
import { Button } from "@/components/ui/button";
import { RoleOnly } from "@/features/auth/components/can";
import { useLocations } from "@/features/locations/hooks";
import {
  LOCATION_LEVEL_LABELS,
  LOCATION_LEVEL_PATHS,
  LOCATION_LEVEL_SLUGS,
  type LocationLevel,
  type LocationOption,
} from "@/features/locations/types/location.types";
import type { FieldConfig } from "@/components/forms/generic-form";

const formSchema = z.object({
  name: z.string().trim().min(2, "اكتب اسم الموقع").max(60, "الاسم طويل"),
  parentId: z.string(),
});
type LocationForm = z.infer<typeof formSchema>;

const levelLinks = Object.entries(LOCATION_LEVEL_SLUGS).map(([slug, level]) => ({
  slug,
  level,
  label: LOCATION_LEVEL_LABELS[level],
}));

export function LocationsPage({ level }: { level: LocationLevel }) {
  const { query, create, update, remove, toggle } = useLocations();
  const locations = query.data ?? [];
  const [editing, setEditing] = useState<LocationOption | null>(null);
  const [saved, setSaved] = useState(0);
  const [message, setMessage] = useState("");
  const parents = locations.filter((location) => location.active && LOCATION_LEVEL_PATHS[level].includes(location.level));
  const fields = useMemo<FieldConfig<LocationForm>[]>(() => [
    { name: "name", label: `اسم ${LOCATION_LEVEL_LABELS[level]}` },
    ...(LOCATION_LEVEL_PATHS[level].length
      ? [{
          name: "parentId" as const,
          label: LOCATION_LEVEL_PARENT_LABEL[level],
          type: "select" as const,
          options: [
            { value: "", label: `اختار ${LOCATION_LEVEL_PARENT_LABEL[level]}` },
            ...parents.map((parent) => ({
              value: parent.id,
              label: level === "phase" ? `${LOCATION_LEVEL_LABELS[parent.level]}: ${parent.name}` : parent.name,
            })),
          ],
        }]
      : []),
  ], [level, parents]);

  const parentName = (location: LocationOption) => locations.find((parent) => parent.id === location.parentId)?.name ?? "—";
  const submit = async (dto: LocationForm) => {
    const data = { ...dto, level, parentId: dto.parentId || undefined };
    if (editing) await update.mutateAsync({ id: editing.id, dto: data });
    else await create.mutateAsync(data);
    setEditing(null);
    setSaved((count) => count + 1);
    setMessage("");
  };

  return (
    <RoleOnly roles={["admin"]}>
    <div className="grid gap-5">
      <header>
        <h1 className="text-2xl font-bold">إدارة المواقع</h1>
        <p className="mt-1 text-muted">أضف خيارات الموقع التي ستظهر عند إضافة الوحدات أو تعديلها.</p>
      </header>
      <nav className="flex flex-wrap gap-2" aria-label="مستويات الموقع">
        {levelLinks.map((item) => (
          <Link
            key={item.slug}
            href={`/dashboard/locations/${item.slug}`}
            aria-current={item.level === level ? "page" : undefined}
            className={`rounded-full border px-4 py-2 text-sm font-bold ${item.level === level ? "border-primary bg-primary text-white" : "border-border bg-white"}`}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      {LOCATION_LEVEL_PATHS[level].length > 0 && parents.length === 0 && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">أضف {LOCATION_LEVEL_PARENT_HINT[level]} أولًا لتتمكن من إضافة {LOCATION_LEVEL_LABELS[level]}.</p>
      )}
      {message && <p role="alert" className="text-sm text-destructive">{message}</p>}
      <CrudFormCard
        schema={formSchema}
        fields={fields}
        formKey={`${level}-${editing?.id ?? `new-${saved}`}-${locations.length}`}
        editing={!!editing}
        heading={editing ? `تعديل: ${editing.name}` : `إضافة ${LOCATION_LEVEL_LABELS[level]}`}
        submitLabel={editing ? "حفظ التعديل" : "إضافة"}
        defaultValues={{ name: editing?.name ?? "", parentId: editing?.parentId ?? "" }}
        onCancel={() => setEditing(null)}
        onSubmit={submit}
      />
      <QueryState query={query}>
        {(rows) => (
          <DataTable
            rows={rows.filter((location) => location.level === level)}
            columns={[
              { header: LOCATION_LEVEL_LABELS[level], cell: (location) => location.name },
              ...(LOCATION_LEVEL_PATHS[level].length ? [{ header: LOCATION_LEVEL_PARENT_LABEL[level], cell: parentName }] : []),
              { header: "الحالة", cell: (location) => location.active ? "مفعّلة" : "موقوفة" },
              {
                header: "إجراءات",
                cell: (location) => (
                  <div className="flex flex-wrap gap-2">
                    <ToggleButton
                      active={location.active}
                      onToggle={(active) => toggle.mutate({ id: location.id, active }, {
                        onError: (error) => setMessage(error instanceof Error ? error.message : "تعذر تحديث الموقع"),
                      })}
                    />
                    <Button variant="outline" onClick={() => { setEditing(location); setMessage(""); window.scrollTo({ top: 0, behavior: "smooth" }); }}>تعديل</Button>
                    <Button
                      variant="destructive"
                      onClick={() => {
                        if (!window.confirm(`تحذف «${location.name}»؟`)) return;
                        setMessage("");
                        remove.mutate(location.id, {
                          onSuccess: () => editing?.id === location.id && setEditing(null),
                          onError: (error) => setMessage(error instanceof Error ? error.message : "تعذر حذف الموقع"),
                        });
                      }}
                    >
                      حذف
                    </Button>
                  </div>
                ),
              },
            ]}
          />
        )}
      </QueryState>
    </div>
    </RoleOnly>
  );
}

const LOCATION_LEVEL_PARENT_LABEL: Record<LocationLevel, string> = {
  governorate: "",
  city: "المحافظة",
  zone: "المدينة",
  village: "المنطقة",
  phase: "المنطقة أو القرية",
};

const LOCATION_LEVEL_PARENT_HINT: Record<LocationLevel, string> = {
  governorate: "",
  city: "المحافظات",
  zone: "المدن",
  village: "المناطق",
  phase: "المناطق أو القرى",
};
