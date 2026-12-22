"use client";
import { DataTable } from "@/components/dashboard/data-table";
import { QueryState } from "@/components/dashboard/query-state";
import { RoleOnly } from "@/features/auth/components/can";
import { Button } from "@/components/ui/button";
import { CleaningDetails } from "@/features/cleaning/components/cleaning-details";
import { CleaningTask } from "@/features/cleaning/components/cleaning-task";
import { useAuth } from "@/features/auth/context/auth-context";
import { useCleaning, useCleaningMutations } from "@/features/cleaning/hooks/use-cleaning";
import { formatDateTime } from "@/lib/utils";
import { useUsers } from "@/features/users/hooks/use-users";

export function CleaningPage() {
  const { user } = useAuth();
  const admin = user?.role === "admin";
  const query = useCleaning();
  const { assign, done, request } = useCleaningMutations();
  const users = useUsers(admin);
  const cleaners = (users.data ?? []).filter((u) => u.role === "cleaner");
  const error = (assign.error ?? done.error ?? request.error) as Error | null;

  return (
    <RoleOnly roles={["admin", "cleaner"]}>
      <h1 className="text-2xl font-bold">{admin ? "التنظيف" : "وحداتي"}</h1>
      <p className="text-muted">{admin ? "اختار المنظف لكل وحدة (أو من صفحة المستخدمين)، وبعدها دوس «اطلب تنظيف» وهيوصله الأمر. تابع هنا مين نضف إيه ومتى." : "علّم على كل بند وانت بتنضف، وضيف ملاحظات أو صور لو فيه حاجة، وبعدها دوس «تم التنظيف». الوحدات المطلوبة الأول."}</p>
      {error && <p role="alert" className="text-destructive">{error.message}</p>}
      <QueryState query={query}>
        {(items) => items.length === 0 ? <p className="text-muted">مفيش وحدات متحددة ليك لسه.</p> : !admin ? (
          <div className="clean-tasks">
            {[...items].sort((a, b) => Number(!!b.requestedAt) - Number(!!a.requestedAt)).map((item) => <CleaningTask key={item.listingId} item={item} />)}
          </div>
        ) : (
          <DataTable
            rows={items}
            columns={[
              { header: "الوحدة", cell: (i) => i.title },
              { header: "المدينة", cell: (i) => i.city },
              ...(admin ? [{
                header: "المنظف",
                cell: (i: (typeof items)[number]) => (
                  <select className="message-pick" aria-label={`منظف ${i.title}`} value={i.cleanerId ?? ""} onChange={(e) => assign.mutate({ id: i.listingId, cleanerId: e.target.value || null })}>
                    <option value="">— مفيش —</option>
                    {cleaners.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                ),
              }] : []),
              {
                header: "آخر تنظيف",
                cell: (i) => i.requestedAt
                  ? <span className="status status-pending">مطلوب تنظيف ⏳ {formatDateTime(i.requestedAt)}</span>
                  : i.lastCleanedAt
                  ? <span className="status status-approved">اتنضفت ✓ {formatDateTime(i.lastCleanedAt)}{admin && i.lastCleanedBy ? ` • ${i.lastCleanedBy}` : ""}</span>
                  : <span className="status status-pending">لسه ما اتنضفتش</span>,
              },
              ...(admin ? [{
                header: "الأمر",
                cell: (i: (typeof items)[number]) => i.requestedAt
                  ? <Button variant="outline" disabled={request.isPending} onClick={() => request.mutate({ id: i.listingId, requested: false })}>إلغاء الأمر</Button>
                  : <Button disabled={!i.cleanerId || request.isPending} title={i.cleanerId ? "" : "حدد المنظف الأول"} onClick={() => request.mutate({ id: i.listingId, requested: true })}>اطلب تنظيف</Button>,
              }] : []),
              { header: "التفاصيل", cell: (i: (typeof items)[number]) => <CleaningDetails item={i} /> },
            ]}
          />
        )}
      </QueryState>
    </RoleOnly>
  );
}
