import "server-only";
import { randomUUID } from "node:crypto";
import type { User } from "@/features/auth/types/auth.types";
import type { PartnerDiscount } from "@/features/auth/server/partner-discount";
import type { UserRepository } from "@/features/auth/server/user.repository";
import { BookingPolicy } from "@/features/listings/domain/booking-policy";
import { PricingCalculator } from "@/features/listings/domain/pricing-calculator";
import { priceKind } from "@/features/listings/domain/rent-period";
import type { PublicListingService } from "@/features/listings/server/public-listing.service";
import type { Listing } from "@/features/listings/types/listing.types";
import type { PromoService } from "@/features/promos/server/promo.service";
import { DAY, nightsBetween } from "@/lib/date";
import { HttpError } from "@/lib/server/errors";
import { partnerCut, promoDiscount } from "@/lib/pricing";
import type { BookingUpdateDto, CreateBookingDto, ManualBookingDto } from "../schemas/booking.schema";
import type { Booking } from "../types/booking.types";
import type { AvailabilityCalendar } from "./availability-calendar";
import type { BookingAccess } from "./booking-access";

// قواعد طلب الحجز. السعر والليالي بيتحسبوا هنا مش من المتصفح
export class BookingService {
  constructor(
    private readonly bookings: () => Booking[],
    private readonly access: BookingAccess,
    private readonly calendar: AvailabilityCalendar,
    private readonly listings: PublicListingService,
    private readonly rawListings: () => Listing[],
    private readonly promos: PromoService,
    private readonly users: UserRepository,
    private readonly partners: PartnerDiscount,
  ) {}

  list(user: User) {
    const name = (id?: string) => this.users.findById(id ?? "")?.name;
    return this.access.visibleTo(user).map((b) => ({ ...b, referrerName: name(b.referrerId) }));
  }

  async create(dto: CreateBookingDto, viewer: User | null): Promise<Booking> {
    const listing = await this.listings.get(dto.listingId);
    if (!listing || listing.purpose !== "rent") throw HttpError.notFound("الوحدة دي مش متاحة للحجز");
    if (priceKind(listing) !== "night") throw HttpError.invalid("الوحدة دي إيجارها بالشهر، كلّم صاحبها عشان تتفق معاه");
    const price = new PricingCalculator(listing).quote(dto.checkIn, dto.checkOut);
    const policy = new BookingPolicy(listing);
    this.assertStayAllowed(listing, policy, dto, price.nights);
    if (this.calendar.overlaps(listing.id, dto.checkIn, dto.checkOut)) throw HttpError.conflict("الأيام دي محجوزة، اختار تواريخ تانية");

    const referrer = this.users.findAll().find((u) => u.id === dto.referrer && u.role === "sales");
    const promo = dto.promoCode ? await this.promos.validate(dto.promoCode, listing, price.nights) : undefined;
    const discount = promo ? promoDiscount(price.total, promo) : 0;
    const partnerPercent = viewer ? this.partners.of(viewer) : 0;
    const partner = partnerCut(price.total, partnerPercent);
    const total = price.total - partner - discount;
    const rate = this.rawListings().find((l) => l.id === listing.id)?.commission ?? 0;

    const booking: Booking = {
      id: randomUUID(), listingId: listing.id, listingTitle: listing.title, ownerId: listing.ownerId, referrerId: referrer?.id,
      name: dto.name, phone: dto.phone, checkIn: dto.checkIn, checkOut: dto.checkOut,
      nights: price.nights, total, status: "new", guests: dto.guests,
      partnerDiscount: partner || undefined, partnerPercent: partner ? partnerPercent : undefined,
      promoCode: promo?.code, promoDiscount: discount || undefined,
      deposit: policy.deposit(total) || undefined, insurance: policy.insurance(listing.price) || undefined,
      commission: referrer ? Math.round((total * rate) / 100) : undefined, createdAt: new Date().toISOString(),
    };
    this.bookings().unshift(booking);
    return booking;
  }

  // حجز بيسجله صاحب الوحدة أو الأدمن (تليفون، واتساب...). السعر بيتحدد من الشاشة
  createManual(user: User, dto: ManualBookingDto): Booking {
    const listing = this.rawListings().find((l) => l.id === dto.listingId && l.purpose === "rent");
    if (!listing) throw HttpError.notFound("الوحدة مش موجودة");
    if (user.role !== "admin" && listing.ownerId !== user.id) throw HttpError.forbidden();
    if (this.calendar.overlaps(listing.id, dto.checkIn, dto.checkOut)) throw HttpError.conflict("الأيام دي محجوزة أو مقفولة");
    const booking: Booking = {
      id: randomUUID(), listingId: listing.id, listingTitle: listing.title, ownerId: listing.ownerId,
      name: dto.name, phone: dto.phone ?? "", checkIn: dto.checkIn, checkOut: dto.checkOut,
      nights: nightsBetween(dto.checkIn, dto.checkOut), total: dto.total, status: dto.status,
      guests: (dto.adults ?? 0) + (dto.children ?? 0) || undefined, adults: dto.adults, children: dto.children,
      insurance: dto.insurance || undefined, paid: dto.paid || undefined, payMethod: dto.payMethod || undefined,
      source: dto.source, notes: dto.notes || undefined, manual: true, createdAt: new Date().toISOString(),
    };
    this.bookings().unshift(booking);
    return booking;
  }

  update(user: User, id: string, changes: BookingUpdateDto) {
    const booking = this.bookings().find((b) => b.id === id);
    if (!booking) throw HttpError.notFound("الحجز مش موجود");
    if (user.role !== "admin" && booking.ownerId !== user.id) throw HttpError.forbidden();
    if (changes.status === "confirmed" && booking.status !== "confirmed" && this.calendar.overlaps(booking.listingId, booking.checkIn, booking.checkOut)) {
      throw HttpError.conflict("فيه حجز مؤكد في نفس الأيام");
    }
    if (changes.commissionPaid && (changes.status ?? booking.status) !== "confirmed") throw HttpError.invalid("العمولة بتتدفع للحجز المؤكد بس");
    return Object.assign(booking, changes);
  }

  private assertStayAllowed(listing: Listing, policy: BookingPolicy, dto: CreateBookingDto, nights: number) {
    const checkIn = Date.parse(dto.checkIn);
    // يوم سماح لفرق التوقيت
    if (checkIn < Date.now() - 2 * DAY || nights > 365) throw HttpError.invalid("التواريخ غير صحيحة");
    const minNights = policy.minNights(dto.checkIn);
    if (nights < minNights) throw HttpError.invalid(`أقل مدة حجز للوحدة دي ${minNights} ليالي`);
    const { maxNights, noticeDays = 0 } = listing.rules ?? {};
    if (maxNights && nights > maxNights) throw HttpError.invalid(`أقصى مدة حجز للوحدة دي ${maxNights} ليالي`);
    if (noticeDays && checkIn < Date.now() + (noticeDays - 1) * DAY) throw HttpError.invalid(`لازم تحجز قبل الوصول بـ ${noticeDays} يوم على الأقل`);
    if (dto.guests && listing.guests && dto.guests > listing.guests) throw HttpError.invalid(`الوحدة تكفي ${listing.guests} أفراد بس`);
  }
}
