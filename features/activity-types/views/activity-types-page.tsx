"use client";

import { useState, type FormEvent } from "react";
import { QueryState } from "@/components/dashboard/query-state";
import { RoleOnly } from "@/features/auth/components/can";
import { useActivityTypes } from "@/features/activity-types/hooks";
import { activityTypeSchema } from "@/features/activity-types/schemas/activity-type.schema";
import type { ActivityType } from "@/features/activity-types/types/activity-type.types";
import { formatNumber } from "@/lib/number-format";
import { matchesSearch } from "@/lib/text";

const Svg = ({ d, size = 18 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
);
const WAVE = "M2 15c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 19c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M12 3l5 8H7z";

// أنواع الأنشطة: الأدمن بيضيف ويعدّل ويوقف، والأنواع المفعّلة بتظهر في خانة «النوع»
export function ActivityTypesPage() {
  const { query, create, update, remove, toggle } = useActivityTypes();
  const [editing, setEditing] = useState<ActivityType | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const busy = create.isPending || update.isPending;
  const fail = (e: unknown, fallback: string) => setMessage(e instanceof Error ? e.message : fallback);

  const startEdit = (type: ActivityType) => {
    setEditing(type);
    setName(type.name);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const cancel = () => { setEditing(null); setName(""); setError(""); };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const checked = activityTypeSchema.safeParse({ name });
    if (!checked.success) return setError(checked.error.issues[0].message);
    try {
      if (editing) await update.mutateAsync({ id: editing.id, dto: checked.data });
      else await create.mutateAsync(checked.data);
      setMessage(editing ? `اتعدّل «${checked.data.name}» ✓` : `اتضاف «${checked.data.name}» ✓ وبقى يظهر في خانة النوع`);
      cancel();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "حصلت مشكلة، جرّب تاني");
    }
  };

  return (
    <RoleOnly roles={["admin"]}>
      <div className="uo">
        <header className="uo-head">
          <h1>أنواع الأنشطة</h1>
          <p>الأنواع المفعّلة بتظهر في خانة «النوع» وانت بتضيف نشاط، وفي فلاتر صفحة الأنشطة. النوع الموقوف بيختفي من الاختيارات، والأنشطة اللي عليه بتفضل زي ما هي.</p>
        </header>

        <form className={`uo-form ${editing ? "is-editing" : ""}`} onSubmit={submit} noValidate>
          <div className="uo-form-top">
            <h2>{editing ? `تعديل «${editing.name}»` : "ضيف نوع جديد"}</h2>
            {editing && <button type="button" className="uo-link" onClick={cancel}>إلغاء التعديل</button>}
          </div>
          <div className="uo-fields">
            <label className="uo-fld grow">
              <span>اسم النوع</span>
              <input value={name} maxLength={40} placeholder="مثال: كاياك، غطس، رحلة يخت" onChange={(e) => { setError(""); setName(e.target.value); }} />
            </label>
            <button type="submit" className="uo-submit" disabled={busy}>{busy ? "لحظة..." : editing ? "حفظ التعديل" : "ضيف"}</button>
          </div>
          {error && <p role="alert" className="uo-error">{error}</p>}
        </form>

        {message && <p role="status" className="uo-ok">{message}</p>}

        <QueryState query={query}>
          {(all) => {
            const rows = all.filter((t) => !search.trim() || matchesSearch(search, [t.name]));
            const on = all.filter((t) => t.active).length;
            return (
              <section className="uo-list">
                <div className="uo-bar">
                  <p className="at-count">{formatNumber(all.length)} نوع • {formatNumber(on)} مفعّل</p>
                  <label className="uo-search"><Svg d="M11 4a7 7 0 1 1 0 14a7 7 0 1 1 0-14M20 20l-4-4" /><input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="دوّر بالاسم" aria-label="بحث في الأنواع" /></label>
                </div>
                {rows.length === 0 ? <p className="empty-state">مفيش أنواع بالاسم ده.</p> : (
                  <ul className="uo-rows">
                    {rows.map((t) => (
                      <li key={t.id} className={`${t.active ? "" : "is-off"} ${editing?.id === t.id ? "is-editing" : ""}`}>
                        <span className="uo-badge t-amenity"><Svg d={WAVE} size={15} />نوع نشاط</span>
                        <b className="uo-name">{t.name}</b>
                        <span className="uo-pr at-used">{t.used ? `${formatNumber(t.used)} نشاط` : "مفيش أنشطة"}</span>
                        <button type="button" role="switch" aria-checked={t.active} aria-label={`${t.name} ${t.active ? "مفعّل" : "موقوف"}`} className={`units-switch ${t.active ? "on" : ""}`}
                          onClick={() => toggle.mutate({ id: t.id, active: !t.active }, { onError: (e) => fail(e, "تعذر تحديث النوع") })}><i /></button>
                        <span className="uo-state">{t.active ? "مفعّل" : "موقوف"}</span>
                        <span className="uo-actions">
                          <button type="button" onClick={() => startEdit(t)}>تعديل</button>
                          <button type="button" className="danger" disabled={!!t.used} title={t.used ? "عليه أنشطة، اوقفه بدل ما تمسحه" : undefined} onClick={() => {
                            if (!window.confirm(`تحذف «${t.name}»؟`)) return;
                            remove.mutate(t.id, { onSuccess: () => editing?.id === t.id && cancel(), onError: (e) => fail(e, "تعذر حذف النوع") });
                          }}>حذف</button>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          }}
        </QueryState>
      </div>
    </RoleOnly>
  );
}
