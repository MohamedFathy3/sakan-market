"use client";

import { useRef, useState } from "react";
import { QueryState } from "@/components/dashboard/query-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RoleOnly } from "@/features/auth/components/can";
import { CLEANER_ROLES } from "@/features/auth/domain/roles";
import { useCleanerHistory } from "@/features/cleaning/hooks/use-cleaning";
import type { CleanerHistoryEntry } from "@/features/cleaning/types/cleaning.types";
import { formatNumber } from "@/lib/number-format";
import { formatDateTime } from "@/lib/utils";

export function CleaningHistoryPage() {
  const query = useCleanerHistory();
  const dialog = useRef<HTMLDialogElement>(null);
  const [code, setCode] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [selected, setSelected] = useState<CleanerHistoryEntry | null>(null);

  const clearFilters = () => {
    setCode("");
    setFrom("");
    setTo("");
  };
  const openEntry = (entry: CleanerHistoryEntry) => {
    setSelected(entry);
    dialog.current?.showModal();
  };
  const closeEntry = () => {
    dialog.current?.close();
    setSelected(null);
  };

  return (
    <RoleOnly roles={CLEANER_ROLES}>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="mb-2 inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">متابعة الشغل</span>
          <h1 className="text-2xl font-extrabold">سجل التنظيف</h1>
          <p className="mt-1 text-sm text-muted">راجع المهام اللي خلصتها وتفاصيل كل وحدة.</p>
        </div>
      </div>

      <QueryState query={query}>
        {(entries) => {
          const filtered = entries.filter((entry) => {
            const matchesCode = !code.trim() || entry.code.toLocaleLowerCase().includes(code.trim().toLocaleLowerCase());
            const date = entry.at.slice(0, 10);
            return matchesCode && (!from || date >= from) && (!to || date <= to);
          }).sort((a, b) => b.at.localeCompare(a.at));

          return (
            <>
              <section className="mb-5 rounded-2xl border border-border bg-card p-4 shadow-sm">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-bold">فلترة السجل</h2>
                    <p className="text-sm text-muted">ابحث بكود الوحدة أو حدّد فترة التنفيذ.</p>
                  </div>
                  <span className="rounded-full bg-muted px-3 py-1 text-sm font-bold">
                    {formatNumber(filtered.length)} من {formatNumber(entries.length)} سجل
                  </span>
                </div>
                <div className="grid gap-3 md:grid-cols-3">
                  <label className="grid gap-1 text-sm font-semibold">
                    كود الوحدة
                    <Input value={code} onChange={(event) => setCode(event.target.value)} placeholder="مثال: SK-1024" />
                  </label>
                  <label className="grid gap-1 text-sm font-semibold">
                    من تاريخ
                    <Input type="date" value={from} max={to || undefined} onChange={(event) => setFrom(event.target.value)} />
                  </label>
                  <label className="grid gap-1 text-sm font-semibold">
                    إلى تاريخ
                    <Input type="date" value={to} min={from || undefined} onChange={(event) => setTo(event.target.value)} />
                  </label>
                </div>
                {(code || from || to) && (
                  <Button type="button" variant="outline" className="mt-3" onClick={clearFilters}>مسح الفلاتر</Button>
                )}
              </section>

              {entries.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border bg-card px-5 py-12 text-center">
                  <p className="text-lg font-bold">لسه مفيش مهام تنظيف مكتملة</p>
                  <p className="mt-1 text-sm text-muted">هتظهر تقاريرك هنا بعد ما تسجّل إتمام مهمة تنظيف.</p>
                </div>
              ) : filtered.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border bg-card px-5 py-10 text-center">
                  <p className="font-bold">مفيش سجلات مطابقة للفلاتر</p>
                  <Button type="button" variant="outline" className="mt-3" onClick={clearFilters}>امسح الفلاتر</Button>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {filtered.map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => openEntry(entry)}
                      className="group rounded-2xl border border-border bg-card p-5 text-start shadow-sm transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                    >
                      <span className="mb-4 flex items-start justify-between gap-3">
                        <span className="min-w-0">
                          <span className="block text-xs font-semibold text-muted">كود الوحدة</span>
                          <bdi className="mt-1 block truncate text-lg font-extrabold text-foreground">{entry.code}</bdi>
                          {entry.city && <span className="mt-1 block truncate text-sm text-muted">{entry.city}</span>}
                        </span>
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-lg text-emerald-700" aria-hidden>✓</span>
                      </span>
                      <span className="flex items-center justify-between gap-3 border-t border-border pt-3 text-sm">
                        <time className="text-muted" dateTime={entry.at}>{formatDateTime(entry.at)}</time>
                        <span className="shrink-0 rounded-full bg-emerald-50 px-3 py-1 font-bold text-emerald-700">
                          {formatNumber(entry.checkedRules.length)} / {formatNumber(entry.tasks.length)} بنود
                        </span>
                      </span>
                      <span className="mt-3 block text-sm font-bold text-primary group-hover:underline">عرض التفاصيل ←</span>
                    </button>
                  ))}
                </div>
              )}
            </>
          );
        }}
      </QueryState>

      <dialog
        ref={dialog}
        className="booking report-dialog"
        aria-label="تفاصيل سجل التنظيف"
        onClose={() => setSelected(null)}
        onClick={(event) => event.target === dialog.current && closeEntry()}
      >
        {selected && (
          <div className="booking-body max-h-[85vh] overflow-y-auto">
            <button type="button" className="booking-close" onClick={closeEntry} aria-label="إغلاق">×</button>
            <div className="mb-4 border-b border-border pb-4">
              <span className="text-xs font-semibold text-muted">تفاصيل المهمة</span>
              <h2 className="mt-1 text-xl font-extrabold">كود الوحدة: <bdi>{selected.code}</bdi></h2>
              {selected.city && <p className="mt-1 text-sm text-muted">{selected.city}</p>}
              <p className="mt-2 text-sm font-semibold">تم التنظيف: {formatDateTime(selected.at)}</p>
              {selected.requestedAt && <p className="mt-1 text-sm text-muted">وقت الطلب: {formatDateTime(selected.requestedAt)}</p>}
            </div>

            <section className="clean-block">
              <h3>بنود التنظيف ({formatNumber(selected.checkedRules.length)} من {formatNumber(selected.tasks.length)})</h3>
              <ul className="report-tasks">
                {selected.tasks.map((task) => {
                  const done = selected.checkedRules.includes(task);
                  return <li key={task} className={done ? "is-done" : ""}><span aria-hidden>{done ? "✓" : "○"}</span>{task}</li>;
                })}
              </ul>
            </section>

            {(selected.requestNotes || selected.notes) && (
              <section className="clean-block">
                <h3>الملاحظات</h3>
                {selected.requestNotes && <p className="report-notes">ملاحظة الطلب: {selected.requestNotes}</p>}
                {selected.notes && <p className="report-notes">ملاحظاتك: {selected.notes}</p>}
              </section>
            )}

            <section className="clean-block">
              <h3>الصور</h3>
              {selected.photos.length ? (
                <div className="report-photos">
                  {selected.photos.map((photo, index) => (
                    <a key={`${photo}-${index}`} className="block h-24 overflow-hidden rounded-xl" href={photo} target="_blank" rel="noreferrer" aria-label={`فتح الصورة ${index + 1}`}>
                      <img className="h-full w-full object-cover" src={photo} alt={`صورة من تنظيف الوحدة ${selected.code}`} loading="lazy" />
                    </a>
                  ))}
                </div>
              ) : <p className="report-meta">مفيش صور مرفقة.</p>}
            </section>
          </div>
        )}
      </dialog>
    </RoleOnly>
  );
}
