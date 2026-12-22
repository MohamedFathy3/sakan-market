import "server-only";
import type { User } from "@/features/auth/types/auth.types";
import type { Listing } from "../types/listing.types";
import { isSales } from "@/features/auth/domain/roles";

// مين يشوف إيه من الوحدات، حسب الـ role بس
export class ListingAccess {
  constructor(private readonly listings: () => Listing[]) {}

  visibleTo(user: User): Listing[] {
    const all = this.listings();
    if (user.role === "admin") return all;
    if (isSales(user.role)) {
      // سيلز الشركة بيسوق وحداتها، والسيلز الحر بيسوق كل المنشور
      return all.filter((l) => l.status === "approved" && !l.hidden && (!user.companyId || l.ownerId === user.companyId));
    }
    return all.filter((l) => l.ownerId === user.id);
  }
}
