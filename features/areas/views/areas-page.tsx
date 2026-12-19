"use client";
import { useMemo, useState } from "react";
import { CrudFormCard } from "@/components/dashboard/crud-form-card";
import { DataTable } from "@/components/dashboard/data-table";
import { QueryState } from "@/components/dashboard/query-state";
import { ToggleButton } from "@/components/dashboard/toggle-button";
import { areaFields } from "@/features/areas/config/area-form";
import { RoleOnly } from "@/features/auth/components/can";
import { Button } from "@/components/ui/button";
import { useAreas } from "@/features/areas/hooks";
import { areaSchema } from "@/features/areas/schemas/area.schema";
import type { Area } from "@/features/areas/types/area.types";
import { useCities } from "@/features/cities/hooks";

function Areas() {
  const { query, create, update, remove, toggle } = useAreas();
  const cities = useCities().query.data ?? [];
  const [editing, setEditing] = useState<Area | null>(null);
  const [saved, setSaved] = useState(0);
  const [message, setMessage] = useState("");

  const cityName = (id: string) => cities.find((c) => c.id === id)?.name ?? "—";
  const fields = useMemo(() => areaFields(cities), [cities]);

  return (
    <>
      <h1 className="text-2xl font-bold">المناطق</h1>
      {!cities.length && <p className="text-muted">أضف مدينة الأول من شاشة المدن.</p>}
      <CrudFormCard
        schema={areaSchema}
        fields={fields}
        formKey={`${editing?.id ?? `new-${saved}`}-${cities.length}`}
        editing={!!editing}
        heading={editing ? `تعديل: ${editing.name}` : "منطقة جديدة"}
        submitLabel={editing ? "حفظ التعديل" : "أضف المنطقة"}
        defaultValues={{ name: editing?.name ?? "", cityId: editing?.cityId ?? "" }}
        onCancel={() => setEditing(null)}
        onSubmit={async (dto) => {
          if (editing) await update.mutateAsync({ id: editing.id, dto });
          else await create.mutateAsync(dto);
          setEditing(null);
          setSaved((n) => n + 1);
        }}
      />
      {message && <p role="alert" className="text-sm text-destructive">{message}</p>}
      <QueryState query={query}>
        {(rows) => (
          <DataTable
            rows={rows}
            columns={[
              { header: "المنطقة", cell: (a) => a.name },
              { header: "المدينة", cell: (a) => cityName(a.cityId) },
              { header: "الحالة", cell: (a) => (a.active ? "شغالة" : "موقوفة") },
              {
                header: "إجراءات",
                cell: (a) => (
                  <div className="flex gap-2">
                    <ToggleButton active={a.active} onToggle={(active) => toggle.mutate({ id: a.id, active })} />
                    <Button variant="outline" onClick={() => { setEditing(a); window.scrollTo({ top: 0, behavior: "smooth" }); }}>تعديل</Button>
                    <Button
                      variant="destructive"
                      onClick={() => {
                        if (!window.confirm(`تحذف «${a.name}»؟`)) return;
                        setMessage("");
                        remove.mutate(a.id, { onSuccess: () => editing?.id === a.id && setEditing(null), onError: (error) => setMessage(error.message) });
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
    </>
  );
}

export function AreasPage() {
  return (
    <RoleOnly roles={["admin"]}>
      <Areas />
    </RoleOnly>
  );
}
