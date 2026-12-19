"use client";
import { useRef, useState } from "react";
import { PhotoPicker } from "@/components/forms/photo-picker";
import { Button } from "@/components/ui/button";
import { useCleaningMutations } from "../hooks/use-cleaning";
import { cleaningReportSchema } from "../schemas/cleaning.schema";
import { splitLines } from "@/lib/text";
import { formatDate, formatPrice } from "@/lib/utils";
import type { CleaningItem } from "../types/cleaning.types";

// تفاصيل الوحدة عند المنظف: لوائح التنظيف، الغرف، ملاحظات وصور التقرير، ورد التأمين
export function CleaningDetails({ item, cleaner }: { item: CleaningItem; cleaner: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { done, returnInsurance } = useCleaningMutations();
  const [notes, setNotes] = useState("");
  const [photos, setPhotos] = useState("");
  const [message, setMessage] = useState("");

  const finish = async () => {
    const report = cleaningReportSchema.safeParse({ notes, photos: splitLines(photos) });
    if (!report.success) return setMessage(report.error.issues[0].message);
    try {
      await done.mutateAsync({ id: item.listingId, report: report.data });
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
    <>
      <Button type="button" variant="outline" onClick={() => dialog.current?.showModal()}>تفاصيل{item.insuranceDue ? " • تأمين" : ""}</Button>
      <dialog ref={dialog} className="booking" onClick={(event) => event.target === dialog.current && dialog.current?.close()}>
        <div className="booking-body">
          <button type="button" className="booking-close" onClick={() => dialog.current?.close()} aria-label="إغلاق">×</button>
          <h2>{item.title}</h2>
          <p className="booking-city">{item.city}</p>

          <section className="clean-block">
            <h3>تفاصيل الغرف</h3>
            <dl className="details-table">
              <div><dt>الغرف</dt><dd>{item.rooms}</dd></div>
              <div><dt>الحمامات</dt><dd>{item.bathrooms}</dd></div>
              <div><dt>الجراجات</dt><dd>{item.garages}</dd></div>
              <div><dt>المساحة</dt><dd>{item.area} م²</dd></div>
            </dl>
          </section>

          <section className="clean-block">
            <h3>لوائح التنظيف</h3>
            {item.cleaningRules.length ? <ul className="stay-rules">{item.cleaningRules.map((rule) => <li key={rule}>{rule}</li>)}</ul> : <p className="text-sm text-muted">صاحب الوحدة ما كتبش لوائح لسه.</p>}
          </section>

          {item.insuranceDue && (
            <section className="clean-block is-insurance">
              <h3>تأمين الضيف</h3>
              <p>{item.insuranceDue.guest} • خرج {formatDate(item.insuranceDue.checkOut)} • <b>{formatPrice(item.insuranceDue.amount)}</b></p>
              <Button type="button" disabled={returnInsurance.isPending} onClick={giveInsuranceBack}>رد التأمين</Button>
            </section>
          )}

          {cleaner ? (
            <section className="clean-block">
              <h3>تقرير التنظيف</h3>
              <label className="field">ملاحظات على الغرف
                <textarea className="photo-notes" rows={3} maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="أي ملاحظة: كسر، نقص، تلف..." />
              </label>
              <PhotoPicker id={`clean-${item.listingId}`} value={photos} onChange={setPhotos} />
              <Button type="button" className="mt-3 w-full" disabled={done.isPending} onClick={finish}>تم التنظيف</Button>
            </section>
          ) : item.lastReport && (item.lastReport.notes || item.lastReport.photos.length > 0) && (
            <section className="clean-block">
              <h3>آخر تقرير تنظيف</h3>
              {item.lastReport.notes && <p className="whitespace-pre-line">{item.lastReport.notes}</p>}
              <div className="photo-picker">{item.lastReport.photos.map((src) => <figure key={src}><img src={src} alt="صورة من تقرير التنظيف" /></figure>)}</div>
            </section>
          )}
          {message && <p role="status" className="mt-2 text-sm font-bold">{message}</p>}
        </div>
      </dialog>
    </>
  );
}
