import "server-only";
import { randomUUID } from "node:crypto";
import type { User } from "@/features/auth/types/auth.types";
import type { Repository } from "@/lib/server/crud/repository";
import { HttpError } from "@/lib/server/errors";
import { monthlyOnly, monthlyOnlyReason, priceKind } from "../domain/rent-period";
import { coverImage } from "../schemas/listing.schema";
import type { CreateListingDto, Listing, ListingSettings, Moderation } from "../types/listing.types";

// عمليات الكتابة على الإعلانات وقواعد الملكية والمراجعة
export class ListingCommandService {
  constructor(private readonly listings: Repository<Listing>) {}

  create(user: User, input: CreateListingDto) {
    const dto = this.withRentRules(input);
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
    if (user.role === "sales") throw HttpError.forbidden("السيلز بيضيف وحدات بس، والتعديل من الإدارة");
    return listing;
  }

  async update(user: User, id: string, input: CreateListingDto) {
    const dto = this.withRentRules(input);
    const current = await this.getOwned(user, id);
    const money = this.priceAfter(current, dto);
    // الحقول الاختيارية اللي اتمسحت لازم تتمسح فعلاً. وأي تعديل من غير الأدمن يتراجع تاني
    const review = user.role === "admin" && money.price ? {} : { status: "pending" as const };
    return this.listings.update(id, { guests: undefined, downPayment: undefined, services: undefined, governorate: undefined, zone: undefined, village: undefined, phase: undefined, houseRules: undefined, cleaningRules: undefined, code: undefined, furnished: undefined, usage: undefined, rentPeriod: undefined, ...dto, ...money, imageUrl: coverImage(dto), ...review });
  }

  // غير المفروش مالوش إيجار باليوم، ونظام الإيجار مالوش معنى في البيع
  private withRentRules(dto: CreateListingDto): CreateListingDto {
    if (dto.purpose !== "rent") return { ...dto, rentPeriod: undefined };
    if (!monthlyOnly(dto)) return dto;
    if (dto.rentPeriod && dto.rentPeriod !== "monthly") throw HttpError.invalid(monthlyOnlyReason(dto));
    return { ...dto, rentPeriod: "monthly" };
  }

  // لو السعر بقى معناه مختلف (ليلة ← شهر مثلًا) الرقم القديم ما ينفعش يفضل. 0 = لازم يتحدد من جديد
  private priceAfter(current: Listing, dto: CreateListingDto): Pick<Listing, "price" | "pricing"> {
    const { pricing } = current;
    if (dto.price) return { price: dto.price, pricing };
    const before = priceKind(current);
    const after = priceKind({ ...current, furnished: undefined, usage: undefined, rentPeriod: undefined, ...dto });
    if (before === after) return { price: current.price, pricing };
    if (after === "month") return { price: before === "night" ? pricing?.monthly ?? 0 : 0, pricing };
    if (before === "month" && current.price) return { price: 0, pricing: { months: {}, occasions: [], ...pricing, monthly: current.price } };
    return { price: 0, pricing };
  }

  async moderate(user: User, id: string, changes: Moderation) {
    const listing = await this.getOwned(user, id);
    if (user.role !== "admin") throw HttpError.forbidden("المراجعة للأدمن بس");
    if (changes.status === "approved" && !listing.price) throw HttpError.invalid("صاحب الوحدة لسه ما حددش السعر");
    return this.listings.update(id, changes);
  }

  async updateSettings(user: User, id: string, settings: ListingSettings) {
    if (user.role === "sales") {
      // السيلز: بس أسعار الويكند والشهري وأقل مدة اللي بتتبعت مع إنشاء الوحدة، وهي لسه في المراجعة
      const listing = await this.listings.findById(id);
      const onCreate = Object.keys(settings).every((key) => key === "pricing" || key === "minMonths");
      if (!listing || listing.ownerId !== user.id || listing.status !== "pending" || !onCreate) throw HttpError.forbidden("السيلز بيضيف وحدات بس");
      return this.listings.update(id, settings);
    }
    await this.getOwned(user, id);
    return this.listings.update(id, settings);
  }

  async remove(user: User, id: string) {
    await this.getOwned(user, id);
    await this.listings.remove(id);
  }
}
