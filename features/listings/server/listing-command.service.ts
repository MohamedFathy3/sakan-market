import "server-only";
import { randomUUID } from "node:crypto";
import type { User } from "@/features/auth/types/auth.types";
import type { Repository } from "@/lib/server/crud/repository";
import { HttpError } from "@/lib/server/errors";
import { coverImage } from "../schemas/listing.schema";
import type { CreateListingDto, Listing, ListingSettings, Moderation } from "../types/listing.types";

// عمليات الكتابة على الإعلانات وقواعد الملكية والمراجعة
export class ListingCommandService {
  constructor(private readonly listings: Repository<Listing>) {}

  create(user: User, dto: CreateListingDto) {
    return this.listings.add({
      ...dto,
      price: dto.price ?? 0,
      imageUrl: coverImage(dto),
      id: randomUUID(),
      ownerId: user.id,
      contactPhone: user.phone,
      status: user.role === "admin" ? "approved" : "pending",
      createdAt: new Date().toISOString(),
    });
  }

  // الإعلان لصاحبه أو للأدمن بس
  async getOwned(user: User, id: string) {
    const listing = await this.listings.findById(id);
    if (!listing) throw HttpError.notFound("الإعلان مش موجود");
    if (listing.ownerId !== user.id && user.role !== "admin") throw HttpError.forbidden();
    return listing;
  }

  async update(user: User, id: string, dto: CreateListingDto) {
    const current = await this.getOwned(user, id);
    // الحقول الاختيارية اللي اتمسحت لازم تتمسح فعلاً. وأي تعديل من غير الأدمن يتراجع تاني
    const review = user.role === "admin" ? {} : { status: "pending" as const };
    return this.listings.update(id, { guests: undefined, downPayment: undefined, services: undefined, governorate: undefined, zone: undefined, village: undefined, phase: undefined, houseRules: undefined, cleaningRules: undefined, code: undefined, ...dto, price: dto.price ?? current.price, imageUrl: coverImage(dto), ...review });
  }

  async moderate(user: User, id: string, changes: Moderation) {
    const listing = await this.getOwned(user, id);
    if (user.role !== "admin") throw HttpError.forbidden("المراجعة للأدمن بس");
    if (changes.status === "approved" && !listing.price) throw HttpError.invalid("صاحب الوحدة لسه ما حددش السعر");
    return this.listings.update(id, changes);
  }

  async updateSettings(user: User, id: string, settings: ListingSettings) {
    await this.getOwned(user, id);
    return this.listings.update(id, settings);
  }

  async remove(user: User, id: string) {
    await this.getOwned(user, id);
    await this.listings.remove(id);
  }
}
