"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { QueryState } from "@/components/dashboard/query-state";
import { GenericForm } from "@/components/forms/generic-form";
import { RoleOnly } from "@/features/auth/components/can";
import { useAuth } from "@/features/auth/context/auth-context";
import { useActivityMutations, useMyActivities } from "@/features/activities/hooks/use-activities";
import { CREATORS, isCreateOnly } from "@/features/auth/domain/roles";
import { formatNumber } from "@/lib/number-format";
import { matchesSearch } from "@/lib/text";
import { formatPrice } from "@/lib/utils";
import { activityFieldsFor, blankActivity } from "@/features/activities/config/activity-form";
import { useLocations } from "@/features/locations/hooks";
import { activitySchema } from "@/features/activities/schemas/activity.schema";
import { UNIT_LABELS, type Activity, type ActivityCategory, type CreateActivityDto } from "@/features/activities/types/activity.types";
import { useActivityTypes } from "@/features/activity-types/hooks";
import { STATUS_LABELS } from "@/features/listings/types/listing.types";

type Show = "all" | "approved" | "pending" | "rejected" | "off";

// الأنشطة في لوحة التحكم: نفس شكل قايمة الوحدات، والفورم بيفتح لما تضيف أو تعدّل
function Activities() {
  const { user } = useAuth();
  const admin = user?.role === "admin";
  // السيلز بيضيف أنشطة بس: من غير تعديل ولا إيقاف ولا مسح
  const createOnly = isCreateOnly(user?.role);
  const query = useMyActivities();
  const locations = useLocations().query.data ?? [];
  const allTypes = useActivityTypes().query.data ?? [];
  const types = allTypes.filter((t) => t.active).sort((x, y) => x.createdAt.localeCompare(y.createdAt));
  const { create, update, act, remove } = useActivityMutations();
  const [editing, setEditing] = useState<Activity | null>(null);
  const [open, setOpen] = useState(false);
  const [version, setVersion] = useState(0);
  const [search, setSearch] = useState("");
  const [show, setShow] = useState<Show>("all");
  const [category, setCategory] = useState<ActivityCategory | "">("");
  const [menu, setMenu] = useState("");
  const [notice, setNotice] = useState("");
  const menuBox = useRef<HTMLSpanElement>(null);
  const formBox = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent) => { if (!menuBox.current?.contains(e.target as Node)) setMenu(""); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [menu]);

  const openForm = (a: Activity | null) => {
    setEditing(a);
    setOpen(true);
    setVersion((v) => v + 1);
    setTimeout(() => formBox.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };
  const closeForm = () => { setOpen(false); setEditing(null); };

  const submit = async (dto: CreateActivityDto) => {
    if (editing) await update.mutateAsync({ id: editing.id, dto });
    else await create.mutateAsync(dto);
    setNotice(editing ? `اتعدّل «${dto.title}» ✓` : admin ? `«${dto.title}» نزل على الموقع ✓` : `«${dto.title}» اتبعت للمراجعة ✓`);
    closeForm();
  };

  const statusOf = (a: Activity): Exclude<Show, "all"> => (!a.active ? "off" : a.status);

  return (
    <QueryState query={query}>
      {(all) => {
        const counts: Record<Exclude<Show, "all">, number> = { approved: 0, pending: 0, rejected: 0, off: 0 };
        all.forEach((a) => { counts[statusOf(a)]++; });
        const tabs: [Show, string, number][] = [["all", "الكل", all.length], ["approved", "منشورة", counts.approved], ["pending", "في المراجعة", counts.pending], ["rejected", "مرفوضة", counts.rejected], ["off", "موقوفة", counts.off]];
        const cats = [...new Map(all.map((a) => [a.category, a.categoryName ?? a.category])).entries()];
        const rows = all.filter((a) =>
          (show === "all" || statusOf(a) === show) && (!category || a.category === category) &&
          (!search.trim() || matchesSearch(search, [a.title, a.categoryName, a.location, a.city, a.ownerName])));

        return (
          <div className="units">
            <header className="units-head">
              <h1>الأنشطة <small>{formatNumber(all.length)} نشاط</small></h1>
              <button type="button" className="units-new" onClick={() => openForm(null)}><span aria-hidden>+</span> نشاط جديد</button>
            </header>

            <nav className="units-tabs" aria-label="الأقسام">
              <Link href={createOnly ? "/dashboard/links" : "/dashboard/listings"}>الوحدات</Link>
              <span className="on">خدمات وأنشطة {formatNumber(all.length)}</span>
            </nav>

            {open && (
              <div ref={formBox} className={`act-form ${editing ? "is-editing" : ""}`}>
                <div className="act-form-top">
                  <div>
                    <h2>{editing ? `تعديل «${editing.title}»` : "نشاط جديد"}</h2>
                    {!admin && <p>أي نشاط جديد أو معدّل بيتراجع من الإدارة قبل ما يظهر على الموقع.</p>}
                  </div>
                  <button type="button" className="aw-ib" aria-label="اقفل الفورم" onClick={closeForm}>×</button>
                </div>
                <GenericForm
                  key={`${editing?.id ?? "new"}-${version}-${locations.length}-${types.length}`}
                  schema={activitySchema}
                  // النوع القديم بتاع النشاط يفضل في القايمة حتى لو الأدمن وقفه
                  fields={activityFieldsFor(locations, editing && !types.some((t) => t.id === editing.category) ? [...types, { id: editing.category, name: editing.categoryName ?? "نوع موقوف" }] : types)}
                  columns={2}
                  defaultValues={editing ?? { ...blankActivity, category: types[0]?.id ?? "" }}
                  submitLabel={editing ? "احفظ التعديل" : admin ? "نزّل النشاط" : "ابعته للمراجعة"}
                  onSubmit={submit}
                />
              </div>
            )}

            <div className="units-filters">
              <label className="units-search">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M11 4a7 7 0 1 1 0 14a7 7 0 1 1 0-14M20 20l-4-4" /></svg>
                <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="دوّر بالاسم أو المكان" aria-label="بحث في الأنشطة" />
              </label>
              {tabs.filter(([v, , n]) => v === "all" || n > 0).map(([v, l, n]) => (
                <button key={v} type="button" className={`units-chip ${show === v ? "on" : ""}`} aria-pressed={show === v} onClick={() => setShow(v)}>{l} <span>{formatNumber(n)}</span></button>
              ))}
              {cats.length > 1 && (
                <select className="act-cat" aria-label="نوع النشاط" value={category} onChange={(e) => setCategory(e.target.value as ActivityCategory | "")}>
                  <option value="">كل الأنواع</option>
                  {cats.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
                </select>
              )}
            </div>

            {(act.error || remove.error) && <p role="alert" className="text-destructive">{(act.error ?? remove.error)?.message}</p>}
            {notice && <p role="status" className="uo-ok">{notice}</p>}

            {all.length === 0 ? (
              <div className="act-empty">
                <b>لسه مفيش أنشطة</b>
                <p>ضيف بنانا بوت، جت سكي، أو أي نشاط مائي، والعملاء يكلموك على طول من الموقع.</p>
                <button type="button" className="units-new" onClick={() => openForm(null)}>+ ضيف أول نشاط</button>
              </div>
            ) : rows.length === 0 ? <p className="empty-state">مفيش أنشطة بالفلتر ده.</p> : (
              <div className="act-list">
                {rows.map((a) => {
                  const st = statusOf(a);
                  return (
                    <article key={a.id} className={`act-row ${editing?.id === a.id ? "is-editing" : ""} ${a.active ? "" : "is-off"}`}>
                      <img src={a.imageUrl} alt="" />
                      <div className="act-main">
                        <b>{a.title}</b>
                        <span className="act-meta">
                          <em className="act-cat-tag">{a.categoryName}</em>
                          <span>📍 {a.location}{a.city && a.city !== a.location ? `، ${a.city}` : ""}</span>
                          {admin && a.ownerName && <span>• {a.ownerName}</span>}
                        </span>
                      </div>
                      <div className="act-price"><b>{formatPrice(a.price)}</b><small>{UNIT_LABELS[a.priceUnit]}</small></div>
                      <div className="act-facts">
                        <span>⏱ {formatNumber(a.durationMinutes)} دقيقة</span>
                        {a.maxPeople && <span>👥 حتى {formatNumber(a.maxPeople)}</span>}
                      </div>
                      <div className="act-status">
                        <span className={`act-st st-${st}`}>{st === "off" ? "موقوف" : STATUS_LABELS[a.status]}</span>
                        {a.verified && <span className="act-verified">✓ موثّق</span>}
                      </div>
                      {!createOnly && <button type="button" role="switch" aria-checked={a.active} aria-label={`${a.title} ${a.active ? "شغال" : "موقوف"}`} className={`units-switch ${a.active ? "on" : ""}`} onClick={() => act.mutate({ id: a.id, active: !a.active })}><i /></button>}
                      {!createOnly && <span className="units-menu-cell" ref={menu === a.id ? menuBox : undefined}>
                        <button type="button" className="units-dots" aria-label={`إجراءات ${a.title}`} aria-expanded={menu === a.id} onClick={() => setMenu(menu === a.id ? "" : a.id)}>⋮</button>
                        {menu === a.id && (
                          <div className="units-menu" role="menu">
                            <button role="menuitem" type="button" onClick={() => { setMenu(""); openForm(a); }}>تعديل</button>
                            {a.status === "approved" && a.active && <a role="menuitem" href={`/activities/${a.id}`} target="_blank" rel="noopener noreferrer">افتحه على الموقع ↗</a>}
                            {admin && a.status !== "approved" && <button role="menuitem" type="button" onClick={() => { setMenu(""); act.mutate({ id: a.id, status: "approved" }); }}>وافق عليه</button>}
                            {admin && a.status !== "rejected" && <button role="menuitem" type="button" onClick={() => { setMenu(""); act.mutate({ id: a.id, status: "rejected" }); }}>ارفضه</button>}
                            {admin && <button role="menuitem" type="button" onClick={() => { setMenu(""); act.mutate({ id: a.id, verified: !a.verified }); }}>{a.verified ? "إلغاء التوثيق" : "وثّق المشغّل"}</button>}
                            <button role="menuitem" type="button" className="danger" onClick={() => { setMenu(""); if (window.confirm(`تمسح «${a.title}»؟ ده مش بيرجع.`)) remove.mutate(a.id); }}>امسحه</button>
                          </div>
                        )}
                      </span>}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        );
      }}
    </QueryState>
  );
}

export function ActivitiesPage() {
  return (
    <RoleOnly roles={CREATORS}>
      <Activities />
    </RoleOnly>
  );
}
