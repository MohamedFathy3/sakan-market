"use client";
import { useQuery } from "@tanstack/react-query";
import { DataTable } from "@/components/dashboard/data-table";
import { QueryState } from "@/components/dashboard/query-state";
import { Can } from "@/components/guards/can";
import { useAuth } from "@/contexts/auth-context";
import { queryKeys } from "@/lib/query-keys";
import { userService } from "@/services/user.service";
import { ROLE_LABELS } from "@/types/auth";

export default function UsersPage() {
  const { can } = useAuth();
  const query = useQuery({ queryKey: queryKeys.users, queryFn: userService.getAll, enabled: can("users.view") });
  return (
    <Can permission="users.view" fallback={<p>الصفحة دي مش متاحة لحسابك.</p>}>
      <h1 className="text-2xl font-bold">المستخدمين</h1>
      <QueryState query={query}>
        {(users) => (
          <DataTable
            rows={users}
            columns={[
              { header: "الاسم", cell: (u) => u.name },
              { header: "الإيميل", cell: (u) => u.email },
              { header: "الموبايل", cell: (u) => u.phone },
              { header: "النوع", cell: (u) => ROLE_LABELS[u.role] },
            ]}
          />
        )}
      </QueryState>
    </Can>
  );
}
