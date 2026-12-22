"use client";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useCleaningMutations } from "../hooks/use-cleaning";
import { formatDate, formatPrice } from "@/lib/utils";
import type { CleaningItem } from "../types/cleaning.types";

// تفاصيل الوحدة عند المنظف: لوائح التنظيف، الغرف، ملاحظات وصور التقرير، ورد التأمين
// عرض الأدمن: تفاصيل الوحدة، البنود، آخر تقرير، ورد التأمين. المنظف بيستخدم CleaningTask
export function CleaningDetails({ item }: { item: CleaningItem }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { returnInsurance } = useCleaningMutations();
  const [message, setMessage] = useState("");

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
            <h3>بنود التنظيف{item.defaultRules && <small className="text-muted"> (لوائح التنظيف العامة)</small>}</h3>
            <ul className="stay-rules">{item.cleaningRules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
          </section>

          {item.insuranceDue && (
            <section className="clean-block is-insurance">
              <h3>تأمين الضيف</h3>
              <p>{item.insuranceDue.guest} • خرج {formatDate(item.insuranceDue.checkOut)} • <b>{formatPrice(item.insuranceDue.amount)}</b></p>
              <Button type="button" disabled={returnInsurance.isPending} onClick={giveInsuranceBack}>رد التأمين</Button>
            </section>
          )}

          {item.lastReport && (item.lastReport.notes || item.lastReport.photos.length > 0 || item.lastReport.checkedRules.length > 0) && (
            <section className="clean-block">
              <h3>آخر تقرير تنظيف</h3>
              {item.lastReport.checkedRules.length > 0 && (
                <ul className="stay-rules">{item.lastReport.checkedRules.map((rule, index) => <li key={`${rule}-${index}`}>{rule}</li>)}</ul>
              )}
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
