"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { QueryState } from "@/components/dashboard/query-state";
import { RoleOnly } from "@/features/auth/components/can";
import { useMyListings } from "@/features/listings/hooks/use-listings";
import { useLocations } from "@/features/locations/hooks";
import {
  LOCATION_LEVEL_LABELS,
  LOCATION_LEVEL_PATHS,
  LOCATION_LEVEL_SLUGS,
  LOCATION_LEVELS,
  type LocationLevel,
  type LocationOption,
} from "@/features/locations/types/location.types";
import { formatNumber } from "@/lib/number-format";
import { matchesSearch } from "@/lib/text";

const formSchema = z.object({
  name: z.string().trim().min(2, "اكتب اسم المكان (حرفين على الأقل)").max(60, "الاسم طويل"),
  parentId: z.string(),
});

const PLURALS: Record<LocationLevel, string> = { governorate: "المحافظات", city: "المدن", zone: "المناطق", village: "القرى", phase: "المراحل" };
const EXAMPLES: Record<LocationLevel, string> = { governorate: "مثال: مطروح", city: "مثال: الساحل الشمالي", zone: "مثال: سيدي عبد الرحمن", village: "مثال: مراسي", phase: "مثال: مارينا 5" };
const PARENT_LABEL: Record<LocationLevel, string> = { governorate: "", city: "جوه أنهي محافظة؟", zone: "جوه أنهي مدينة؟", village: "جوه أنهي منطقة؟", phase: "جوه أنهي منطقة أو قرية؟" };
const CHILD_LEVEL: Partial<Record<LocationLevel, LocationLevel>> = { governorate: "city", city: "zone", zone: "village", village: "phase" };
const slugOf = (level: LocationLevel) => Object.entries(LOCATION_LEVEL_SLUGS).find(([, l]) => l === level)![0];

// مواقع الوحدات: محافظة ← مدينة ← منطقة ← قرية ← مرحلة
export function LocationsPage({ level }: { level: LocationLevel }) {
  const { query, create, update, remove, toggle } = useLocations();
  const listings = useMyListings().data ?? [];
  const locations = query.data ?? [];
  const [editing, setEditing] = useState<LocationOption | null>(null);
  const [name, setName] = useState("");
  const [parentId, setParentId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [under, setUnder] = useState("");
  const needsParent = LOCATION_LEVEL_PATHS[level].length > 0;
  const parents = locations.filter((l) => l.active && LOCATION_LEVEL_PATHS[level].includes(l.level));
  const busy = create.isPending || update.isPending;

  const byId = new Map(locations.map((l) => [l.id, l]));
  const pathOf = (l: LocationOption) => {
    const names: string[] = [];
    for (let at = byId.get(l.parentId ?? ""); at && names.length < 5; at = byId.get(at.parentId ?? "")) names.unshift(at.name);
    return names.join(" ← ");
  };
  const parentLabel = (p: LocationOption) => [pathOf(p), p.name].filter(Boolean).join(" ← ");
  const childrenOf = (l: LocationOption) => locations.filter((c) => c.parentId === l.id).length;
  // الوحدات اللي في المكان ده أو في أي مكان جواه (من أدق مكان متسجل للوحدة لفوق)
  const chainOf = (u: (typeof listings)[number]) => {
    const deepest = (["phase", "village", "zone", "city", "governorate"] as const).find((lv) => u[lv]);
    const start = deepest && locations.find((x) => x.level === deepest && x.name === u[deepest]);
    const ids: string[] = [];
    for (let at = start; at && ids.length < 6; at = byId.get(at.parentId ?? "")) ids.push(at.id);
    return ids;
  };
  const unitsIn = (l: LocationOption) => listings.filter((u) => chainOf(u).includes(l.id)).length;

  const startEdit = (l: LocationOption) => {
    setEditing(l); setName(l.name); setParentId(l.parentId ?? ""); setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const reset = () => { setEditing(null); setName(""); setError(""); };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const checked = formSchema.safeParse({ name, parentId });
    if (!checked.success) return setError(checked.error.issues[0].message);
    if (needsParent && !parentId) return setError(`اختار ${PARENT_LABEL[level].replace("؟", "")}`);
    const dto = { name: checked.data.name, level, parentId: parentId || undefined };
    try {
      if (editing) await update.mutateAsync({ id: editing.id, dto });
      else await create.mutateAsync(dto);
      setMessage(editing ? `اتعدّل «${dto.name}» ✓` : `اتضاف «${dto.name}» ✓`);
      reset();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "حصلت مشكلة، جرّب تاني");
    }
  };

  return (
    <RoleOnly roles={["admin"]}>
      <div className="loc">
        <header className="uo-head">
          <h1>مواقع الوحدات</h1>
          <p>الأماكن اللي بتظهر وانت بتضيف وحدة أو نشاط، والعملاء بيدوّروا بيها. كل مستوى جوه اللي قبله.</p>
        </header>

        <nav className="loc-levels" aria-label="مستويات الموقع">
          {LOCATION_LEVELS.map((l, i) => (
            <Link key={l} href={`/dashboard/locations/${slugOf(l)}`} aria-current={l === level ? "page" : undefined} className={l === level ? "on" : ""}>
              <span className="step">{formatNumber(i + 1)}</span>
              <span><b>{PLURALS[l]}</b><small>{formatNumber(locations.filter((x) => x.level === l).length)}</small></span>
            </Link>
          ))}
        </nav>

        {needsParent && parents.length === 0 && (
          <p className="loc-warn">لازم تضيف {PLURALS[LOCATION_LEVEL_PATHS[level][0]]} الأول عشان تقدر تضيف {PLURALS[level]}. <Link href={`/dashboard/locations/${slugOf(LOCATION_LEVEL_PATHS[level][0])}`}>روح لـ{PLURALS[LOCATION_LEVEL_PATHS[level][0]]} ←</Link></p>
        )}

        <form className={`uo-form ${editing ? "is-editing" : ""}`} onSubmit={submit} noValidate>
          <div className="uo-form-top">
            <h2>{editing ? `تعديل «${editing.name}»` : `ضيف ${LOCATION_LEVEL_LABELS[level]}`}</h2>
            {editing && <button type="button" className="uo-link" onClick={reset}>إلغاء التعديل</button>}
          </div>
          <div className="uo-fields">
            <label className="uo-fld grow">
              <span>اسم {LOCATION_LEVEL_LABELS[level]}</span>
              <input value={name} maxLength={60} placeholder={EXAMPLES[level]} onChange={(e) => { setName(e.target.value); setError(""); }} />
            </label>
            {needsParent && (
              <label className="uo-fld grow">
                <span>{PARENT_LABEL[level]}</span>
                <select className="loc-select" value={parentId} onChange={(e) => { setParentId(e.target.value); setError(""); }}>
                  <option value="">اختار</option>
                  {parents.map((p) => <option key={p.id} value={p.id}>{level === "phase" ? `${LOCATION_LEVEL_LABELS[p.level]}: ` : ""}{parentLabel(p)}</option>)}
                </select>
              </label>
            )}
            <button type="submit" className="uo-submit" disabled={busy}>{busy ? "لحظة..." : editing ? "حفظ التعديل" : "ضيف"}</button>
          </div>
          {error && <p role="alert" className="uo-error">{error}</p>}
        </form>

        {message && <p role="status" className="uo-ok">{message}</p>}

        <QueryState query={query}>
          {(all) => {
            const here = all.filter((l) => l.level === level);
            const filterParents = needsParent ? parents.filter((p) => here.some((l) => l.parentId === p.id)) : [];
            const rows = here
              .filter((l) => (!under || l.parentId === under) && (!search.trim() || matchesSearch(search, [l.name, pathOf(l)])))
              .sort((a, b) => pathOf(a).localeCompare(pathOf(b), "ar") || a.name.localeCompare(b.name, "ar"));
            const child = CHILD_LEVEL[level];
            return (
              <section className="uo-list">
                <div className="uo-bar">
                  <b className="loc-count">{formatNumber(rows.length)} {rows.length === here.length ? "" : `من ${formatNumber(here.length)}`} {PLURALS[level]}</b>
                  <div className="uo-bar-r">
                    <label className="uo-search"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M11 4a7 7 0 1 1 0 14a7 7 0 1 1 0-14M20 20l-4-4" /></svg><input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="دوّر بالاسم" aria-label="بحث" /></label>
                    {filterParents.length > 1 && (
                      <select className="message-pick" aria-label="جوه" value={under} onChange={(e) => setUnder(e.target.value)}>
                        <option value="">كل {PLURALS[LOCATION_LEVEL_PATHS[level][0]]}</option>
                        {filterParents.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                      </select>
                    )}
                  </div>
                </div>
                {rows.length === 0 ? <p className="empty-state">{here.length ? "مفيش أماكن بالبحث ده." : `لسه مفيش ${PLURALS[level]}. ضيف أول واحدة من فوق.`}</p> : (
                  <ul className="uo-rows loc-rows">
                    {rows.map((l) => {
                      const kids = childrenOf(l);
                      const units = unitsIn(l);
                      return (
                        <li key={l.id} className={`${l.active ? "" : "is-off"} ${editing?.id === l.id ? "is-editing" : ""}`}>
                          <span className="loc-pin"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 7.5a2 2 0 1 1 0 4a2 2 0 1 1 0-4" /></svg></span>
                          <span className="loc-main"><b className="uo-name">{l.name}</b>{pathOf(l) && <small>{pathOf(l)}</small>}</span>
                          <span className="loc-stats">
                            {child && <Link href={`/dashboard/locations/${slugOf(child)}`}>{PLURALS[child]}: {formatNumber(kids)}</Link>}
                            <span>الوحدات: {formatNumber(units)}</span>
                          </span>
                          <button type="button" role="switch" aria-checked={l.active} aria-label={`${l.name} ${l.active ? "مفعّل" : "موقوف"}`} className={`units-switch ${l.active ? "on" : ""}`}
                            onClick={() => toggle.mutate({ id: l.id, active: !l.active }, { onError: (e) => setMessage(e instanceof Error ? e.message : "تعذر تحديث المكان") })}><i /></button>
                          <span className="uo-actions">
                            <button type="button" onClick={() => startEdit(l)}>تعديل</button>
                            <button type="button" className="danger" onClick={() => {
                              if (!window.confirm(`تحذف «${l.name}»؟${kids ? ` جواه ${formatNumber(kids)} أماكن.` : ""}`)) return;
                              remove.mutate(l.id, { onSuccess: () => editing?.id === l.id && reset(), onError: (e) => setMessage(e instanceof Error ? e.message : "تعذر حذف المكان") });
                            }}>حذف</button>
                          </span>
                        </li>
                      );
                    })}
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
