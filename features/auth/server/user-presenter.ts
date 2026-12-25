import "server-only";
import { IDENTITY_DOCS, type StoredUser, type User } from "../types/auth.types";
import type { PartnerDiscount } from "./partner-discount";

// بيشيل الباسورد قبل ما المستخدم يطلع من السيرفر
export class UserPresenter {
  constructor(private readonly discounts: PartnerDiscount) {}

  toPublic(user: StoredUser): User {
    const { id, name, email, phone, role, companyId, picks, discount, points, avatarUrl } = user;
    return {
      id, name, email, phone, role, companyId, picks, discount, points, avatarUrl, partnerDiscount: this.discounts.of(user) || undefined,
      nationalId: user.nationalId ? `${user.nationalId.slice(0, 1)}••••••••••${user.nationalId.slice(-3)}` : undefined,
      identityStatus: user.identity?.status,
    };
  }

  // للأدمن: الرقم القومي كامل، وأنهي صور موجودة
  toAdmin(user: StoredUser): User {
    return {
      ...this.toPublic(user),
      nationalId: user.nationalId,
      identityDocs: user.identity ? IDENTITY_DOCS.filter((doc) => user.identity!.docs[doc]) : undefined,
      identityNote: user.identity?.note,
    };
  }
}
