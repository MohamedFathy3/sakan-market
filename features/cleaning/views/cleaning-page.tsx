"use client";
import { useState } from "react";
import { QueryState } from "@/components/dashboard/query-state";
import { RoleOnly } from "@/features/auth/components/can";
import { CleaningTask } from "@/features/cleaning/components/cleaning-task";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/features/auth/context/auth-context";
import { useCleaning, useCleaningMutations } from "@/features/cleaning/hooks/use-cleaning";
import { AdminCleaning } from "@/features/cleaning/components/admin-cleaning";
import { useUsers } from "@/features/users/hooks/use-users";
import { CLEANER_ROLES, isCleaner } from "@/features/auth/domain/roles";
import { formatNumber } from "@/lib/number-format";
import type { CleaningItem } from "@/features/cleaning/types/cleaning.types";

type TaskStatus = "all" | "requested" | "waiting";
type DepartureFilter = "all" | "0" | "1" | "2" | "none";

function CleanerTasks({ items }: { items: CleaningItem[] }) {
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<TaskStatus>("all");
  const [departure, setDeparture] = useState<DepartureFilter>("all");
  const filtered = [...items]
    .filter((item) => !code.trim() || item.code.toLocaleLowerCase().includes(code.trim().toLocaleLowerCase()))
    .filter((item) => status === "all" || (status === "requested" ? !!item.requestedAt : !item.requestedAt))
    .filter((item) => departure === "all" || (departure === "none" ? !item.departure : item.departure?.inDays === Number(departure)))
    .sort((a, b) => Number(!!b.requestedAt) - Number(!!a.requestedAt) || (a.departure?.inDays ?? 9) - (b.departure?.inDays ?? 9));

  const clearFilters = () => {
    setCode("");
    setStatus("all");
    setDeparture("all");
  };

  return (
    <>
      <section className="clean-filters">
        <label className="clean-filter-field">
          <span>كود الوحدة</span>
          <Input value={code} maxLength={20} onChange={(event) => setCode(event.target.value)} placeholder="دوّر بكود الوحدة" />
        </label>
        <label className="clean-filter-field">
          <span>حالة المهمة</span>
          <select className="message-pick" value={status} onChange={(event) => setStatus(event.target.value as TaskStatus)}>
            <option value="all">كل المهام</option>
            <option value="requested">مطلوب تنظيف</option>
            <option value="waiting">في انتظار أمر التنظيف</option>
          </select>
        </label>
        <label className="clean-filter-field">
          <span>ميعاد خروج الضيف</span>
          <select className="message-pick" value={departure} onChange={(event) => setDeparture(event.target.value as DepartureFilter)}>
            <option value="all">كل المواعيد</option>
            <option value="0">النهارده</option>
            <option value="1">بكره</option>
            <option value="2">بعد بكره</option>
            <option value="none">من غير ميعاد قريب</option>
          </select>
        </label>
        <div className="clean-filter-footer">
          <span>ظاهر {formatNumber(filtered.length)} من {formatNumber(items.length)} وحدة</span>
          {(code || status !== "all" || departure !== "all") && <button type="button" onClick={clearFilters}>مسح الفلاتر</button>}
        </div>
      </section>

      {items.length === 0 ? (
        <p className="empty-state">مفيش وحدات متعيّنة ليك لسه.</p>
      ) : filtered.length === 0 ? (
        <p className="empty-state">مفيش وحدات مطابقة للفلاتر.</p>
      ) : (
        <div className="clean-tasks">
          {filtered.map((item) => <CleaningTask key={item.listingId} item={item} />)}
        </div>
      )}
    </>
  );
}

export function CleaningPage() {
  const { user } = useAuth();
  const admin = user?.role === "admin";
  const query = useCleaning();
  const { assign, done, request } = useCleaningMutations();
  const users = useUsers(admin);
  const cleaners = (users.data ?? []).filter((u) => isCleaner(u.role));
  const error = (assign.error ?? done.error ?? request.error) as Error | null;

  return (
    <RoleOnly roles={["admin", ...CLEANER_ROLES]}>
      <header className="clean-page-hero">
        <div>
          <span className="clean-page-eyebrow">لوحة متابعة التشغيل</span>
          <h1>{admin ? "إدارة التنظيف" : "مهام التنظيف"}</h1>
          <p>{admin ? "تابع الوحدات ومواعيد خروج الضيوف، وعيّن المنظف واطلب تنفيذ المهام." : "تابع الوحدات المعيّنة ليك، وسجّل إنجاز كل مهمة مع الملاحظات والصور."}</p>
        </div>
        <span className="clean-page-mark" aria-hidden>✓</span>
      </header>
      {error && <p role="alert" className="clean-page-error">{error.message}</p>}
      <QueryState query={query}>
        {(items) => !admin ? <CleanerTasks items={items} /> : <AdminCleaning items={items} cleaners={cleaners} />}
      </QueryState>
    </RoleOnly>
  );
}
