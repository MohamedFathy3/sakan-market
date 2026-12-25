import "server-only";
import type { User } from "@/features/auth/types/auth.types";
import type { UserRepository } from "@/features/auth/server/user.repository";
import type { ListingAccess } from "@/features/listings/server/listing-access";
import type { Listing } from "@/features/listings/types/listing.types";
import { HttpError } from "@/lib/server/errors";
import type { VisitDto, VisitStats } from "../types/sales.types";
import { isSales } from "@/features/auth/domain/roles";

export interface VisitRecord { salesId: string; listingId?: string }

const MAX_VISITS = 10_000;

// نشاط السيلز: تتبع الزيارات من لينكه، واختيار وحداته
export class SalesService {
  constructor(
    private readonly visits: Map<string, VisitRecord>,
    private readonly users: UserRepository,
    private readonly access: ListingAccess,
    private readonly listings: () => Listing[],
  ) {}

  // صفحة عامة لينكها بيتبعت: السيلز بوحداته المختارة، والمالك أو الشركة بكل وحداتهم المنشورة
  async publicProfile(id: string, publicListings: () => Promise<Listing[]>) {
    const person = this.users.findById(id);
    if (!person) return null;
    const mine = (l: Listing) => (isSales(person.role) ? !!person.picks?.includes(l.id) : l.ownerId === person.id);
    if (!isSales(person.role) && !["owner", "company"].includes(person.role)) return null;
    const listings = (await publicListings()).filter(mine);
    return { id: person.id, name: person.name, role: person.role, avatarUrl: person.avatarUrl, owner: !isSales(person.role), listings };
  }

  stats(sales: User): VisitStats {
    const mine = [...this.visits.values()].filter((v) => v.salesId === sales.id);
    const counts = new Map<string, number>();
    mine.forEach((v) => counts.set(v.listingId ?? "", (counts.get(v.listingId ?? "") ?? 0) + 1));
    const title = (id: string) => this.listings().find((l) => l.id === id)?.title ?? "البروفايل";
    return { total: mine.length, byListing: [...counts].map(([listingId, count]) => ({ listingId, count, title: title(listingId) })) };
  }

  // المفتاح بيمنع تكرار نفس الزائر في اليوم
  track({ ref, listingId, visitor }: VisitDto) {
    const sales = this.users.findById(ref);
    if (!sales || !isSales(sales.role) || this.visits.size >= MAX_VISITS) return;
    const day = new Date().toISOString().slice(0, 10);
    this.visits.set([sales.id, listingId, visitor, day].join("|"), { salesId: sales.id, listingId });
  }

  pick(user: User, listingId: string, picked: boolean) {
    if (picked && !this.access.marketableTo(user).some((l) => l.id === listingId)) throw HttpError.forbidden("الوحدة مش متاحة ليك");
    const stored = this.users.findById(user.id)!;
    const rest = (stored.picks ?? []).filter((id) => id !== listingId);
    stored.picks = picked ? [...rest, listingId] : rest;
    return stored.picks;
  }
}
