"use client";
import { useEffect, useState } from "react";
import { PhotoPicker } from "@/components/forms/photo-picker";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/number-format";
import { splitLines } from "@/lib/text";
import { formatDate, formatDateTime, formatPrice } from "@/lib/utils";
import { useCleaningMutations } from "../hooks/use-cleaning";
import { cleaningReportSchema } from "../schemas/cleaning.schema";
import type { CleaningItem } from "../types/cleaning.types";

// البنود اللي اتعلّم عليها بتتحفظ على الموبايل، فلو الصفحة اتقفلت في النص ما تضيعش
const progressKey = (item: CleaningItem) => `sakan:cleaning:${item.listingId}:${item.requestedAt ?? item.lastCleanedAt ?? "first"}`;
const readProgress = (key: string) => {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(key) ?? "[]");
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
};

// مهمة تنظيف وحدة عند المنظف: يعلّم على كل بند، ويكتب ملاحظاته ويرفع صور، وبعدها «تم التنظيف»
export function CleaningTask({ item }: { item: CleaningItem }) {
  const { done, returnInsurance } = useCleaningMutations();
  const key = progressKey(item);
  const [checked, setChecked] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [photos, setPhotos] = useState("");
  const [message, setMessage] = useState("");
  const rules = item.cleaningRules;
  const count = rules.filter((rule) => checked.includes(rule)).length;
  const complete = count === rules.length;

  useEffect(() => setChecked(readProgress(key)), [key]);

  const toggle = (rule: string, on: boolean) => {
    const next = on ? [...checked, rule] : checked.filter((value) => value !== rule);
    setChecked(next);
    setMessage("");
    try { window.localStorage.setItem(key, JSON.stringify(next)); } catch { /* التخزين مقفول */ }
  };

  const finish = async () => {
    if (!complete) return setMessage("علّم على كل البنود الأول");
    const report = cleaningReportSchema.safeParse({ notes, photos: splitLines(photos), checkedRules: rules });
    if (!report.success) return setMessage(report.error.issues[0].message);
    try {
      await done.mutateAsync({ id: item.listingId, report: report.data });
      try { window.localStorage.removeItem(key); } catch { /* التخزين مقفول */ }
      setChecked([]);
      setNotes("");
      setPhotos("");
      setMessage("اتسجل التنظيف ✓");
    } catch (error) {
      setMessage((error as Error).message);
    }
  };

  const giveInsuranceBack = async () => {
    if (!item.insuranceDue || !window.confirm(`ترد تأمين ${formatPrice(item.insuranceDue.amount)} لـ ${item.insuranceDue.guest}؟`)) return;
    try {
      await returnInsurance.mutateAsync(item.listingId);
      setMessage("اتسجل رد التأمين ✓");
    } catch (error) {
      setMessage((error as Error).message);
    }
  };

  return (
    <article className={`clean-task ${item.requestedAt ? "is-requested" : ""}`}>
      <header>
        <div>
          <h2>{item.title}</h2>
          <p>{item.city} • {formatNumber(item.rooms)} غرف • {formatNumber(item.bathrooms)} حمام • {formatNumber(item.area)} م²</p>
        </div>
        {item.requestedAt
          ? <span className="status status-pending">مطلوب تنظيف من {formatDateTime(item.requestedAt)}</span>
          : item.lastCleanedAt ? <span className="status status-approved">آخر تنظيف {formatDateTime(item.lastCleanedAt)}</span> : <span className="status status-pending">لسه ما اتنضفتش</span>}
      </header>

      <div className="clean-progress" aria-hidden><span style={{ width: `${rules.length ? (count / rules.length) * 100 : 100}%` }} /></div>
      <fieldset className="clean-checklist">
        <legend>بنود التنظيف ({formatNumber(count)} من {formatNumber(rules.length)}){item.customTasks ? <small> • اختارها الأدمن للأمر ده</small> : item.defaultRules && <small> • من لوائح التنظيف العامة</small>}</legend>
        {rules.map((rule) => (
          <label key={rule} className={checked.includes(rule) ? "is-done" : ""}>
            <input type="checkbox" checked={checked.includes(rule)} disabled={done.isPending} onChange={(e) => toggle(rule, e.target.checked)} />
            <span>{rule}</span>
          </label>
        ))}
      </fieldset>

      {item.insuranceDue && (
        <div className="clean-block is-insurance">
          <h3>تأمين الضيف</h3>
          <p>{item.insuranceDue.guest} • خرج {formatDate(item.insuranceDue.checkOut)} • <b>{formatPrice(item.insuranceDue.amount)}</b></p>
          <Button type="button" variant="outline" disabled={returnInsurance.isPending} onClick={giveInsuranceBack}>رد التأمين</Button>
        </div>
      )}

      <details className="clean-extra">
        <summary>ملاحظات وصور (لو فيه كسر أو نقص)</summary>
        <label className="field">ملاحظات
          <textarea className="photo-notes" rows={3} maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="أي ملاحظة: كسر، نقص، تلف..." />
        </label>
        <PhotoPicker id={`clean-${item.listingId}`} value={photos} onChange={setPhotos} />
      </details>

      <Button type="button" className="w-full" disabled={done.isPending || !complete} onClick={finish}>
        {complete ? "تم التنظيف ✓" : `فاضل ${formatNumber(rules.length - count)} بنود`}
      </Button>
      {message && <p role="status" className="text-sm font-bold">{message}</p>}
    </article>
  );
}
