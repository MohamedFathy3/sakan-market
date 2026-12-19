import "server-only";
import type { UserRepository } from "@/features/auth/server/user.repository";
import type { UserPresenter } from "@/features/auth/server/user-presenter";
import type { User } from "@/features/auth/types/auth.types";
import type { Listing } from "@/features/listings/types/listing.types";
import { HttpError } from "@/lib/server/errors";
import { PROMOTION_COSTS, PROMOTION_LABELS, type PromotionKind } from "../config/costs";

const HOLDERS = ["owner", "company"] as const;

// نقاط المالك: الأدمن بيديها، والمالك بيصرفها على تمييز وحداته
export class PointsService {
  constructor(
    private readonly users: UserRepository,
    private readonly listings: () => Listing[],
    private readonly presenter: UserPresenter,
  ) {}

  grant(userId: string, amount: number) {
    const holder = this.users.findById(userId);
    if (!holder || !(HOLDERS as readonly string[]).includes(holder.role)) throw HttpError.notFound("المالك مش موجود");
    const next = (holder.points ?? 0) + amount;
    if (next < 0) throw HttpError.invalid(`رصيده ${holder.points ?? 0} نقطة، مينفعش تخصم أكتر منه`);
    holder.points = next;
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
    holder.points = (holder.points ?? 0) - cost;
    if (kind === "featured") listing.featured = true;
    else listing.elite = true;
    return { user: this.presenter.toPublic(holder), listingId, kind, cost };
  }
}
