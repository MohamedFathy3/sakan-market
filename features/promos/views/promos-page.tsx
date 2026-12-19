"use client";
import { DataTable } from "@/components/dashboard/data-table";
import { QueryState } from "@/components/dashboard/query-state";
import { ToggleButton } from "@/components/dashboard/toggle-button";
import { GenericForm } from "@/components/forms/generic-form";
import { RoleOnly } from "@/features/auth/components/can";
import { Card } from "@/components/ui/card";
import { usePromos } from "@/features/promos/hooks/use-promos";
import { SELLERS } from "@/features/auth/domain/roles";
import { formatPrice } from "@/lib/utils";
import { promoFields } from "@/features/promos/config/promo-form";
import { promoSchema } from "@/features/promos/schemas/promo.schema";

function Promos() {
  const { query, create, toggle } = usePromos();
  return (
    <>
      <h1 className="text-2xl font-bold">أكواد الخصم</h1>
      <Card className="p-6">
        <GenericForm key={create.data?.id ?? "new"} schema={promoSchema} fields={promoFields} columns={2} defaultValues={{ code: "", type: "percent", from: "", to: "" }} submitLabel="أضف الكود" onSubmit={create.mutateAsync} />
      </Card>
      <QueryState query={query}>
        {(rows) => (
          <DataTable
            rows={rows}
            columns={[
              { header: "الكود", cell: (p) => <b dir="ltr">{p.code}</b> },
              { header: "الخصم", cell: (p) => (p.type === "percent" ? `${p.value}٪` : formatPrice(p.value)) },
              { header: "الفترة", cell: (p) => <span dir="ltr">{p.from || p.to ? `${p.from || "…"} → ${p.to || "…"}` : "—"}</span> },
              { header: "الاستخدام", cell: (p) => `${p.used}${p.maxUses ? ` / ${p.maxUses}` : ""}` },
              { header: "الحالة", cell: (p) => <ToggleButton active={p.active} onToggle={(active) => toggle.mutate({ id: p.id, active })} /> },
            ]}
          />
        )}
      </QueryState>
    </>
  );
}

export function PromosPage() {
  return (
    <RoleOnly roles={SELLERS}>
      <Promos />
    </RoleOnly>
  );
}
