"use client";
import { useState } from "react";
import { DataTable } from "@/components/dashboard/data-table";
import { QueryState } from "@/components/dashboard/query-state";
import { GenericForm } from "@/components/forms/generic-form";
import { RoleOnly } from "@/features/auth/components/can";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/features/auth/context/auth-context";
import { useActivityMutations, useMyActivities } from "@/features/activities/hooks/use-activities";
import { SELLERS } from "@/features/auth/domain/roles";
import { matchesSearch } from "@/lib/text";
import { formatPrice } from "@/lib/utils";
import { activityFields, blankActivity, statusClass } from "@/features/activities/config/activity-form";
import { activitySchema } from "@/features/activities/schemas/activity.schema";
import { CATEGORY_LABELS, UNIT_LABELS, type Activity, type CreateActivityDto } from "@/features/activities/types/activity.types";
import { STATUS_LABELS } from "@/features/listings/types/listing.types";

function Activities() {
  const { user } = useAuth();
  const admin = user?.role === "admin";
  const query = useMyActivities();
  const { create, update, act, remove } = useActivityMutations();
  const [editing, setEditing] = useState<Activity | null>(null);
  const [version, setVersion] = useState(0);
  const [search, setSearch] = useState("");

  const submit = async (dto: CreateActivityDto) => {
    if (editing) await update.mutateAsync({ id: editing.id, dto });
    else await create.mutateAsync(dto);
    setEditing(null);
    setVersion((v) => v + 1);
  };

  return (
    <>
      <h1 className="text-2xl font-bold">الأنشطة</h1>
      <Card className="p-6">
        <h2 className="mb-4 font-bold">{editing ? `تعديل: ${editing.title}` : "نشاط جديد"}</h2>
        <GenericForm
          key={`${editing?.id ?? "new"}-${version}`}
          schema={activitySchema}
          fields={activityFields}
          columns={2}
          defaultValues={editing ?? blankActivity}
          submitLabel={editing ? "احفظ التعديل" : "أضف النشاط"}
          onSubmit={submit}
        />
        {editing && <Button variant="outline" className="mt-3" onClick={() => setEditing(null)}>إلغاء التعديل</Button>}
        {!admin && <p className="mt-3 text-sm text-muted">أي نشاط جديد أو معدّل بيتراجع من الأدمن قبل ما يظهر على الموقع.</p>}
      </Card>
      {(act.error || remove.error) && <p role="alert" className="text-destructive">{(act.error ?? remove.error)?.message}</p>}
      <QueryState query={query}>
        {(all) => {
          const rows = all.filter((a) => matchesSearch(search, [a.title, CATEGORY_LABELS[a.category], a.location, a.ownerName, STATUS_LABELS[a.status]]));
          return (
            <>
              <div><Input type="search" className="max-w-96" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="دوّر باسم النشاط أو نوعه أو مكانه" aria-label="بحث في الأنشطة" /></div>
              {all.length > 0 && rows.length === 0 ? <p role="status" className="empty-state">مفيش أنشطة بالبحث ده.</p> : (
                <DataTable
                  rows={rows}
                  columns={[
                    { header: "النشاط", cell: (a) => <><b>{a.title}</b><small className="block text-muted">{CATEGORY_LABELS[a.category]} • {a.location}</small></> },
                    { header: "السعر", cell: (a) => `${formatPrice(a.price)} ${UNIT_LABELS[a.priceUnit]}` },
                    { header: "الحالة", cell: (a) => <span className={`status ${statusClass[a.status]}`}>{STATUS_LABELS[a.status]}</span> },
                    { header: "التوثيق", cell: (a) => (admin ? <Button variant="outline" onClick={() => act.mutate({ id: a.id, verified: !a.verified })}>{a.verified ? "إلغاء التوثيق" : "وثّق"}</Button> : a.verified ? "موثّق ✓" : "—") },
                    {
                      header: "إجراءات",
                      cell: (a) => (
                        <div className="flex flex-wrap gap-2">
                          {admin && a.status !== "approved" && <Button onClick={() => act.mutate({ id: a.id, status: "approved" })}>وافق</Button>}
                          {admin && a.status !== "rejected" && <Button variant="outline" onClick={() => act.mutate({ id: a.id, status: "rejected" })}>ارفض</Button>}
                          <Button variant="outline" onClick={() => act.mutate({ id: a.id, active: !a.active })}>{a.active ? "إيقاف" : "تشغيل"}</Button>
                          <Button variant="outline" onClick={() => { setEditing(a); window.scrollTo({ top: 0, behavior: "smooth" }); }}>تعديل</Button>
                          <Button variant="destructive" onClick={() => window.confirm(`تمسح «${a.title}»؟`) && remove.mutate(a.id)}>امسح</Button>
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
    </>
  );
}

export function ActivitiesPage() {
  return (
    <RoleOnly roles={SELLERS}>
      <Activities />
    </RoleOnly>
  );
}
