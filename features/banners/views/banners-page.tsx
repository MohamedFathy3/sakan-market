"use client";
import { useState } from "react";
import { DataTable } from "@/components/dashboard/data-table";
import { QueryState } from "@/components/dashboard/query-state";
import { ToggleButton } from "@/components/dashboard/toggle-button";
import { GenericForm } from "@/components/forms/generic-form";
import { RoleOnly } from "@/features/auth/components/can";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useBanners } from "@/features/banners/hooks/use-banners";
import { bannerFields, emptyBanner } from "@/features/banners/config/banner-form";
import { bannerSchema } from "@/features/banners/schemas/banner.schema";
import { FLOAT_PAGE_LABELS, PLACEMENT_LABELS, type Banner } from "@/features/banners/types/banner.types";

function Banners() {
  const { query, create, toggle, update, remove } = useBanners();
  const [editing, setEditing] = useState<Banner | null>(null);
  const [saved, setSaved] = useState(0);

  return (
    <>
      <h1 className="text-2xl font-bold">الإعلانات</h1>
      <Card className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-bold">{editing ? `تعديل: ${editing.title}` : "إعلان جديد"}</h2>
          {editing && <Button variant="outline" onClick={() => setEditing(null)}>إلغاء التعديل</Button>}
        </div>
        <GenericForm
          key={editing?.id ?? `new-${saved}`}
          schema={bannerSchema}
          fields={bannerFields}
          columns={2}
          defaultValues={editing ?? emptyBanner()}
          submitLabel={editing ? "حفظ التعديل" : "أضف الإعلان"}
          onSubmit={async (dto) => {
            if (editing) await update.mutateAsync({ id: editing.id, dto });
            else await create.mutateAsync(dto);
            setEditing(null);
            setSaved((n) => n + 1);
          }}
        />
      </Card>
      <QueryState query={query}>
        {(rows) => (
          <DataTable
            rows={rows}
            columns={[
              { header: "الإعلان", cell: (b) => <span className="unit-cell"><img src={b.image} alt="" />{b.title}</span> },
              { header: "المكان", cell: (b) => <>{PLACEMENT_LABELS[b.placement]}{b.placement === "float" && <small className="block text-muted">{FLOAT_PAGE_LABELS[b.pages]}</small>}</> },
              { header: "الفترة", cell: (b) => <span dir="ltr">{b.from} → {b.to}</span> },
              {
                header: "إجراءات",
                cell: (b) => (
                  <div className="flex gap-2">
                    <ToggleButton active={b.active} onToggle={(active) => toggle.mutate({ id: b.id, active })} />
                    <Button variant="outline" onClick={() => { setEditing(b); window.scrollTo({ top: 0, behavior: "smooth" }); }}>تعديل</Button>
                    <Button variant="destructive" onClick={() => window.confirm(`تحذف «${b.title}»؟`) && remove.mutate(b.id, { onSuccess: () => editing?.id === b.id && setEditing(null) })}>حذف</Button>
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

export function BannersPage() {
  return (
    <RoleOnly roles={["admin"]}>
      <Banners />
    </RoleOnly>
  );
}
