import "server-only";
import type { User } from "../types/auth.types";
import type { UserRepository } from "./user.repository";
import { isSales } from "@/features/auth/domain/roles";

// خصم الشركات: الشركة بنسبتها، وموظفوها (السيلز التابع ليها) بنفس النسبة
export class PartnerDiscount {
  constructor(private readonly users: UserRepository) {}

  of({ role, discount, companyId }: Pick<User, "role" | "discount" | "companyId">) {
    if (role === "company") return discount ?? 0;
    if (isSales(role) && companyId) {
      const company = this.users.findById(companyId);
      return company?.role === "company" ? (company.discount ?? 0) : 0;
    }
    return 0;
  }
}
