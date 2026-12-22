"use client";
import { useState } from "react";
import { DataTable } from "@/components/dashboard/data-table";
import { QueryState } from "@/components/dashboard/query-state";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { controlClass, Input } from "@/components/ui/input";
import { RoleOnly } from "@/features/auth/components/can";
import { ROLE_LABELS } from "@/features/auth/types/auth.types";
import { formatNumber } from "@/lib/number-format";
import { matchesSearch } from "@/lib/text";
import { formatDateTime } from "@/lib/utils";
import { PROMOTION_COSTS, PROMOTION_LABELS } from "../config/costs";
import { usePointsMutations, usePointsOverview } from "../hooks/use-points";
import { grantPointsSchema } from "../schemas/points.schema";
import type { PointsHolder } from "../types/points.types";

const signed = (n: number) => `${n > 0 ? "+" : "−"}${formatNumber(Math.abs(n))}`;

// إضافة أو خصم نقاط لمالك واحد، ومعاها سبب بيظهر في السجل
function GrantForm({ holders, selected, onSelect }: { holders: PointsHolder[]; selected: string; onSelect: (id: string) => void }) {
  const { grant } = usePointsMutations();
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const holder = holders.find((h) => h.id === selected);

  const submit = async (sign: 1 | -1) => {
    if (!holder) return setMessage("اختار المالك الأول");
    const parsed = grantPointsSchema.safeParse({ amount: amount === "" ? undefined : sign * Math.abs(Number(amount)), reason });
    if (!parsed.success) return setMessage(parsed.error.issues[0].message);
    try {
      const user = await grant.mutateAsync({ userId: holder.id, ...parsed.data });
      setAmount("");
      setReason("");
      setMessage(`${sign > 0 ? "اتضاف" : "اتخصم"} ${formatNumber(Math.abs(parsed.data.amount))} نقطة. رصيد ${holder.name} دلوقتي ${formatNumber(user.points ?? 0)}`);
    } catch (error) {
      setMessage((error as Error).message);
    }
  };

  return (
    <Card className="grid gap-3 p-5">
      <h2 className="font-bold">ضيف أو اخصم نقاط</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="field">المالك
          <select className={controlClass} value={selected} onChange={(e) => { onSelect(e.target.value); setMessage(""); }}>
            <option value="">اختار</option>
            {holders.map((h) => <option key={h.id} value={h.id}>{h.name} • {formatNumber(h.points)} نقطة</option>)}
          </select>
        </label>
        <label className="field">عدد النقاط<Input type="number" min="1" inputMode="numeric" value={amount} onChange={(e) => { setAmount(e.target.value); setMessage(""); }} placeholder="مثال: 100" /></label>
        <label className="field">السبب (اختياري)<Input maxLength={120} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="مثال: باقة شهر يناير" /></label>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" disabled={grant.isPending} onClick={() => submit(1)}>ضيف النقاط</Button>
        <Button type="button" variant="outline" disabled={grant.isPending} onClick={() => submit(-1)}>اخصم النقاط</Button>
        {message && <span role="status" className="text-sm font-bold">{message}</span>}
      </div>
    </Card>
  );
}

export function PointsPage() {
  const query = usePointsOverview();
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState("");

  return (
    <RoleOnly roles={["admin"]}>
      <h1 className="text-2xl font-bold">النقاط</h1>
      <p className="text-muted">
        الملاك والشركات بيصرفوا النقاط على تمييز وحداتهم: {(Object.keys(PROMOTION_COSTS) as (keyof typeof PROMOTION_COSTS)[]).map((kind) => `${PROMOTION_LABELS[kind]} بـ ${formatNumber(PROMOTION_COSTS[kind])} نقطة`).join("، ")}.
      </p>
      <QueryState query={query}>
        {({ holders, log }) => {
          const names = new Map(holders.map((h) => [h.id, h.name]));
          const rows = holders.filter((h) => matchesSearch(search, [h.name, h.phone, h.email]));
          const history = log.filter((entry) => !selected || entry.userId === selected);
          return (
            <>
              <div className="grid gap-3 sm:grid-cols-3">
                <Card className="p-4"><small className="text-muted">النقاط مع الملاك دلوقتي</small><p className="text-2xl font-bold">{formatNumber(holders.reduce((sum, h) => sum + h.points, 0))}</p></Card>
                <Card className="p-4"><small className="text-muted">اتصرف على التمييز</small><p className="text-2xl font-bold">{formatNumber(log.filter((e) => e.promo).reduce((sum, e) => sum - e.amount, 0))}</p></Card>
                <Card className="p-4"><small className="text-muted">ملاك وشركات</small><p className="text-2xl font-bold">{formatNumber(holders.length)}</p></Card>
              </div>
              <GrantForm holders={holders} selected={selected} onSelect={setSelected} />
              <Input type="search" className="max-w-80" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="دوّر بالاسم أو الموبايل" aria-label="بحث في الملاك" />
              <DataTable
                rows={rows}
                columns={[
                  { header: "الاسم", cell: (h) => <><b>{h.name}</b><br /><small className="text-muted">{ROLE_LABELS[h.role]} • {h.phone}</small></> },
                  { header: "الرصيد", cell: (h) => <b>{formatNumber(h.points)} نقطة</b> },
                  { header: "اتصرف على التمييز", cell: (h) => formatNumber(h.spent) },
                  { header: "آخر حركة", cell: (h) => (h.lastAt ? formatDateTime(h.lastAt) : "—") },
                  { header: "", cell: (h) => <Button type="button" variant="outline" onClick={() => { setSelected(h.id); window.scrollTo({ top: 0, behavior: "smooth" }); }}>ضيف / اخصم</Button> },
                ]}
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold">سجل الحركات{selected && names.get(selected) ? `: ${names.get(selected)}` : ""}</h2>
                {selected && <Button type="button" variant="outline" onClick={() => setSelected("")}>كل الملاك</Button>}
              </div>
              <DataTable
                rows={history}
                columns={[
                  { header: "الوقت", cell: (e) => formatDateTime(e.at) },
                  { header: "المالك", cell: (e) => names.get(e.userId) ?? "مستخدم ممسوح" },
                  { header: "النقاط", cell: (e) => <b className={e.amount > 0 ? "text-primary" : "text-destructive"} dir="ltr">{signed(e.amount)}</b> },
                  { header: "الرصيد بعدها", cell: (e) => formatNumber(e.balance) },
                  { header: "السبب", cell: (e) => e.reason },
                  { header: "بواسطة", cell: (e) => e.byName },
                ]}
              />
            </>
          );
        }}
      </QueryState>
    </RoleOnly>
  );
}
