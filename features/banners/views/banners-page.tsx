"use client";
import { useId, useState, type FormEvent, type KeyboardEvent } from "react";
import { QueryState } from "@/components/dashboard/query-state";
import { PhotoPicker } from "@/components/forms/photo-picker";
import { RoleOnly } from "@/features/auth/components/can";
import { useBanners } from "@/features/banners/hooks/use-banners";
import { emptyBanner } from "@/features/banners/config/banner-form";
import { bannerSchema, FLOAT_PAGES, PLACEMENTS } from "@/features/banners/schemas/banner.schema";
import { FLOAT_PAGE_LABELS, PLACEMENT_LABELS, type Banner, type CreateBannerDto } from "@/features/banners/types/banner.types";
import { useMyListings } from "@/features/listings/hooks/use-listings";
import { addDays, today } from "@/lib/date";
import { formatNumber } from "@/lib/number-format";
import { matchesSearch, splitLines } from "@/lib/text";

type Placement = Banner["placement"];
// رسمة صغيرة لكل مكان ظهور: صفحة والإعلان متعلّم فيها
const SPOTS: Record<Placement, { name: string; hint: string; box: [number, number, number, number] }> = {
  home: { name: "الرئيسية", hint: "بانر عريض في الصفحة الرئيسية", box: [4, 8, 40, 9] },
  listings: { name: "فوق نتايج البحث", hint: "شريط في صفحة الوحدات", box: [4, 6, 40, 6] },
  grid: { name: "وسط الوحدات", hint: "كارت بين الوحدات", box: [17, 16, 13, 14] },
  "unit-top": { name: "فوق صفحة الوحدة", hint: "أول حاجة في تفاصيل الوحدة", box: [4, 6, 40, 7] },
  "unit-side": { name: "جنب الحجز", hint: "في صفحة الوحدة", box: [32, 14, 12, 16] },
  float: { name: "عايم", hint: "في جنب الشاشة وانت بتتصفح", box: [33, 23, 11, 8] },
};

function SpotArt({ placement }: { placement: Placement }) {
  const [x, y, w, h] = SPOTS[placement].box;
  return (
    <svg viewBox="0 0 48 34" width="48" height="34" aria-hidden className="bn-spot-art">
      <rect x="1" y="1" width="46" height="32" rx="4" fill="#fff" stroke="currentColor" strokeOpacity=".25" />
      <rect x="1" y="1" width="46" height="4" rx="2" fill="currentColor" fillOpacity=".12" />
      {placement === "grid" && [4, 31].map((cx) => <rect key={cx} x={cx} y="16" width="13" height="14" rx="2" fill="currentColor" fillOpacity=".1" />)}
      <rect x={x} y={y} width={w} height={h} rx="2" fill="var(--accent)" />
    </svg>
  );
}

// حالة الإعلان النهارده
function stateOf(b: Banner) {
  const now = today();
  if (!b.active) return { key: "off", label: "موقوف" };
  if (b.from > now) return { key: "soon", label: `يبدأ ${b.from.slice(8)}/${b.from.slice(5, 7)}` };
  if (b.to && b.to < now) return { key: "ended", label: "انتهى" };
  return { key: "live", label: "شغال دلوقتي" };
}
const shortDate = (d?: string) => (d ? `${d.slice(8)}/${d.slice(5, 7)}/${d.slice(0, 4)}` : "");

function Banners() {
  const { query, create, toggle, update, remove } = useBanners();
  const units = useMyListings().data ?? [];
  const [editing, setEditing] = useState<Banner | null>(null);
  const [form, setForm] = useState<CreateBannerDto>(emptyBanner);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [unitSearch, setUnitSearch] = useState("");
  const [unitOptionsOpen, setUnitOptionsOpen] = useState(false);
  const [activeUnitIndex, setActiveUnitIndex] = useState(0);
  const [show, setShow] = useState<"all" | "live" | "soon" | "ended" | "off">("all");
  const busy = create.isPending || update.isPending;
  const unitListId = useId();

  const patch = (next: Partial<CreateBannerDto>) => { setError(""); setForm((f) => ({ ...f, ...next })); };
  const startEdit = (b: Banner) => {
    setEditing(b);
    setForm({ title: b.title, text: b.text ?? "", link: b.link, placement: b.placement, pages: b.pages, from: b.from, to: b.to ?? "", image: b.image });
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const reset = () => { setEditing(null); setForm(emptyBanner()); setError(""); };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const checked = bannerSchema.safeParse(form);
    if (!checked.success) return setError(checked.error.issues[0].message);
    try {
      if (editing) await update.mutateAsync({ id: editing.id, dto: checked.data });
      else await create.mutateAsync(checked.data);
      setMessage(editing ? `اتعدّل «${checked.data.title}» ✓` : `الإعلان «${checked.data.title}» اتضاف ✓`);
      reset();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "حصلت مشكلة، جرّب تاني");
    }
  };

  const cover = splitLines(form.image)[0];
  const unitId = form.link.match(/^\/listings\/([\w-]+)$/)?.[1] ?? "";
  const selectedUnit = units.find((unit) => unit.id === unitId);
  const visibleUnits = units.filter((unit) => matchesSearch(unitSearch, [unit.code, unit.title]));
  const unitOptionCount = visibleUnits.length + 1;
  const chooseUnit = (link: string) => {
    patch({ link });
    setUnitSearch("");
    setUnitOptionsOpen(false);
  };
  const onUnitSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      if (!unitOptionsOpen) {
        setActiveUnitIndex(0);
        setUnitOptionsOpen(true);
        return;
      }
      setActiveUnitIndex((index) => (index + direction + unitOptionCount) % unitOptionCount);
    } else if (event.key === "Enter" && unitOptionsOpen) {
      event.preventDefault();
      chooseUnit(visibleUnits[activeUnitIndex] ? `/listings/${visibleUnits[activeUnitIndex].id}` : "");
    } else if (event.key === "Escape") {
      setUnitOptionsOpen(false);
    }
  };
  const endsAt = form.to || (form.from ? addDays(form.from, 60) : "");

  return (
    <div className="bn">
      <header className="bn-head">
        <h1>الإعلانات</h1>
        <p>إعلانات على الموقع لوحدات أو عروض. اختار مكان الظهور والمدة، وشوف شكله قبل ما تنزله.</p>
      </header>

      <form className={`bn-editor ${editing ? "is-editing" : ""}`} onSubmit={submit} noValidate>
        <div className="bn-editor-main">
          <div className="bn-editor-top">
            <h2>{editing ? `تعديل «${editing.title}»` : "إعلان جديد"}</h2>
            {editing && <button type="button" className="uo-link" onClick={reset}>إلغاء التعديل</button>}
          </div>

          <div className="bn-sec">
            <span className="bn-l">مكان الظهور</span>
            <div className="bn-spots" role="radiogroup" aria-label="مكان الظهور">
              {PLACEMENTS.map((p) => (
                <button key={p} type="button" role="radio" aria-checked={form.placement === p} className={`bn-spot ${form.placement === p ? "on" : ""}`} onClick={() => patch({ placement: p })}>
                  <SpotArt placement={p} />
                  <span><b>{SPOTS[p].name}</b><small>{SPOTS[p].hint}</small></span>
                </button>
              ))}
            </div>
            {form.placement === "float" && (
              <div className="bn-chips" role="radiogroup" aria-label="صفحات الإعلان العايم">
                <span className="bn-sub">يظهر في:</span>
                {FLOAT_PAGES.map((pg) => <button key={pg} type="button" role="radio" aria-checked={form.pages === pg} className={form.pages === pg ? "on" : ""} onClick={() => patch({ pages: pg })}>{FLOAT_PAGE_LABELS[pg]}</button>)}
              </div>
            )}
          </div>

          <div className="bn-grid">
            <label className="bn-fld wide"><span className="bn-l">العنوان</span><input value={form.title} maxLength={80} placeholder="مثال: خصم ٢٠٪ على شاليهات مارينا" onChange={(e) => patch({ title: e.target.value })} /></label>
            <label className="bn-fld wide"><span className="bn-l">سطر تحت العنوان <em>اختياري</em></span><input value={form.text ?? ""} maxLength={160} placeholder="مثال: لحد آخر الشهر، احجز دلوقتي" onChange={(e) => patch({ text: e.target.value })} /></label>
            <label className="bn-fld"><span className="bn-l">يبدأ يوم</span><input type="date" value={form.from} onChange={(e) => patch({ from: e.target.value })} /></label>
            <label className="bn-fld"><span className="bn-l">ينتهي يوم <em>فاضي = شهرين</em></span><input type="date" value={form.to ?? ""} min={form.from} onChange={(e) => patch({ to: e.target.value })} /></label>
            <label className="bn-fld wide">
              <span className="bn-l"> كود الوحده </span>
              <div className="lookup" onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setUnitOptionsOpen(false); }}>
                <input
                  type="search"
                  role="combobox"
                  autoComplete="off"
                  value={unitOptionsOpen ? unitSearch : selectedUnit ? `${selectedUnit.code ? `كود: ${selectedUnit.code} - ` : ""}وحدة: ${selectedUnit.title}` : ""}
                  maxLength={40}
                  placeholder="دوّر بكود الوحدة أو اسمها"
                  aria-label="دوّر بكود الوحدة أو اسمها"
                  aria-expanded={unitOptionsOpen}
                  aria-controls={unitListId}
                  aria-autocomplete="list"
                  aria-activedescendant={unitOptionsOpen ? `${unitListId}-${activeUnitIndex}` : undefined}
                  onFocus={() => { setUnitSearch(""); setActiveUnitIndex(0); setUnitOptionsOpen(true); }}
                  onChange={(event) => { setUnitSearch(event.target.value); setActiveUnitIndex(0); setUnitOptionsOpen(true); }}
                  onKeyDown={onUnitSearchKeyDown}
                />
                {unitOptionsOpen && (
                  <ul id={unitListId} role="listbox" className="lookup-list" onMouseDown={(event) => event.preventDefault()}>
                    {visibleUnits.map((unit, index) => (
                      <li
                        key={unit.id}
                        id={`${unitListId}-${index}`}
                        role="option"
                        aria-selected={activeUnitIndex === index}
                        onMouseEnter={() => setActiveUnitIndex(index)}
                        onClick={() => chooseUnit(`/listings/${unit.id}`)}
                      >
                        <b>{unit.code ? `كود: ${unit.code}` : "وحدة"}</b>
                        <small>{unit.title}</small>
                      </li>
                    ))}
                    <li
                      id={`${unitListId}-${visibleUnits.length}`}
                      role="option"
                      aria-selected={activeUnitIndex === visibleUnits.length}
                      onMouseEnter={() => setActiveUnitIndex(visibleUnits.length)}
                      onClick={() => chooseUnit("")}
                    >
                      <b>لينك تاني...</b>
                    </li>
                    {visibleUnits.length === 0 && <li className="lookup-empty">مفيش وحدات مطابقة</li>}
                  </ul>
                )}
              </div>
              {!unitId && <input dir="ltr" value={form.link} maxLength={300} placeholder="/listings?purpose=rent أو https://..." onChange={(e) => patch({ link: e.target.value })} />}
            </label>
          </div>

          <div className="bn-sec">
            <span className="bn-l">صورة الإعلان</span>
            <PhotoPicker id="banner-image" single value={form.image} onChange={(image) => patch({ image })} />
          </div>

          {error && <p role="alert" className="uo-error">{error}</p>}
          <div className="bn-actions">
            <button type="submit" className="uo-submit" disabled={busy}>{busy ? "لحظة..." : editing ? "حفظ التعديل" : "نزّل الإعلان"}</button>
            {editing && <button type="button" className="bn-ghost" onClick={reset}>إلغاء</button>}
          </div>
        </div>

        <aside className="bn-preview" aria-label="شكل الإعلان">
          <span className="bn-l">شكله على الموقع</span>
          <div className={`bn-pv bn-pv-${form.placement}`}>
            {cover ? <img src={cover} alt="" /> : <span className="bn-pv-empty">ارفع صورة عشان تشوفها هنا</span>}
            <div className="bn-pv-body">
              <small>إعلان ممول</small>
              <b>{form.title || "عنوان الإعلان"}</b>
              {form.text && <span>{form.text}</span>}
              <i>شوف التفاصيل ←</i>
            </div>
          </div>
          <dl className="bn-pv-meta">
            <div><dt>المكان</dt><dd>{PLACEMENT_LABELS[form.placement]}{form.placement === "float" ? ` • ${FLOAT_PAGE_LABELS[form.pages]}` : ""}</dd></div>
            <div><dt>المدة</dt><dd>{shortDate(form.from)} ← {shortDate(endsAt)}</dd></div>
          </dl>
        </aside>
      </form>

      {message && <p role="status" className="uo-ok">{message}</p>}

      <QueryState query={query}>
        {(all) => {
          const counts = { live: 0, soon: 0, ended: 0, off: 0 } as Record<string, number>;
          all.forEach((b) => { counts[stateOf(b).key]++; });
          const tabs = [["all", "الكل", all.length], ["live", "شغالة", counts.live], ["soon", "مجدولة", counts.soon], ["ended", "انتهت", counts.ended], ["off", "موقوفة", counts.off]] as const;
          const rows = all.filter((b) => show === "all" || stateOf(b).key === show);
          return (
            <section className="bn-list">
              <div className="pill-tabs" role="tablist" aria-label="حالة الإعلانات">
                {tabs.filter(([v, , n]) => v === "all" || n > 0).map(([v, l, n]) => (
                  <button key={v} type="button" role="tab" aria-selected={show === v} className={show === v ? "is-on" : ""} onClick={() => setShow(v)}>{l} <span className="n">{formatNumber(n)}</span></button>
                ))}
              </div>
              {rows.length === 0 ? <p className="empty-state">مفيش إعلانات هنا.</p> : (
                <div className="bn-cards">
                  {rows.map((b) => {
                    const st = stateOf(b);
                    return (
                      <article key={b.id} className={`bn-card ${editing?.id === b.id ? "is-editing" : ""} st-${st.key}`}>
                        <div className="bn-card-img">
                          <img src={splitLines(b.image)[0]} alt="" />
                          <span className={`bn-state st-${st.key}`}>{st.label}</span>
                        </div>
                        <div className="bn-card-body">
                          <b>{b.title}</b>
                          {b.text && <p>{b.text}</p>}
                          <span className="bn-tag">{PLACEMENT_LABELS[b.placement]}{b.placement === "float" ? ` • ${FLOAT_PAGE_LABELS[b.pages]}` : ""}</span>
                          <span className="bn-dates">{shortDate(b.from)} ← {shortDate(b.to)}</span>
                        </div>
                        <footer>
                          <button type="button" role="switch" aria-checked={b.active} aria-label={`${b.title} ${b.active ? "شغال" : "موقوف"}`} className={`units-switch ${b.active ? "on" : ""}`} onClick={() => toggle.mutate({ id: b.id, active: !b.active })}><i /></button>
                          <span className="uo-actions">
                            <button type="button" onClick={() => startEdit(b)}>تعديل</button>
                            <button type="button" className="danger" onClick={() => window.confirm(`تحذف «${b.title}»؟`) && remove.mutate(b.id, { onSuccess: () => editing?.id === b.id && reset() })}>حذف</button>
                          </span>
                        </footer>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          );
        }}
      </QueryState>
    </div>
  );
}

export function BannersPage() {
  return (
    <RoleOnly roles={["admin"]}>
      <Banners />
    </RoleOnly>
  );
}
