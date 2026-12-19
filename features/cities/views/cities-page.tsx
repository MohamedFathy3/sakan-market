"use client";
import { useState } from "react";
import { CrudFormCard } from "@/components/dashboard/crud-form-card";
import { DataTable } from "@/components/dashboard/data-table";
import { QueryState } from "@/components/dashboard/query-state";
import { ToggleButton } from "@/components/dashboard/toggle-button";

import { cityFields } from "@/features/cities/config/city-form";
import { RoleOnly } from "@/features/auth/components/can";
import { Button } from "@/components/ui/button";
import { useAreas } from "@/features/areas/hooks";
import { useCities } from "@/features/cities/hooks";
import { citySchema } from "@/features/cities/schemas/city.schema";
import type { City } from "@/features/cities/types/city.types";

function Cities() {
  const { query, create, update, remove, toggle } = useCities();
  const areas = useAreas().query.data ?? [];
  const [editing, setEditing] = useState<City | null>(null);
  const [saved, setSaved] = useState(0);
  const [message, setMessage] = useState("");

  return (
    <>
      <h1 className="text-2xl font-bold">المدن</h1>
      <CrudFormCard
        schema={citySchema}
        fields={cityFields}
        formKey={editing?.id ?? `new-${saved}`}
        editing={!!editing}
        heading={editing ? `تعديل: ${editing.name}` : "مدينة جديدة"}
        submitLabel={editing ? "حفظ التعديل" : "أضف المدينة"}
        defaultValues={{ name: editing?.name ?? "" }}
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
              { header: "المدينة", cell: (c) => c.name },
              { header: "عدد المناطق", cell: (c) => areas.filter((a) => a.cityId === c.id).length },
              { header: "الحالة", cell: (c) => (c.active ? "شغالة" : "موقوفة") },
              {
                header: "إجراءات",
                cell: (c) => (
                  <div className="flex gap-2">
                    <ToggleButton active={c.active} onToggle={(active) => toggle.mutate({ id: c.id, active })} />
                    <Button variant="outline" onClick={() => { setEditing(c); window.scrollTo({ top: 0, behavior: "smooth" }); }}>تعديل</Button>
                    <Button
                      variant="destructive"
                      onClick={() => {
                        if (!window.confirm(`تحذف «${c.name}»؟`)) return;
                        setMessage("");
                        remove.mutate(c.id, { onSuccess: () => editing?.id === c.id && setEditing(null), onError: (error) => setMessage(error.message) });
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

export function CitiesPage() {
  return (
    <RoleOnly roles={["admin"]}>
      <Cities />
    </RoleOnly>
  );
}
