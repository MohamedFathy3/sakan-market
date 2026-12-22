"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { controlClass, Input } from "@/components/ui/input";
import { useListingMutations } from "../hooks/use-listings";
import { WEEK_DAYS } from "../domain/booking-policy";
import { formatPrice } from "@/lib/utils";
import { CANCEL_PRESETS, HOLD_HOURS, PAY_METHODS, settingsSchema } from "../schemas/listing.schema";
import { splitLines } from "@/lib/text";
import type { Listing, ListingSettings, PaymentTerms } from "../types/listing.types";

const RULE_PRESETS = ["ممنوع التدخين", "ممنوع الحفلات", "ممنوع الحيوانات الأليفة", "للعائلات فقط", "ممنوع الزيارات", "البطاقة مطلوبة عند الوصول"];
const num = (value: string) => (value === "" ? undefined : Number(value));

const ICONS = {
  calendar: "M7 3v3m10-3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z",
  card: "M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Zm-1 4h18M7 14h4",
  list: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01",
  coins: "M12 8c4.4 0 8-1.3 8-3s-3.6-3-8-3-8 1.3-8 3 3.6 3 8 3Zm-8-3v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6",
  minus: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM8 12h8",
};

type SectionKind = "rules" | "payment" | "stay" | "expenses" | "excluded";
interface FormProps { source: Listing; targets: string[]; picker: ReactNode }

// اختيار الوحدات اللي القسم هيتحفظ عليها: الوحدات المختارة كـ chips، و«+» بيفتح قايمة تختار منها
function UnitPicker({ units, selected, onChange }: { units: Listing[]; selected: string[]; onChange: (ids: string[]) => void }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => { if (!box.current?.contains(event.target as Node)) setOpen(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", escape); };
  }, [open]);
  const all = selected.length === units.length;
  const toggle = (id: string, on: boolean) => onChange(on ? units.filter((u) => u.id === id || selected.includes(u.id)).map((u) => u.id) : selected.filter((v) => v !== id));

  return (
    <div className="unit-picker" ref={box}>
      <span className="unit-picker-label">الإعدادات دي هتتحفظ على:</span>
      <div className="unit-chips">
        {all && units.length > 1 ? (
          <span className="unit-chip is-all">كل الوحدات ({units.length})<button type="button" aria-label="شيل كل الوحدات" onClick={() => onChange([])}>×</button></span>
        ) : selected.map((id) => {
          const unit = units.find((u) => u.id === id);
          return unit && <span key={id} className="unit-chip">{unit.title}<button type="button" aria-label={`شيل ${unit.title}`} onClick={() => toggle(id, false)}>×</button></span>;
        })}
        {!all && <button type="button" className="unit-add" aria-expanded={open} onClick={() => setOpen((v) => !v)}>+ {selected.length ? "وحدات تانية" : "اختار الوحدات"}</button>}
      </div>
      {open && (
        <div className="unit-menu" role="dialog" aria-label="اختار الوحدات">
          {units.length > 1 && <label className="is-all"><input type="checkbox" checked={all} onChange={(e) => onChange(e.target.checked ? units.map((u) => u.id) : [])} />كل الوحدات</label>}
          {units.map((u) => (
            <label key={u.id}><input type="checkbox" checked={selected.includes(u.id)} onChange={(e) => toggle(u.id, e.target.checked)} /><span>{u.title}<small>{[u.zone || u.city, u.phase].filter(Boolean).join(" • ")}</small></span></label>
          ))}
          <Button type="button" onClick={() => setOpen(false)}>تم</Button>
        </div>
      )}
    </div>
  );
}

// قاعدة واحدة: الوحدات اللي هتتطبق عليها + الإعدادات + حفظ
function Shell({ summary, children, targets, picker, changes, onReset }: {
  icon: keyof typeof ICONS;
  title: string;
  summary: string;
  children: ReactNode;
  targets: string[];
  picker: ReactNode;
  changes: () => ListingSettings | string; // نص = رسالة خطأ
  onReset?: () => void;
}) {
  const { settings } = useListingMutations();
  const [message, setMessage] = useState("");

  const save = async () => {
    if (!targets.length) return setMessage("اختار وحدة واحدة على الأقل");
    const value = changes();
    if (typeof value === "string") return setMessage(value);
    const checked = settingsSchema.safeParse(value);
    if (!checked.success) return setMessage(checked.error.issues[0].message);
    try {
      for (const id of targets) await settings.mutateAsync({ id, ...checked.data });
      setMessage(targets.length > 1 ? `اتحفظ على ${targets.length} وحدات ✓` : "اتحفظ ✓");
    } catch (error) {
      setMessage((error as Error).message);
    }
  };

  return (
    <div className="rule-card-body" onChange={() => setMessage("")}>
      {picker}
      <p className="rule-card-summary">{summary}</p>
      {children}
      <div className="setting-save">
        <Button type="button" onClick={save} disabled={settings.isPending || !targets.length}>{targets.length > 1 ? `حفظ على ${targets.length} وحدات` : "حفظ"}</Button>
        {onReset && <Button type="button" variant="outline" onClick={() => { setMessage(""); onReset(); }}>رجّع الأصلي</Button>}
        <span role="status">{message}</span>
      </div>
    </div>
  );
}

function RulesForm({ source, targets, picker }: FormProps) {
  const [minNights, setMinNights] = useState(String(source.minNights ?? 1));
  const [byDay, setByDay] = useState<string[]>(WEEK_DAYS.map((_, day) => String(source.rules?.minByDay?.[day] ?? "")));
  const [maxNights, setMaxNights] = useState(String(source.rules?.maxNights ?? ""));
  const [notice, setNotice] = useState(String(source.rules?.noticeDays ?? ""));
  // أيام الوصول الخاصة متقفلة لحد ما المالك يدوس على الزرار ويشغّلها
  // مقفول دايماً في الأول. لو المالك ما لمسوش، الأيام المتسجلة قبل كده بتفضل زي ما هي عند الحفظ
  const [byDayOn, setByDayOn] = useState(false);
  const [touched, setTouched] = useState(false);
  const saved = (source.rules?.minByDay ?? []).filter(Boolean).length;
  const keepSaved = !byDayOn && !touched;
  const special = byDayOn ? byDay.filter(Boolean).length : keepSaved ? saved : 0;

  const changes = () => ({
    minNights: Number(minNights) || 1,
    rules: { minByDay: byDay.map((v) => (byDayOn || keepSaved ? num(v) ?? null : null)), maxNights: num(maxNights), noticeDays: num(notice) },
  });

  return (
    <Shell
      icon="calendar"
      title="قواعد الحجز"
      summary={`${Number(minNights) > 1 ? `أقل مدة ${minNights} ليالي` : "من غير حد أدنى"}${special ? ` • ${special} أيام ليها حد خاص` : ""}${maxNights ? ` • أقصى ${maxNights} ليلة` : ""}`}
      targets={targets}
      picker={picker}
      changes={changes}
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="field">أقل عدد ليالي<Input type="number" min="1" max="60" value={minNights} onChange={(e) => setMinNights(e.target.value)} /></label>
        <label className="field">أقصى عدد ليالي<Input type="number" min="1" max="365" placeholder="مفتوح" value={maxNights} onChange={(e) => setMaxNights(e.target.value)} /></label>
        <label className="field">الحجز قبل الوصول بكام يوم<Input type="number" min="0" max="60" placeholder="0" value={notice} onChange={(e) => setNotice(e.target.value)} /></label>
      </div>
      <button type="button" role="switch" aria-checked={byDayOn} className={`setting-switch ${byDayOn ? "is-on" : ""}`} onClick={() => { setByDayOn(!byDayOn); setTouched(true); }}>
        <span className="setting-switch-track" aria-hidden><span /></span>
        <span><strong>أقل مدة مختلفة حسب يوم الوصول</strong><small>{byDayOn ? "شغّالة: اكتب أقل عدد ليالي لكل يوم، وسيب اليوم فاضي لو زي العادي" : (keepSaved && saved ? `فيه ${saved} أيام متظبطة ليهم مدة خاصة. دوس عشان تشوفهم وتعدّلهم` : "مثلاً اللي يوصل الخميس لازم يحجز ليلتين. دوس عشان تشغّلها")}</small></span>
      </button>
      {byDayOn && (
        <div className="day-grid">
          {WEEK_DAYS.map((day, index) => (
            <label key={day} className="field">{day}<Input type="number" min="1" max="60" placeholder={minNights} value={byDay[index]} onChange={(e) => setByDay((list) => list.map((v, i) => (i === index ? e.target.value : v)))} /></label>
          ))}
        </div>
      )}
    </Shell>
  );
}

function PaymentForm({ source, targets, picker }: FormProps) {
  const [terms, setTerms] = useState<PaymentTerms>(
    source.terms ?? { depositType: "percent", deposit: 0, holdHours: 24, balanceDays: 0, insuranceType: "none", insurance: 0, methods: [], instapay: "", wallet: "", bank: "", cancellation: "" },
  );
  const setTerm = (next: Partial<PaymentTerms>) => setTerms((current) => ({ ...current, ...next }));
  return (
    <Shell
      icon="card"
      title="الحجز والدفع"
      summary={[
        terms.deposit ? `عربون ${terms.depositType === "percent" ? `${terms.deposit}٪` : formatPrice(terms.deposit)}` : "من غير عربون",
        terms.insuranceType === "night" ? "تأمين بسعر ليلة" : terms.insuranceType === "amount" ? `تأمين ${formatPrice(terms.insurance)}` : "من غير تأمين",
        terms.methods.length ? `${terms.methods.length} طرق دفع` : "",
      ].filter(Boolean).join(" • ")}
      targets={targets}
      picker={picker}
      changes={() => ({ terms })}
    >
      <h3>فين الضيف يحوّل</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="field">إنستاباي (العنوان أو اللينك)<Input dir="ltr" maxLength={120} value={terms.instapay} onChange={(e) => setTerm({ instapay: e.target.value })} /></label>
          <label className="field">محفظة موبايل<Input dir="ltr" type="tel" maxLength={120} value={terms.wallet} onChange={(e) => setTerm({ wallet: e.target.value })} /></label>
          <label className="field">تحويل بنكي (اختياري)<Input maxLength={120} placeholder="البنك واسم الحساب ورقمه" value={terms.bank} onChange={(e) => setTerm({ bank: e.target.value })} /></label>
        </div>
        <p className="setting-hint">البيانات دي مبتظهرش على الموقع، بتتحط بس في رسالة طلب الدفع.</p>
        <div className="checks">
          {PAY_METHODS.map((method) => (
            <label key={method}><input type="checkbox" checked={terms.methods.includes(method)} onChange={(e) => setTerm({ methods: e.target.checked ? [...terms.methods, method] : terms.methods.filter((m) => m !== method) })} />{method}</label>
          ))}
        </div>
        <h3>العربون</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="field">نوعه
            <select className={controlClass} value={terms.depositType} onChange={(e) => setTerm({ depositType: e.target.value as PaymentTerms["depositType"] })}>
              <option value="percent">نسبة ٪ من الإجمالي</option>
              <option value="amount">مبلغ ثابت (جنيه)</option>
            </select>
          </label>
          <label className="field">{terms.depositType === "percent" ? "النسبة ٪" : "المبلغ"}<Input type="number" min="0" value={terms.deposit || ""} placeholder="0" onChange={(e) => setTerm({ deposit: Number(e.target.value) })} /></label>
          <label className="field">مهلة الدفع
            <select className={controlClass} value={terms.holdHours} onChange={(e) => setTerm({ holdHours: Number(e.target.value) })}>
              {HOLD_HOURS.map((hours) => <option key={hours} value={hours}>{hours ? `${hours} ساعة` : "من غير مهلة"}</option>)}
            </select>
          </label>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="field">الباقي يتدفع
            <select className={controlClass} value={terms.balanceDays ? "before" : "arrival"} onChange={(e) => setTerm({ balanceDays: e.target.value === "before" ? 7 : 0 })}>
              <option value="arrival">عند الوصول</option>
              <option value="before">قبل الوصول بكام يوم</option>
            </select>
          </label>
          {terms.balanceDays > 0 && <label className="field">عدد الأيام<Input type="number" min="1" max="60" value={terms.balanceDays} onChange={(e) => setTerm({ balanceDays: Number(e.target.value) })} /></label>}
          <label className="field">التأمين
            <select className={controlClass} value={terms.insuranceType} onChange={(e) => setTerm({ insuranceType: e.target.value as PaymentTerms["insuranceType"] })}>
              <option value="none">مفيش</option>
              <option value="night">سعر ليلة</option>
              <option value="amount">مبلغ ثابت</option>
            </select>
          </label>
          {terms.insuranceType === "amount" && <label className="field">مبلغ التأمين<Input type="number" min="0" value={terms.insurance || ""} onChange={(e) => setTerm({ insurance: Number(e.target.value) })} /></label>}
        </div>
        <label className="field">شروط الإلغاء<textarea className="setting-text" maxLength={500} rows={3} placeholder="مثلاً: العربون مش بيترد. لو اتلغى قبل الوصول بـ 14 يوم بنرجع نصه." value={terms.cancellation} onChange={(e) => setTerm({ cancellation: e.target.value })} /></label>
        <div className="checks">
          {Object.entries(CANCEL_PRESETS).map(([name, text]) => <button key={name} type="button" onClick={() => setTerm({ cancellation: text })}>نص {name}</button>)}
        </div>
    </Shell>
  );
}

function StayForm({ source, targets, picker }: FormProps) {
  const [times, setTimes] = useState({ checkInTime: source.stay?.checkInTime ?? "", checkOutTime: source.stay?.checkOutTime ?? "" });
  const [rules, setRules] = useState(source.stay?.rules ?? []);
  const [extra, setExtra] = useState(rules.filter((rule) => !RULE_PRESETS.includes(rule)).join("\n"));
  const [agree, setAgree] = useState(source.stay?.agree ?? false);
  const allRules = [...rules.filter((rule) => RULE_PRESETS.includes(rule)), ...splitLines(extra)];
  return (
    <Shell
      icon="list"
      title="سياسات الإقامة"
      summary={allRules.length ? `${allRules.length} قواعد${times.checkInTime ? ` • الدخول ${times.checkInTime}` : ""}` : "مفيش قواعد لسه"}
      targets={targets}
      picker={picker}
      changes={() => ({ stay: { ...times, rules: allRules, agree } })}
    >
      <div className="grid gap-3 sm:grid-cols-2">
          <label className="field">ميعاد الدخول<Input type="time" value={times.checkInTime} onChange={(e) => setTimes((t) => ({ ...t, checkInTime: e.target.value }))} /></label>
          <label className="field">ميعاد الخروج<Input type="time" value={times.checkOutTime} onChange={(e) => setTimes((t) => ({ ...t, checkOutTime: e.target.value }))} /></label>
        </div>
        <div className="checks">
          {RULE_PRESETS.map((rule) => (
            <label key={rule}><input type="checkbox" checked={rules.includes(rule)} onChange={(e) => setRules((list) => (e.target.checked ? [...list, rule] : list.filter((r) => r !== rule)))} />{rule}</label>
          ))}
        </div>
        <label className="field">قواعد تانية (كل سطر قاعدة)<textarea className="setting-text" rows={3} value={extra} onChange={(e) => setExtra(e.target.value)} /></label>
        <div className="checks"><label><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />العميل لازم يوافق على القواعد قبل ما يحجز</label></div>
    </Shell>
  );
}

// مصاريف الوحدة: كل سطر بند وسعره
function ExpensesForm({ source, targets, picker }: FormProps) {
  const [rows, setRows] = useState(() => (source.expenses?.length ? source.expenses : [{ name: "", price: 0 }]).map((r) => ({ name: r.name, price: r.price ? String(r.price) : "" })));
  const set = (index: number, next: Partial<(typeof rows)[number]>) => setRows((list) => list.map((r, i) => (i === index ? { ...r, ...next } : r)));
  const filled = rows.filter((r) => r.name.trim() || r.price);
  const total = filled.reduce((sum, r) => sum + (Number(r.price) || 0), 0);
  return (
    <Shell
      icon="coins"
      title="مصاريف الوحدة"
      summary={filled.length ? `${filled.length} بنود • الإجمالي ${formatPrice(total)}` : "مفيش مصاريف لسه"}
      targets={targets}
      picker={picker}
      changes={() => {
        const half = filled.find((r) => !r.name.trim() || !Number(r.price));
        if (half) return half.name.trim() ? `اكتب سعر «${half.name.trim()}»` : "فيه سعر من غير اسم بند";
        return { expenses: filled.map((r) => ({ name: r.name.trim(), price: Number(r.price) })) };
      }}
    >
      <div className="fee-list">
        <div className="fee-head" aria-hidden><span>البند</span><span>السعر</span><span /></div>
        {rows.map((row, index) => (
          <div key={index} className="fee-row">
            <Input aria-label={`البند ${index + 1}`} maxLength={60} placeholder="مثلاً: كهربا، نضافة الخروج" value={row.name} onChange={(e) => set(index, { name: e.target.value })} />
            <div className="fee-price"><Input aria-label={`سعر البند ${index + 1}`} type="number" min="1" inputMode="numeric" placeholder="0" value={row.price} onChange={(e) => set(index, { price: e.target.value })} /><span>ج.م</span></div>
            <button type="button" className="fee-remove" aria-label={`شيل البند ${index + 1}`} onClick={() => setRows((list) => (list.length > 1 ? list.filter((_, i) => i !== index) : [{ name: "", price: "" }]))}>×</button>
          </div>
        ))}
        {rows.length < 20 && <button type="button" className="fee-add" onClick={() => setRows((list) => [...list, { name: "", price: "" }])}>+ ضيف بند</button>}
      </div>
    </Shell>
  );
}

// غير شامل في السعر: بنود بس، من غير أسعار
function ExcludedForm({ source, targets, picker }: FormProps) {
  const [rows, setRows] = useState(() => (source.excluded?.length ? source.excluded : [""]));
  const filled = rows.map((r) => r.trim()).filter(Boolean);
  return (
    <Shell
      icon="minus"
      title="غير شامل في السعر"
      summary={filled.length ? `${filled.length} بنود: ${filled.slice(0, 3).join("، ")}${filled.length > 3 ? "…" : ""}` : "مفيش بنود لسه"}
      targets={targets}
      picker={picker}
      changes={() => ({ excluded: [...new Set(filled)] })}
    >
      <div className="fee-list">
        {rows.map((row, index) => (
          <div key={index} className="fee-row is-text">
            <Input aria-label={`البند ${index + 1}`} maxLength={80} placeholder="مثلاً: الكهربا بالعداد، الغاز، الإنترنت" value={row}
              onChange={(e) => setRows((list) => list.map((r, i) => (i === index ? e.target.value : r)))} />
            <button type="button" className="fee-remove" aria-label={`شيل البند ${index + 1}`} onClick={() => setRows((list) => (list.length > 1 ? list.filter((_, i) => i !== index) : [""]))}>×</button>
          </div>
        ))}
        {rows.length < 20 && <button type="button" className="fee-add" onClick={() => setRows((list) => [...list, ""])}>+ ضيف بند</button>}
      </div>
    </Shell>
  );
}

const FORMS: Record<SectionKind, (props: FormProps) => ReactNode> = { rules: RulesForm, payment: PaymentForm, stay: StayForm, expenses: ExpensesForm, excluded: ExcludedForm };

const SECTIONS: Record<SectionKind, { icon: keyof typeof ICONS; title: string; about: string }> = {
  rules: { icon: "calendar", title: "قواعد الحجز", about: "أقل وأقصى مدة، والحجز قبل الوصول، وأيام وصول ليها مدة خاصة" },
  payment: { icon: "card", title: "الحجز والدفع", about: "العربون، والتأمين، وطرق الدفع، وشروط الإلغاء" },
  stay: { icon: "list", title: "سياسات الإقامة", about: "مواعيد الدخول والخروج وقواعد البيت" },
  expenses: { icon: "coins", title: "مصاريف الوحدة", about: "بنود بتتدفع زيادة على الإيجار، كل بند وسعره" },
  excluded: { icon: "minus", title: "غير شامل في السعر", about: "حاجات مش داخلة في سعر الوحدة، تتكتب بنود بس" },
};

// قاعدة واحدة: القيم بتبدأ من أول وحدة مختارة، والحفظ بيتطبق على كل المختار
function RuleCard({ kind, units, initial, index, onRemove }: { kind: SectionKind; units: Listing[]; initial: string[]; index: number; onRemove?: () => void }) {
  const [targets, setTargets] = useState(initial);
  const source = units.find((u) => u.id === targets[0]) ?? units[0];
  const Form = FORMS[kind];
  const picker = <UnitPicker units={units} selected={targets} onChange={setTargets} />;
  return (
    <div className="rule-card">
      <div className="rule-card-head">
        <strong>قاعدة {index + 1}</strong>
        {onRemove && <button type="button" className="rule-remove" aria-label={`شيل قاعدة ${index + 1}`} onClick={onRemove}>×</button>}
      </div>
      <div className="rule-card-picker">{picker}</div>
      <Form key={source.id} source={source} targets={targets} picker={null} />
    </div>
  );
}

let cardKey = 0;
// القسم: فيه قاعدة أو أكتر، وكل «+ قاعدة جديدة» بينزّل قاعدة كاملة لوحدات تانية
function SettingsSection({ kind, units, initial }: { kind: SectionKind; units: Listing[]; initial: string[] }) {
  const [cards, setCards] = useState(() => [{ key: ++cardKey, initial }]);
  const info = SECTIONS[kind];
  const add = () => {
    setCards((list) => [...list, { key: ++cardKey, initial: [] as string[] }]);
  };
  return (
    <details className="setting" name="unit-setting">
      <summary>
        <span className="setting-icon">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={ICONS[info.icon]} /></svg>
        </span>
        <span><strong>{info.title}</strong><small>{info.about}{cards.length > 1 ? ` • ${cards.length} قواعد` : ""}</small></span>
      </summary>
      <div className="setting-body">
        {cards.map((card, index) => (
          <RuleCard key={card.key} kind={kind} units={units} initial={card.initial} index={index}
            onRemove={cards.length > 1 ? () => setCards((list) => list.filter((c) => c.key !== card.key)) : undefined} />
        ))}
        <button type="button" className="rule-add" onClick={add}>+ قاعدة جديدة لوحدات تانية</button>
      </div>
    </details>
  );
}

export function UnitSettings({ units, initial }: { units: Listing[]; initial: string[] }) {
  return (
    <div className="settings-list">
      <SettingsSection kind="rules" units={units} initial={initial} />
      <SettingsSection kind="payment" units={units} initial={initial} />
      <SettingsSection kind="stay" units={units} initial={initial} />
      <SettingsSection kind="expenses" units={units} initial={initial} />
      <SettingsSection kind="excluded" units={units} initial={initial} />
    </div>
  );
}
