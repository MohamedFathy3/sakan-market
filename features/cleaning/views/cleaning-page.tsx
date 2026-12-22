"use client";
import { QueryState } from "@/components/dashboard/query-state";
import { RoleOnly } from "@/features/auth/components/can";
import { CleaningTask } from "@/features/cleaning/components/cleaning-task";
import { useAuth } from "@/features/auth/context/auth-context";
import { useCleaning, useCleaningMutations } from "@/features/cleaning/hooks/use-cleaning";
import { AdminCleaning } from "@/features/cleaning/components/admin-cleaning";
import { useUsers } from "@/features/users/hooks/use-users";
import { CLEANER_ROLES, isCleaner } from "@/features/auth/domain/roles";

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
      <h1 className="text-2xl font-bold">{admin ? "التنظيف" : "وحداتي"}</h1>
      <p className="text-muted">{admin ? "شوف مين خارج النهارده وبكره، علّم على الوحدات واختار المنظف ودوس «عيّن واطلب تنظيف» مرة واحدة. بنود التنظيف بتيجي من «لوائح التنظيف» في اختيارات الوحدات." : "علّم على كل بند وانت بتنضف، وضيف ملاحظات أو صور لو فيه حاجة، وبعدها دوس «تم التنظيف». الوحدات المطلوبة الأول."}</p>
      {error && <p role="alert" className="text-destructive">{error.message}</p>}
      <QueryState query={query}>
        {(items) => items.length === 0 ? <p className="text-muted">مفيش وحدات متحددة ليك لسه.</p> : !admin ? (
          <div className="clean-tasks">
            {[...items].sort((a, b) => Number(!!b.requestedAt) - Number(!!a.requestedAt)).map((item) => <CleaningTask key={item.listingId} item={item} />)}
          </div>
        ) : <AdminCleaning items={items} cleaners={cleaners} />}
      </QueryState>
    </RoleOnly>
  );
}
