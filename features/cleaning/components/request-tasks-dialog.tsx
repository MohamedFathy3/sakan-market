"use client";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUnitOptions } from "@/features/unit-options/hooks";
import { formatNumber } from "@/lib/number-format";
import type { CleaningItem } from "../types/cleaning.types";

// نافذة أمر التنظيف: الأدمن بيختار البنود اللي المنظف هيعلّم عليها في المرة دي
export function RequestTasksDialog({ units, busy, onClose, onConfirm }: {
  units: CleaningItem[]; // فاضية = النافذة مقفولة
  busy?: boolean;
  onClose: () => void;
  onConfirm: (tasks: string[], notes: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { query } = useUnitOptions();
  const library = (query.data ?? []).filter((o) => o.type === "cleaningRule" && o.active).map((o) => o.name.trim());
  // البنود المتاحة: لوائح التنظيف + بنود الوحدات المختارة (لو ليها بنود خاصة)
  const own = units.flatMap((u) => (u.defaultRules ? [] : u.cleaningRules));
  const [extra, setExtra] = useState<string[]>([]);
  const all = [...new Set([...library, ...own, ...extra])].filter(Boolean);
  const [chosen, setChosen] = useState<string[]>([]);
  const [custom, setCustom] = useState("");
  const [notes, setNotes] = useState("");
  const open = units.length > 0;
  const key = units.map((u) => u.listingId).join();

  // كل ما تتفتح لوحدات جديدة: نختار بنود الوحدة الواحدة، أو كل اللوائح لو أكتر من وحدة
  useEffect(() => {
    if (!open) return dialog.current?.close();
    setExtra([]);
    setCustom("");
    setNotes("");
    setChosen(units.length === 1 ? units[0].cleaningRules : [...new Set([...library, ...own])]);
    if (!dialog.current?.open) dialog.current?.showModal();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, library.length]);

  const toggle = (task: string, on: boolean) => setChosen((list) => (on ? [...list, task] : list.filter((t) => t !== task)));
  const addCustom = () => {
    const task = custom.trim();
    if (!task) return;
    setExtra((list) => [...list, task]);
    setChosen((list) => [...new Set([...list, task])]);
    setCustom("");
  };
  const ordered = all.filter((t) => chosen.includes(t));

  return (
    <dialog ref={dialog} className="booking tasks-dialog" onClose={onClose} onClick={(event) => event.target === dialog.current && dialog.current?.close()}>
      <div className="booking-body">
        <button type="button" className="booking-close" onClick={() => dialog.current?.close()} aria-label="إغلاق">×</button>
        <h2>أمر تنظيف</h2>
        <p className="text-muted">{units.length === 1 ? units[0].title : `${formatNumber(units.length)} وحدات`} • اختار البنود اللي المنظف هيعلّم عليها</p>
        <div className="tasks-tools">
          <button type="button" onClick={() => setChosen(all)}>اختار الكل</button>
          <button type="button" onClick={() => setChosen([])}>شيل الكل</button>
          <span>{formatNumber(ordered.length)} من {formatNumber(all.length)}</span>
        </div>
        <div className="clean-checklist tasks-list">
          {all.length === 0 && <p className="text-muted">مفيش لوائح تنظيف. ضيفها من «اختيارات الوحدات» أو اكتب بند تحت.</p>}
          {all.map((task) => (
            <label key={task} className={chosen.includes(task) ? "is-done" : ""}>
              <input type="checkbox" checked={chosen.includes(task)} onChange={(e) => toggle(task, e.target.checked)} />
              <span>{task}</span>
            </label>
          ))}
        </div>
        <div className="tasks-custom">
          <Input value={custom} maxLength={200} placeholder="بند زيادة للمرة دي بس (مثلاً: تلميع الشبابيك)" onChange={(e) => setCustom(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addCustom(); } }} />
          <Button type="button" variant="outline" onClick={addCustom}>ضيف</Button>
        </div>
        <label className="field">ملاحظات للمنظف <span className="text-muted">(اختياري)</span>
          <textarea className="photo-notes" rows={3} maxLength={500} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="اكتب أي تفاصيل مهمة للمنظف..." />
        </label>
        <Button type="button" className="w-full" disabled={!ordered.length || busy} onClick={() => onConfirm(ordered, notes)}>
          ابعت أمر التنظيف ({formatNumber(ordered.length)} بنود)
        </Button>
      </div>
    </dialog>
  );
}
