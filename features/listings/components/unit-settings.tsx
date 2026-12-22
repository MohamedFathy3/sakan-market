"use client";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { controlClass, Input } from "@/components/ui/input";
import { useListingMutations } from "../hooks/use-listings";
import { WEEK_DAYS } from "../domain/booking-policy";
import { formatPrice } from "@/lib/utils";
import { CANCEL_PRESETS, HOLD_HOURS, PAY_METHODS, settingsSchema } from "../schemas/listing.schema";
import { splitLines } from "@/lib/text";
import type { Listing, ListingSettings, PaymentTerms, Pricing } from "../types/listing.types";

const RULE_PRESETS = ["ممنوع التدخين", "ممنوع الحفلات", "ممنوع الحيوانات الأليفة", "للعائلات فقط", "ممنوع الزيارات", "البطاقة مطلوبة عند الوصول"];
const num = (value: string) => (value === "" ? undefined : Number(value));

const ICONS = {
  calendar: "M7 3v3m10-3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z",
  card: "M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Zm-1 4h18M7 14h4",
  list: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01",
};

// قسم بيفتح ويتحفظ لوحده
function Section({ icon, title, summary, children, listing, targets, changes, onReset }: {
  icon: keyof typeof ICONS;
  title: string;
  summary: string;
  children: ReactNode;
  listing: Listing;
  targets: string[]; // الوحدات اللي الحفظ هيتطبق عليها
  changes: () => ListingSettings;
  onReset?: () => void;
}) {
  const { settings } = useListingMutations();
  const [message, setMessage] = useState("");

  const save = async () => {
    const checked = settingsSchema.safeParse(changes());
    if (!checked.success) return setMessage(checked.error.issues[0].message);
    try {
      for (const id of targets) await settings.mutateAsync({ id, ...checked.data });
      setMessage(targets.length > 1 ? `اتحفظ على ${targets.length} وحدات ✓` : "اتحفظ ✓");
    } catch (error) {
      setMessage((error as Error).message);
    }
  };

  return (
    <details className="setting" name="unit-setting" onChange={() => setMessage("")}>
      <summary>
        <span className="setting-icon">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={ICONS[icon]} /></svg>
        </span>
        <span><strong>{title}</strong><small>{summary}</small></span>
      </summary>
      <div className="setting-body">
        {children}
        <div className="setting-save">
          <Button type="button" onClick={save} disabled={settings.isPending}>{targets.length > 1 ? `حفظ على ${targets.length} وحدات` : "حفظ"}</Button>
          {onReset && <Button type="button" variant="outline" onClick={() => { setMessage(""); onReset(); }}>رجّع الأصلي</Button>}
          <span role="status">{message}</span>
        </div>
      </div>
    </details>
  );
}

// targets: لو الحفظ هيتطبق على أكتر من وحدة (القيم بتبدأ من listing)
export function UnitSettings({ listing, targets = [listing.id] }: { listing: Listing; targets?: string[] }) {
  const pricing: Pricing = listing.pricing ?? { months: {}, occasions: [] };

  const [minNights, setMinNights] = useState(String(listing.minNights ?? 1));
  const [byDay, setByDay] = useState<string[]>(WEEK_DAYS.map((_, day) => String(listing.rules?.minByDay?.[day] ?? "")));
  const [maxNights, setMaxNights] = useState(String(listing.rules?.maxNights ?? ""));
  const [notice, setNotice] = useState(String(listing.rules?.noticeDays ?? ""));

  const [terms, setTerms] = useState<PaymentTerms>(
    listing.terms ?? { depositType: "percent", deposit: 0, holdHours: 24, balanceDays: 0, insuranceType: "none", insurance: 0, methods: [], instapay: "", wallet: "", bank: "", cancellation: "" },
  );
  const setTerm = (next: Partial<PaymentTerms>) => setTerms((current) => ({ ...current, ...next }));

  const [times, setTimes] = useState({ checkInTime: listing.stay?.checkInTime ?? "", checkOutTime: listing.stay?.checkOutTime ?? "" });
  const [rules, setRules] = useState(listing.stay?.rules ?? []);
  const [extra, setExtra] = useState(rules.filter((rule) => !RULE_PRESETS.includes(rule)).join("\n"));
  const [agree, setAgree] = useState(listing.stay?.agree ?? false);
  const allRules = [...rules.filter((rule) => RULE_PRESETS.includes(rule)), ...splitLines(extra)];

  const custom = byDay.filter(Boolean).length;

  return (
    <div className="settings-list">
      <Section
        icon="calendar"
        title="قواعد الحجز"
        summary={`${Number(minNights) > 1 ? `أقل مدة ${minNights} ليالي` : "من غير حد أدنى"}${custom ? ` • ${custom} أيام ليها حد خاص` : ""}${maxNights ? ` • أقصى ${maxNights} ليلة` : ""}`}
        listing={listing}
        targets={targets}
        changes={() => ({
          minNights: Number(minNights) || 1,
          rules: { minByDay: byDay.map((v) => num(v) ?? null), maxNights: num(maxNights), noticeDays: num(notice) },
        })}
      >
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="field">أقل عدد ليالي<Input type="number" min="1" max="60" value={minNights} onChange={(e) => setMinNights(e.target.value)} /></label>
          <label className="field">أقصى عدد ليالي<Input type="number" min="1" max="365" placeholder="مفتوح" value={maxNights} onChange={(e) => setMaxNights(e.target.value)} /></label>
          <label className="field">الحجز قبل الوصول بكام يوم<Input type="number" min="0" max="60" placeholder="0" value={notice} onChange={(e) => setNotice(e.target.value)} /></label>
        </div>
        <p className="setting-hint">أقل مدة حسب يوم الوصول (سيبها فاضية لو زي العادي):</p>
        <div className="day-grid">
          {WEEK_DAYS.map((day, index) => (
            <label key={day} className="field">{day}<Input type="number" min="1" max="60" placeholder={minNights} value={byDay[index]} onChange={(e) => setByDay((list) => list.map((v, i) => (i === index ? e.target.value : v)))} /></label>
          ))}
        </div>
      </Section>

      <Section
        icon="card"
        title="الحجز والدفع"
        summary={[
          terms.deposit ? `عربون ${terms.depositType === "percent" ? `${terms.deposit}٪` : formatPrice(terms.deposit)}` : "من غير عربون",
          terms.insuranceType === "night" ? "تأمين بسعر ليلة" : terms.insuranceType === "amount" ? `تأمين ${formatPrice(terms.insurance)}` : "من غير تأمين",
          terms.methods.length ? `${terms.methods.length} طرق دفع` : "",
        ].filter(Boolean).join(" • ")}
        listing={listing}
        targets={targets}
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
      </Section>

      <Section
        icon="list"
        title="سياسات الإقامة"
        summary={allRules.length ? `${allRules.length} قواعد${times.checkInTime ? ` • الدخول ${times.checkInTime}` : ""}` : "مفيش قواعد لسه"}
        listing={listing}
        targets={targets}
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
      </Section>
    </div>
  );
}
