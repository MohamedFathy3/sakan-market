"use client";

import { useState } from "react";
import { CrudFormCard } from "@/components/dashboard/crud-form-card";
import { DataTable } from "@/components/dashboard/data-table";
import { QueryState } from "@/components/dashboard/query-state";
import { ToggleButton } from "@/components/dashboard/toggle-button";
import { Button } from "@/components/ui/button";
import { RoleOnly } from "@/features/auth/components/can";
import { useUnitOptions } from "@/features/unit-options/hooks";
import { unitOptionSchema } from "@/features/unit-options/schemas/unit-option.schema";
import { UNIT_OPTION_TYPE_LABELS, UNIT_OPTION_TYPES, type CreateUnitOptionDto, type UnitOption } from "@/features/unit-options/types/unit-option.types";
import { formatPrice } from "@/lib/utils";
import { formatNumber } from "@/lib/number-format";
import { matchesSearch } from "@/lib/text";
import { Input } from "@/components/ui/input";
import type { UnitOptionType } from "@/features/unit-options/types/unit-option.types";
import type { FieldConfig } from "@/components/forms/generic-form";

const fields: FieldConfig<CreateUnitOptionDto>[] = [
  {
    name: "type",
    label: "نوع الاختيار",
    type: "select",
    options: UNIT_OPTION_TYPES.map((type) => ({ value: type, label: UNIT_OPTION_TYPE_LABELS[type] })),
  },
  { name: "name", label: "الاسم" },
  { name: "price", label: "السعر بالجنيه (للخدمة فقط)", type: "number", showWhen: { field: "type", equals: "service" } },
];

export function UnitOptionsPage() {
  const { query, create, update, remove, toggle } = useUnitOptions();
  const [editing, setEditing] = useState<UnitOption | null>(null);
  const [saved, setSaved] = useState(0);
  const [message, setMessage] = useState("");
  const [type, setType] = useState<UnitOptionType | "all">("all");
  const [status, setStatus] = useState<"all" | "active" | "stopped">("all");
  const [search, setSearch] = useState("");

  const submit = async (dto: CreateUnitOptionDto) => {
    if (editing) await update.mutateAsync({ id: editing.id, dto });
    else await create.mutateAsync(dto);
    setEditing(null);
    setSaved((count) => count + 1);
    setMessage("");
  };

  return (
    <RoleOnly roles={["admin"]}>
      <div className="grid gap-5">
        <header>
          <h1 className="text-2xl font-bold">إدارة اختيارات الوحدات</h1>
          <p className="mt-1 text-muted">أضف المميزات والخدمات ولوائح التنظيف. لوائح التنظيف بتظهر لما تطلب تنظيف، تختار منها البنود اللي المنظف هيعلّم عليها.</p>
        </header>
        {message && <p role="alert" className="text-sm text-destructive">{message}</p>}
        <CrudFormCard
          schema={unitOptionSchema}
          fields={fields}
          formKey={editing?.id ?? `new-${saved}`}
          editing={!!editing}
          heading={editing ? `تعديل: ${editing.name}` : "إضافة اختيار"}
          submitLabel={editing ? "حفظ التعديل" : "إضافة"}
          defaultValues={{ name: editing?.name ?? "", type: editing?.type ?? "amenity", price: editing?.price }}
          onCancel={() => setEditing(null)}
          onSubmit={submit}
        />
        <QueryState query={query}>
          {(all) => {
            const rows = all.filter((o) =>
              (type === "all" || o.type === type) &&
              (status === "all" || (status === "active") === o.active) &&
              (!search.trim() || matchesSearch(search, [o.name])));
            const typeTabs: { value: UnitOptionType | "all"; label: string }[] = [
              { value: "all", label: `الكل (${formatNumber(all.length)})` },
              ...UNIT_OPTION_TYPES.map((t) => ({ value: t, label: `${t === "amenity" ? "المميزات" : t === "service" ? "الخدمات" : "لوائح التنظيف"} (${formatNumber(all.filter((o) => o.type === t).length)})` })),
            ];
            return (
            <>
            <div className="options-filter">
              <div className="pill-tabs" role="tablist" aria-label="نوع الاختيار">
                {typeTabs.map((tab) => (
                  <button key={tab.value} type="button" role="tab" aria-selected={type === tab.value} className={type === tab.value ? "is-on" : ""} onClick={() => setType(tab.value)}>{tab.label}</button>
                ))}
              </div>
              <div className="options-filter-row">
                <Input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="دوّر بالاسم" aria-label="بحث في الاختيارات" />
                <select className="message-pick" aria-label="الحالة" value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
                  <option value="all">كل الحالات</option>
                  <option value="active">المفعّل بس</option>
                  <option value="stopped">الموقوف بس</option>
                </select>
                <span className="text-sm text-muted">ظاهر {formatNumber(rows.length)} من {formatNumber(all.length)}</span>
              </div>
            </div>
            {rows.length === 0 ? <p className="empty-state">مفيش اختيارات بالفلتر ده.</p> : (
            <DataTable
              rows={rows}
              columns={[
                { header: "النوع", cell: (option) => UNIT_OPTION_TYPE_LABELS[option.type] },
                { header: "الاسم", cell: (option) => option.name },
                { header: "السعر", cell: (option) => option.price ? formatPrice(option.price) : "—" },
                { header: "الحالة", cell: (option) => option.active ? "مفعّل" : "موقوف" },
                {
                  header: "إجراءات",
                  cell: (option) => (
                    <div className="flex flex-wrap gap-2">
                      <ToggleButton
                        active={option.active}
                        onToggle={(active) => toggle.mutate({ id: option.id, active }, {
                          onError: (error) => setMessage(error instanceof Error ? error.message : "تعذر تحديث الاختيار"),
                        })}
                      />
                      <Button variant="outline" onClick={() => { setEditing(option); setMessage(""); window.scrollTo({ top: 0, behavior: "smooth" }); }}>تعديل</Button>
                      <Button
                        variant="destructive"
                        onClick={() => {
                          if (!window.confirm(`تحذف «${option.name}»؟`)) return;
                          setMessage("");
                          remove.mutate(option.id, {
                            onSuccess: () => editing?.id === option.id && setEditing(null),
                            onError: (error) => setMessage(error instanceof Error ? error.message : "تعذر حذف الاختيار"),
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
            </>
            );
          }}
        </QueryState>
      </div>
    </RoleOnly>
  );
}
