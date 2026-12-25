"use client";

import { useState, type FormEvent } from "react";
import { QueryState } from "@/components/dashboard/query-state";
import { RoleOnly } from "@/features/auth/components/can";
import { useUnitOptions } from "@/features/unit-options/hooks";
import { unitOptionSchema } from "@/features/unit-options/schemas/unit-option.schema";
import { UNIT_OPTION_TYPE_LABELS, UNIT_OPTION_TYPES, type UnitOption, type UnitOptionType } from "@/features/unit-options/types/unit-option.types";
import { formatNumber } from "@/lib/number-format";
import { matchesSearch } from "@/lib/text";
import { formatPrice } from "@/lib/utils";

const TYPE_INFO: Record<UnitOptionType, { plural: string; hint: string; placeholder: string; icon: string }> = {
  amenity: { plural: "المميزات", hint: "حاجة موجودة في الوحدة", placeholder: "مثال: تكييف، مطبخ مجهز", icon: "M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z" },
  service: { plural: "الخدمات", hint: "العميل بيطلبها، بسعر أو من غير رسوم", placeholder: "مثال: تنظيف يومي، توصيل من المطار", icon: "M4 19h16M6 19v-6a6 6 0 0 1 12 0v6M12 4v3M10 4h4" },
  houseRule: { plural: "قواعد البيت", hint: "قاعدة خاصة بالإقامة في الوحدة", placeholder: "مثال: ممنوع التدخين داخل الوحدة", icon: "M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9" },
  cleaningRule: { plural: "لوائح التنظيف", hint: "بند المنظف بيعلّم عليه", placeholder: "مثال: تغيير الملايات والفوط", icon: "M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9" },
};

const Svg = ({ d, size = 18 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
);

interface FormState { type: UnitOptionType; name: string; price: string; free: boolean }
const blank = (type: UnitOptionType = "amenity"): FormState => ({ type, name: "", price: "", free: false });

// إدارة اختيارات الوحدات: المميزات والخدمات ولوائح التنظيف
export function UnitOptionsPage() {
  const { query, create, update, remove, toggle } = useUnitOptions();
  const [editing, setEditing] = useState<UnitOption | null>(null);
  const [form, setForm] = useState<FormState>(blank());
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [type, setType] = useState<UnitOptionType | "all">("all");
  const [status, setStatus] = useState<"all" | "active" | "stopped">("all");
  const [search, setSearch] = useState("");
  const busy = create.isPending || update.isPending;

  const patch = (next: Partial<FormState>) => { setError(""); setForm((f) => ({ ...f, ...next })); };
  const startEdit = (option: UnitOption) => {
    setEditing(option);
    setForm({ type: option.type, name: option.name, price: option.price ? String(option.price) : "", free: option.type === "service" && !option.price });
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const cancel = () => { setEditing(null); setForm(blank(form.type)); setError(""); };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const service = form.type === "service";
    const dto = { type: form.type, name: form.name, price: service && !form.free && form.price ? Number(form.price) : undefined, free: service ? form.free : undefined };
    const checked = unitOptionSchema.safeParse(dto);
    if (!checked.success) return setError(checked.error.issues[0].message);
    try {
      if (editing) await update.mutateAsync({ id: editing.id, dto: checked.data });
      else await create.mutateAsync(checked.data);
      setMessage(editing ? `اتعدّل «${checked.data.name}» ✓` : `اتضاف «${checked.data.name}» لـ${TYPE_INFO[form.type].plural} ✓`);
      setEditing(null);
      setForm(blank(form.type));
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "حصلت مشكلة، جرّب تاني");
    }
  };

  const service = form.type === "service";

  return (
    <RoleOnly roles={["admin"]}>
      <div className="uo">
        <header className="uo-head">
          <h1>اختيارات الوحدات</h1>
          <p>المميزات والخدمات بتظهر كاختيارات وانت بتضيف وحدة. لوائح التنظيف بتظهر لما تطلب تنظيف، تختار منها البنود اللي المنظف هيعلّم عليها.</p>
        </header>

        <form className={`uo-form ${editing ? "is-editing" : ""}`} onSubmit={submit} noValidate>
          <div className="uo-form-top">
            <h2>{editing ? `تعديل «${editing.name}»` : "ضيف اختيار جديد"}</h2>
            {editing && <button type="button" className="uo-link" onClick={cancel}>إلغاء التعديل</button>}
          </div>
          <div className="uo-types" role="radiogroup" aria-label="نوع الاختيار">
            {UNIT_OPTION_TYPES.map((t) => (
              <button key={t} type="button" role="radio" aria-checked={form.type === t} className={`uo-type t-${t} ${form.type === t ? "on" : ""}`} onClick={() => patch({ type: t })}>
                <span className="ic"><Svg d={TYPE_INFO[t].icon} size={20} /></span>
                <span><b>{UNIT_OPTION_TYPE_LABELS[t]}</b><small>{TYPE_INFO[t].hint}</small></span>
              </button>
            ))}
          </div>
          <div className="uo-fields">
            <label className="uo-fld grow">
              <span>الاسم</span>
              <input value={form.name} maxLength={100} placeholder={TYPE_INFO[form.type].placeholder} onChange={(e) => patch({ name: e.target.value })} />
            </label>
            {service && (
              <div className="uo-fld">
                <span>السعر</span>
                <div className="uo-price">
                  <button type="button" className={`uo-free ${form.free ? "on" : ""}`} aria-pressed={form.free} onClick={() => patch({ free: !form.free })}>
                    <Svg d={form.free ? "M5 12.5l4.5 4.5L19 7.5" : "M12 5v14M5 12h14"} size={16} />من غير رسوم
                  </button>
                  {!form.free && <span className="uo-money"><input inputMode="numeric" dir="ltr" value={form.price} placeholder="0" aria-label="السعر بالجنيه" onChange={(e) => patch({ price: e.target.value.replace(/[^\d]/g, "") })} />جنيه</span>}
                </div>
              </div>
            )}
            <button type="submit" className="uo-submit" disabled={busy}>{busy ? "لحظة..." : editing ? "حفظ التعديل" : "ضيف"}</button>
          </div>
          {error && <p role="alert" className="uo-error">{error}</p>}
        </form>

        {message && <p role="status" className="uo-ok">{message}</p>}

        <QueryState query={query}>
          {(all) => {
            const rows = all.filter((o) =>
              (type === "all" || o.type === type) &&
              (status === "all" || (status === "active") === o.active) &&
              (!search.trim() || matchesSearch(search, [o.name])));
            const tabs: { value: UnitOptionType | "all"; label: string; n: number }[] = [
              { value: "all", label: "الكل", n: all.length },
              ...UNIT_OPTION_TYPES.map((t) => ({ value: t, label: TYPE_INFO[t].plural, n: all.filter((o) => o.type === t).length })),
            ];
            return (
              <section className="uo-list">
                <div className="uo-bar">
                  <div className="pill-tabs" role="tablist" aria-label="نوع الاختيار">
                    {tabs.map((tab) => (
                      <button key={tab.value} type="button" role="tab" aria-selected={type === tab.value} className={type === tab.value ? "is-on" : ""} onClick={() => setType(tab.value)}>{tab.label} <span className="n">{formatNumber(tab.n)}</span></button>
                    ))}
                  </div>
                  <div className="uo-bar-r">
                    <label className="uo-search"><Svg d="M11 4a7 7 0 1 1 0 14a7 7 0 1 1 0-14M20 20l-4-4" /><input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="دوّر بالاسم" aria-label="بحث في الاختيارات" /></label>
                    <select className="message-pick" aria-label="الحالة" value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
                      <option value="all">كل الحالات</option>
                      <option value="active">المفعّل بس</option>
                      <option value="stopped">الموقوف بس</option>
                    </select>
                  </div>
                </div>

                {rows.length === 0 ? <p className="empty-state">مفيش اختيارات بالفلتر ده.</p> : (
                  <ul className="uo-rows">
                    {rows.map((o) => (
                      <li key={o.id} className={`${o.active ? "" : "is-off"} ${editing?.id === o.id ? "is-editing" : ""}`}>
                        <span className={`uo-badge t-${o.type}`}><Svg d={TYPE_INFO[o.type].icon} size={15} />{UNIT_OPTION_TYPE_LABELS[o.type]}</span>
                        <b className="uo-name">{o.name}</b>
                        <span className="uo-pr">{o.type !== "service" ? null : o.price ? formatPrice(o.price) : <span className="free-tag">من غير رسوم</span>}</span>
                        <button type="button" role="switch" aria-checked={o.active} aria-label={`${o.name} ${o.active ? "مفعّل" : "موقوف"}`} className={`units-switch ${o.active ? "on" : ""}`}
                          onClick={() => toggle.mutate({ id: o.id, active: !o.active }, { onError: (e) => setMessage(e instanceof Error ? e.message : "تعذر تحديث الاختيار") })}><i /></button>
                        <span className="uo-state">{o.active ? "مفعّل" : "موقوف"}</span>
                        <span className="uo-actions">
                          <button type="button" onClick={() => startEdit(o)}>تعديل</button>
                          <button type="button" className="danger" onClick={() => {
                            if (!window.confirm(`تحذف «${o.name}»؟`)) return;
                            remove.mutate(o.id, { onSuccess: () => editing?.id === o.id && cancel(), onError: (e) => setMessage(e instanceof Error ? e.message : "تعذر حذف الاختيار") });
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
