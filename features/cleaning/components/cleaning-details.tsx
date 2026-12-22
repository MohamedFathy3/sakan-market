"use client";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/number-format";
import { formatDate, formatDateTime, formatPrice } from "@/lib/utils";
import { useCleaningMutations } from "../hooks/use-cleaning";
import type { CleaningItem, CleaningReport } from "../types/cleaning.types";

// قايمة بنود بعلامة ✓ للي اتعمل و○ للي لسه
function TaskList({ tasks, checked }: { tasks: string[]; checked: string[] }) {
  return (
    <ul className="report-tasks">
      {tasks.map((task) => {
        const done = checked.includes(task);
        return <li key={task} className={done ? "is-done" : ""}><span aria-hidden>{done ? "✓" : "○"}</span>{task}<span className="sr-only">{done ? " (اتعمل)" : " (لسه)"}</span></li>;
      })}
    </ul>
  );
}

function Photos({ photos, onOpen }: { photos: string[]; onOpen: (src: string) => void }) {
  if (!photos.length) return null;
  return (
    <div className="report-photos">
      {photos.map((src, index) => (
        <button key={src} type="button" onClick={() => onOpen(src)} aria-label={`كبّر الصورة ${index + 1}`}>
          <img src={src} alt={`صورة ${index + 1} من تقرير التنظيف`} loading="lazy" />
        </button>
      ))}
    </div>
  );
}

function ReportCard({ report, onOpen }: { report: CleaningReport; onOpen: (src: string) => void }) {
  const done = report.tasks.filter((t) => report.checkedRules.includes(t)).length;
  const all = done === report.tasks.length;
  return (
    <article className="report-card">
      <header>
        <strong>{formatDateTime(report.at)}</strong>
        <span className={`status ${all ? "status-approved" : "status-rejected"}`}>{all ? "كل البنود اتعملت" : "ناقص بنود"} {formatNumber(done)}/{formatNumber(report.tasks.length)}</span>
      </header>
      <p className="report-meta">المنظف: {report.cleanerName || "—"}{report.requestedAt ? ` • الأمر اتبعت ${formatDateTime(report.requestedAt)}` : ""}</p>
      <TaskList tasks={report.tasks} checked={report.checkedRules} />
      {report.requestNotes && <p className="report-notes">ملاحظة الطلب: {report.requestNotes}</p>}
      {report.notes ? <p className="report-notes">{report.notes}</p> : <p className="report-meta">مفيش ملاحظات</p>}
      {report.photos.length ? <Photos photos={report.photos} onOpen={onOpen} /> : <p className="report-meta">مفيش صور</p>}
    </article>
  );
}

// تقرير الوحدة عند الأدمن: الأمر الحالي والمنظف علّم على إيه، وسجل التنضيفات بالملاحظات والصور، ورد التأمين
export function CleaningDetails({ item }: { item: CleaningItem }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { returnInsurance } = useCleaningMutations();
  const [message, setMessage] = useState("");
  const [zoom, setZoom] = useState("");
  const extras = (item.reports[0]?.photos.length ?? 0) + (item.reports[0]?.notes ? 1 : 0);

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
      <Button type="button" variant="outline" onClick={() => dialog.current?.showModal()}>
        التقرير{extras ? " 📷" : ""}{item.insuranceDue ? " • تأمين" : ""}
      </Button>
      <dialog ref={dialog} className="booking report-dialog" onClose={() => setZoom("")} onClick={(event) => event.target === dialog.current && dialog.current?.close()}>
        <div className="booking-body">
          <button type="button" className="booking-close" onClick={() => dialog.current?.close()} aria-label="إغلاق">×</button>
          <h2>{item.title}</h2>
          <p className="booking-city">{item.city} • {formatNumber(item.rooms)} غرف • {formatNumber(item.bathrooms)} حمام • {formatNumber(item.area)} م²</p>

          {item.requestedAt && (
            <section className="clean-block">
              <h3>الأمر الحالي: {item.cleanerName ?? "—"}</h3>
              <p className="report-meta">اتبعت {formatDateTime(item.requestedAt)} • علّم على {formatNumber(item.checked.length)} من {formatNumber(item.cleaningRules.length)} بنود</p>
              {item.requestNotes && <p className="report-notes">ملاحظة الطلب: {item.requestNotes}</p>}
              <div className="clean-progress" aria-hidden><span style={{ width: `${item.cleaningRules.length ? (item.checked.length / item.cleaningRules.length) * 100 : 0}%` }} /></div>
              <TaskList tasks={item.cleaningRules} checked={item.checked} />
            </section>
          )}

          {item.insuranceDue && (
            <section className="clean-block is-insurance">
              <h3>تأمين الضيف</h3>
              <p>{item.insuranceDue.guest} • خرج {formatDate(item.insuranceDue.checkOut)} • <b>{formatPrice(item.insuranceDue.amount)}</b></p>
              <Button type="button" disabled={returnInsurance.isPending} onClick={giveInsuranceBack}>رد التأمين</Button>
            </section>
          )}

          <section className="clean-block">
            <h3>سجل التنظيف</h3>
            {item.reports.length === 0 ? <p className="report-meta">الوحدة دي لسه ما اتنضفتش.</p> : item.reports.map((report) => <ReportCard key={report.id} report={report} onOpen={setZoom} />)}
          </section>
          {message && <p role="status" className="mt-2 text-sm font-bold">{message}</p>}
        </div>
        {zoom && (
          <div className="report-zoom" onClick={() => setZoom("")}>
            <img src={zoom} alt="صورة من تقرير التنظيف" />
            <button type="button" className="booking-close" aria-label="قفل الصورة" onClick={() => setZoom("")}>×</button>
          </div>
        )}
      </dialog>
    </>
  );
}
