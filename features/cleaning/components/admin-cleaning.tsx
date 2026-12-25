"use client";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { DataTable } from "@/components/dashboard/data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { User } from "@/features/auth/types/auth.types";
import { queryKeys } from "@/lib/query-keys";
import { formatNumber } from "@/lib/number-format";
import { formatDateTime } from "@/lib/utils";

const dayMonth = new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "long", timeZone: "UTC" });
import { useCleaningMutations } from "../hooks/use-cleaning";
import { cleaningService } from "../services/cleaning.service";
import type { CleaningItem } from "../types/cleaning.types";
import { CleaningDetails } from "./cleaning-details";
import { RequestTasksDialog } from "./request-tasks-dialog";

const WHEN = ["النهارده", "بكره", "بعد بكره"];
type Filter = "all" | 0 | 1 | 2;
type CleaningFilter = "all" | "requested" | "unassigned" | "uncleaned";

// صفحة الأدمن: مين خارج قريب، وتعيين منظف وطلب تنظيف لكذا وحدة مرة واحدة
export function AdminCleaning({ items, cleaners }: { items: CleaningItem[]; cleaners: User[] }) {
  const client = useQueryClient();
  const { assign, request } = useCleaningMutations();
  const [filter, setFilter] = useState<Filter>(() => (items.some((i) => i.departure) ? 0 : "all"));
  const [cleaningFilter, setCleaningFilter] = useState<CleaningFilter>("all");
  const [codeSearch, setCodeSearch] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [cleanerId, setCleanerId] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  // الوحدات اللي نافذة البنود مفتوحة ليها، وهل الأمر جماعي (مع تعيين المنظف) ولا لوحدة واحدة
  const [asking, setAsking] = useState<{ units: CleaningItem[]; bulk: boolean }>({ units: [], bulk: false });

  const count = (day: number) => items.filter((i) => i.departure?.inDays === day).length;
  const rows = [...items]
    .filter((i) => filter === "all" || i.departure?.inDays === filter)
    .filter((i) => !codeSearch.trim() || i.code.toLocaleLowerCase().includes(codeSearch.trim().toLocaleLowerCase()))
    .filter((i) => cleaningFilter === "all" ||
      (cleaningFilter === "requested" && !!i.requestedAt) ||
      (cleaningFilter === "unassigned" && !i.cleanerId) ||
      (cleaningFilter === "uncleaned" && !i.lastCleanedAt))
    .sort((a, b) => (a.departure?.inDays ?? 9) - (b.departure?.inDays ?? 9) || Number(!!b.requestedAt) - Number(!!a.requestedAt));
  const allShown = rows.length > 0 && rows.every((r) => selected.includes(r.listingId));
  const toggle = (id: string, on: boolean) => setSelected((list) => (on ? [...list, id] : list.filter((v) => v !== id)));
  const selectShown = (on: boolean) => setSelected((list) => (on ? [...new Set([...list, ...rows.map((r) => r.listingId)])] : list.filter((id) => !rows.some((r) => r.listingId === id))));

  // يعيّن المنظف لكل الوحدات المختارة، ولو فيه بنود يبعتله أمر التنظيف بيها
  const apply = async (tasks?: string[], notes?: string) => {
    if (!cleanerId) return setMessage("اختار المنظف الأول");
    setBusy(true);
    setMessage("");
    try {
      for (const id of selected) {
        await cleaningService.assign(id, cleanerId);
        if (tasks) await cleaningService.request(id, true, tasks, notes);
      }
      const name = cleaners.find((c) => c.id === cleanerId)?.name ?? "";
      setMessage(`${tasks ? "اتبعت أمر التنظيف لـ" : "اتعيّن"} ${name} على ${formatNumber(selected.length)} وحدات ✓`);
      setSelected([]);
      setAsking({ units: [], bulk: false });
    } catch (error) {
      setMessage((error as Error).message);
    } finally {
      setBusy(false);
      await client.invalidateQueries({ queryKey: queryKeys.cleaning });
    }
  };

  // أمر لوحدة واحدة من الجدول
  const requestOne = async (tasks: string[], notes: string) => {
    const unit = asking.units[0];
    setBusy(true);
    try {
      await request.mutateAsync({ id: unit.listingId, requested: true, tasks, notes });
      setMessage(`اتبعت أمر تنظيف «${unit.title}» بـ ${formatNumber(tasks.length)} بنود ✓`);
      setAsking({ units: [], bulk: false });
    } catch (error) {
      setMessage((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const tabs: { value: Filter; label: string }[] = [
    { value: 0, label: `خارجين النهارده (${formatNumber(count(0))})` },
    { value: 1, label: `بكره (${formatNumber(count(1))})` },
    { value: 2, label: `بعد بكره (${formatNumber(count(2))})` },
    { value: "all", label: `كل الوحدات (${formatNumber(items.length)})` },
  ];

  return (
    <>
      <div className="clean-tabs" role="tablist" aria-label="الوحدات حسب خروج الضيف">
        {tabs.map((tab) => (
          <button key={tab.label} type="button" role="tab" aria-selected={filter === tab.value} className={filter === tab.value ? "is-on" : ""} onClick={() => setFilter(tab.value)}>{tab.label}</button>
        ))}
      </div>

      <section className="clean-filters">
        <label className="clean-filter-field">
          <span>كود الوحدة</span>
          <Input value={codeSearch} maxLength={20} onChange={(event) => setCodeSearch(event.target.value)} placeholder="دوّر بكود الوحدة" />
        </label>
        <label className="clean-filter-field">
          <span>حالة التنظيف</span>
          <select className="message-pick" value={cleaningFilter} onChange={(event) => setCleaningFilter(event.target.value as CleaningFilter)}>
            <option value="all">كل الحالات</option>
            <option value="requested">عليها أمر تنظيف</option>
            <option value="unassigned">من غير منظف</option>
            <option value="uncleaned">ما اتنضفتش قبل كده</option>
          </select>
        </label>
        <span className="clean-filter-count">ظاهر {formatNumber(rows.length)} من {formatNumber(items.length)} وحدة</span>
      </section>

      <div className={`clean-bulk ${selected.length ? "is-active" : ""}`}>
        <label className="clean-bulk-all"><input type="checkbox" checked={allShown} onChange={(e) => selectShown(e.target.checked)} />اختار كل اللي ظاهر</label>
        <span className="clean-bulk-count">{selected.length ? `اخترت ${formatNumber(selected.length)} وحدات` : "علّم على الوحدات اللي عايز تنضفها"}</span>
        <select className="message-pick clean-bulk-select" aria-label="المنظف" value={cleanerId} onChange={(e) => { setCleanerId(e.target.value); setMessage(""); }}>
          <option value="">اختار المنظف</option>
          {cleaners.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <Button type="button" disabled={!selected.length || busy} onClick={() => (cleanerId ? setAsking({ units: items.filter((i) => selected.includes(i.listingId)), bulk: true }) : setMessage("اختار المنظف الأول"))}>عيّن واطلب تنظيف</Button>
        <Button type="button" variant="outline" disabled={!selected.length || busy} onClick={() => apply()}>عيّن بس</Button>
        {message && <span role="status" className="clean-bulk-msg">{message}</span>}
      </div>

      {rows.length === 0 ? <p className="empty-state">{codeSearch || cleaningFilter !== "all" ? "مفيش وحدات مطابقة للفلاتر." : `مفيش ضيوف خارجين ${filter === "all" ? "" : WHEN[filter]}.`}</p> : (
        <DataTable
          rows={rows}
          columns={[
            { header: "✓", cell: (i) => <input type="checkbox" className="clean-check" aria-label={`اختار كود ${i.code}`} checked={selected.includes(i.listingId)} onChange={(e) => toggle(i.listingId, e.target.checked)} /> },
            { header: "الوحدة", cell: (i) => <span className="clean-unit"><bdi>{i.code}</bdi><small>{i.title} • {i.city}</small></span> },
            {
              header: "خروج الضيف",
              cell: (i) => i.departure
                ? <span className={`status ${i.departure.inDays === 0 ? "status-rejected" : "status-pending"}`}>{WHEN[i.departure.inDays]} • {dayMonth.format(Date.parse(i.departure.date))}<br /><small>{i.departure.guest}</small></span>
                : <span className="text-muted">—</span>,
            },
            {
              header: "المنظف",
              cell: (i) => (
                <select className="message-pick" aria-label={`منظف الوحدة ${i.code}`} value={i.cleanerId ?? ""} onChange={(e) => assign.mutate({ id: i.listingId, cleanerId: e.target.value || null })}>
                  <option value="">— مفيش —</option>
                  {cleaners.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              ),
            },
            {
              header: "آخر تنظيف",
              cell: (i) => i.requestedAt
                ? <span className="status status-pending">مطلوب ⏳ {formatDateTime(i.requestedAt)}<br /><small>علّم على {formatNumber(i.checked.length)} من {formatNumber(i.cleaningRules.length)} بنود</small></span>
                : i.lastCleanedAt
                ? <span className="status status-approved">اتنضفت ✓ {formatDateTime(i.lastCleanedAt)}{i.lastCleanedBy ? ` • ${i.lastCleanedBy}` : ""}</span>
                : <span className="status status-pending">لسه ما اتنضفتش</span>,
            },
            {
              header: "الأمر",
              cell: (i) => i.requestedAt
                ? <Button variant="outline" disabled={request.isPending} onClick={() => request.mutate({ id: i.listingId, requested: false })}>إلغاء الأمر</Button>
                : <Button disabled={!i.cleanerId || request.isPending} title={i.cleanerId ? "" : "حدد المنظف الأول"} onClick={() => setAsking({ units: [i], bulk: false })}>اطلب تنظيف</Button>,
            },
            { header: "التقرير", cell: (i) => <CleaningDetails item={i} /> },
          ]}
        />
      )}

      <RequestTasksDialog
        units={asking.units}
        busy={busy}
        onClose={() => setAsking({ units: [], bulk: false })}
        onConfirm={(tasks, notes) => (asking.bulk ? apply(tasks, notes) : requestOne(tasks, notes))}
      />
    </>
  );
}
