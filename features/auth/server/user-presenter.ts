import "server-only";
import type { StoredUser, User } from "../types/auth.types";
import type { PartnerDiscount } from "./partner-discount";

// بيشيل الباسورد قبل ما المستخدم يطلع من السيرفر
export class UserPresenter {
  constructor(private readonly discounts: PartnerDiscount) {}

  toPublic(user: StoredUser): User {
    const { id, name, email, phone, role, companyId, picks, discount, points } = user;
    return { id, name, email, phone, role, companyId, picks, discount, points, partnerDiscount: this.discounts.of(user) || undefined };
  }
}
