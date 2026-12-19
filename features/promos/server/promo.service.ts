import "server-only";
import { randomUUID } from "node:crypto";
import type { User } from "@/features/auth/types/auth.types";
import type { Booking } from "@/features/bookings/types/booking.types";
import { HttpError } from "@/lib/server/errors";
import type { Repository } from "@/lib/server/crud/repository";
import type { CreatePromoDto, Promo } from "../types/promo.types";

type StoredPromo = Omit<Promo, "used">;

// أكواد الخصم: ملكية الكود، التفرد، وصلاحية الاستخدام
export class PromoService {
  constructor(
    private readonly promos: Repository<StoredPromo>,
    private readonly bookings: () => Booking[],
  ) {}

  withUsage(promo: StoredPromo): Promo {
    return { ...promo, used: this.bookings().filter((b) => b.promoCode === promo.code && b.status !== "cancelled").length };
  }

  async listFor(user: User) {
    return (await this.promos.findAll()).filter((p) => user.role === "admin" || p.ownerId === user.id).map((p) => this.withUsage(p));
  }

  async create(user: User, dto: CreatePromoDto) {
    const code = dto.code.toUpperCase();
    if ((await this.promos.findAll()).some((p) => p.code === code)) throw HttpError.conflict("الكود موجود قبل كده");
    const promo = await this.promos.add({ ...dto, code, id: randomUUID(), active: true, ownerId: user.role === "admin" ? undefined : user.id });
    return this.withUsage(promo);
  }

  async setActive(user: User, id: string, active: boolean) {
    const promo = await this.promos.findById(id);
    if (!promo) throw HttpError.notFound("الكود مش موجود");
    if (user.role !== "admin" && promo.ownerId !== user.id) throw HttpError.forbidden();
    return this.promos.update(id, { active });
  }

  // بيرجع الكود لو ينفع على الحجز ده، وإلا بيرمي سبب الرفض
  async validate(code: string, listing: { ownerId: string }, nights: number): Promise<Promo> {
    const found = (await this.promos.findAll()).find((p) => p.code === code.toUpperCase());
    const promo = found && this.withUsage(found);
    const today = new Date().toISOString().slice(0, 10);
    if (!promo || !promo.active || (promo.ownerId && promo.ownerId !== listing.ownerId)) throw HttpError.invalid("الكود مش صحيح");
    if ((promo.from && today < promo.from) || (promo.to && today > promo.to)) throw HttpError.invalid("الكود مش في فترة الاستخدام");
    if (promo.maxUses && promo.used >= promo.maxUses) throw HttpError.invalid("الكود خلص");
    if (promo.minNights && nights < promo.minNights) throw HttpError.invalid(`الكود محتاج ${promo.minNights} ليالي على الأقل`);
    return promo;
  }
}
