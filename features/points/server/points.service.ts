import "server-only";
import { randomUUID } from "node:crypto";
import type { UserRepository } from "@/features/auth/server/user.repository";
import type { UserPresenter } from "@/features/auth/server/user-presenter";
import type { StoredUser, User } from "@/features/auth/types/auth.types";
import type { Listing } from "@/features/listings/types/listing.types";
import { HttpError } from "@/lib/server/errors";
import { PROMOTION_COSTS, PROMOTION_LABELS, type PromotionKind } from "../config/costs";
import type { PointsEntry, PointsOverview } from "../types/points.types";

const HOLDERS = ["owner", "company"] as const;
const MAX_LOG = 5_000;

// نقاط المالك: الأدمن بيديها، والمالك بيصرفها على تمييز وحداته. كل حركة بتتسجل
export class PointsService {
  constructor(
    private readonly users: UserRepository,
    private readonly listings: () => Listing[],
    private readonly presenter: UserPresenter,
    private readonly log: () => PointsEntry[],
  ) {}

  overview(): PointsOverview {
    const log = this.log();
    const holders = this.users.findAll()
      .filter((user) => (HOLDERS as readonly string[]).includes(user.role))
      .map((user) => {
        const mine = log.filter((entry) => entry.userId === user.id);
        return {
          id: user.id, name: user.name, role: user.role, phone: user.phone, email: user.email,
          points: user.points ?? 0,
          spent: -mine.filter((entry) => entry.promo).reduce((sum, entry) => sum + entry.amount, 0),
          lastAt: mine.at(-1)?.at,
        };
      });
    return { holders, log: [...log].reverse().slice(0, 300) };
  }

  grant(admin: User, userId: string, amount: number, reason?: string) {
    const holder = this.users.findById(userId);
    if (!holder || !(HOLDERS as readonly string[]).includes(holder.role)) throw HttpError.notFound("المالك مش موجود");
    const next = (holder.points ?? 0) + amount;
    if (next < 0) throw HttpError.invalid(`رصيده ${holder.points ?? 0} نقطة، مينفعش تخصم أكتر منه`);
    this.record(holder, amount, reason || (amount > 0 ? "إضافة من الأدمن" : "خصم من الأدمن"), admin.name);
    return this.presenter.toPublic(holder);
  }

  promote(user: User, listingId: string, kind: PromotionKind) {
    const listing = this.listings().find((l) => l.id === listingId);
    if (!listing) throw HttpError.notFound("الوحدة مش موجودة");
    if (listing.ownerId !== user.id) throw HttpError.forbidden("الوحدة دي مش بتاعتك");
    if (listing.status !== "approved") throw HttpError.invalid("الوحدة لازم تتنشر الأول");
    if (kind === "featured" ? listing.featured : listing.elite) throw HttpError.conflict(`الوحدة ${PROMOTION_LABELS[kind]} بالفعل`);
    const holder = this.users.findById(user.id)!;
    const cost = PROMOTION_COSTS[kind];
    if ((holder.points ?? 0) < cost) throw HttpError.invalid(`محتاج ${cost} نقطة ورصيدك ${holder.points ?? 0}`);
    this.record(holder, -cost, `تمييز «${listing.title}» ${PROMOTION_LABELS[kind]}`, holder.name, true);
    if (kind === "featured") listing.featured = true;
    else listing.elite = true;
    return { user: this.presenter.toPublic(holder), listingId, kind, cost };
  }

  private record(holder: StoredUser, amount: number, reason: string, byName: string, promo = false) {
    holder.points = (holder.points ?? 0) + amount;
    const log = this.log();
    log.push({ id: randomUUID(), userId: holder.id, amount, balance: holder.points, reason, byName, at: new Date().toISOString(), ...(promo && { promo }) });
    if (log.length > MAX_LOG) log.splice(0, log.length - MAX_LOG);
  }
}
