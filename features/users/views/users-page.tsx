"use client";
import { DataTable } from "@/components/dashboard/data-table";
import { QueryState } from "@/components/dashboard/query-state";
import { GenericForm } from "@/components/forms/generic-form";
import { RoleOnly } from "@/features/auth/components/can";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/features/auth/context/auth-context";
import { USER_MANAGERS, hasRole, isCleaner, isSales } from "@/features/auth/domain/roles";
import { createUserSchema } from "@/features/auth/schemas/auth.schema";
import { userFields } from "@/features/users/config/user-form";
import { useUserMutations, useUsers } from "@/features/users/hooks/use-users";
import { ROLE_LABELS, type User } from "@/features/auth/types/auth.types";
import { CleanerUnits } from "@/features/cleaning/components/cleaner-units";
import Link from "next/link";
import { formatNumber } from "@/lib/number-format";
import { DiscountCell } from "@/components/dashboard/discount-cell";
import { IdentityReview } from "@/features/users/components/identity-review";

export function UsersPage() {
  const { user } = useAuth();
  const admin = user?.role === "admin";
  const query = useUsers(hasRole(user?.role, USER_MANAGERS));
  const { create, setDiscount } = useUserMutations();

  return (
    <RoleOnly roles={USER_MANAGERS}>
      <h1 className="text-2xl font-bold">{admin ? "المستخدمين" : "الموظفين"}</h1>
      <Card className="max-w-3xl p-6">
        <h2 className="mb-4 font-bold">{admin ? "ضيف مستخدم" : "ضيف موظف"}</h2>
        <GenericForm
          key={create.data?.id ?? "new"}
          schema={createUserSchema}
          fields={userFields(admin)}
          columns={2}
          defaultValues={{ name: "", phone: "", email: "", password: "", role: "sales" }}
          submitLabel="إضافة"
          onSubmit={create.mutateAsync}
        />
      </Card>
      <QueryState query={query}>
        {(users) => (
          <DataTable
            rows={users}
            columns={[
              { header: "الاسم", cell: (u) => u.name },
              { header: "الإيميل", cell: (u) => u.email },
              { header: "الموبايل", cell: (u) => u.phone },
              { header: "النوع", cell: (u) => ROLE_LABELS[u.role] },
              ...(admin ? [{ header: "الهوية", cell: (u: User) => <IdentityReview user={u} /> }] : []),
              ...(admin ? [{ header: "خصم الشركة", cell: (u: User) => (u.role === "company" ? <DiscountCell user={u} onSave={(discount) => setDiscount.mutate({ id: u.id, discount })} /> : isSales(u.role) && u.companyId ? "نسبة شركته" : "—") }, { header: "النقاط", cell: (u: User) => (u.role === "owner" || u.role === "company" ? <Link href="/dashboard/points" className="font-bold text-primary">{formatNumber(u.points ?? 0)} نقطة</Link> : "—") }, { header: "وحدات المنظف", cell: (u: User) => (isCleaner(u.role) ? <CleanerUnits cleaner={u} /> : "—") }] : []),
            ]}
          />
        )}
      </QueryState>
    </RoleOnly>
  );
}
