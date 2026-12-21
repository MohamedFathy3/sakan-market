import { splitLines } from "@/lib/text";
import { formatNumber } from "@/lib/number-format";
import { parseServices } from "../schemas/listing.schema";
import { DETAIL_LABELS, PURPOSE_LABELS, type DetailKey, type Listing } from "../types/listing.types";
import { WEEK_DAYS } from "./booking-policy";

export type DetailRow = [label: string, value: string];

// بيجهز بيانات صفحة تفاصيل الإعلان (صور، مواصفات، جدول التفاصيل، إعلانات مشابهة) من غير ما الواجهة تحسب حاجة
export class ListingDetailsPresenter {
  constructor(private readonly listing: Listing) {}

  get isRent() { return this.listing.purpose === "rent"; }
  get images() { return [...new Set([this.listing.imageUrl, ...splitLines(this.listing.gallery)])]; }
  get amenities() { return splitLines(this.listing.amenities); }
  get services() { return parseServices(this.listing.services); }
  get houseRules() { return splitLines(this.listing.houseRules); }
  get cleaningRules() { return splitLines(this.listing.cleaningRules); }
  // المحافظة ← المدينة ← المنطقة ← القرية ← المرحلة
  get place() { const l = this.listing; return [l.governorate, l.city, l.zone, l.village, l.phase ? `مرحلة ${l.phase}` : ""].filter(Boolean).join(" • "); }
  get mapUrl() { return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(this.listing.city)}`; }

  get specs() {
    const l = this.listing;
    return [
      ...(l.guests ? [{ icon: "guests", label: "أقصى عدد أفراد", value: formatNumber(l.guests) } as const] : []),
      { icon: "bed", label: "الغرف", value: formatNumber(l.rooms) } as const,
      { icon: "bath", label: "الحمامات", value: formatNumber(l.bathrooms) } as const,
      { icon: "car", label: "الجراجات", value: formatNumber(l.garages) } as const,
      { icon: "area", label: "المساحة", value: `${formatNumber(l.area)} م²` } as const,
    ];
  }

  details(): DetailRow[] {
    const l = this.listing;
    const rows: DetailRow[] = [
      ["الغرض", PURPOSE_LABELS[l.purpose]],
      ...(Object.keys(DETAIL_LABELS) as DetailKey[]).flatMap((key): DetailRow[] => {
        const value = l[key];
        return value ? [[DETAIL_LABELS[key].label, (DETAIL_LABELS[key].values as Record<string, string>)[value]]] : [];
      }),
    ];
    if (!this.isRent) return rows;
    if ((l.minNights ?? 1) > 1) rows.push(["أقل مدة حجز", `${formatNumber(l.minNights!)} ليالي`]);
    const dayRules = WEEK_DAYS.flatMap((day, index) => {
      const nights = l.rules?.minByDay?.[index];
      return nights ? [`${day}: ${formatNumber(nights)}`] : [];
    });
    if (dayRules.length) rows.push(["أقل ليالي حسب يوم الوصول", dayRules.join(" • ")]);
    if (l.rules?.maxNights) rows.push(["أقصى مدة حجز", `${formatNumber(l.rules.maxNights)} ليلة`]);
    if (l.rules?.noticeDays) rows.push(["الحجز قبل الوصول بـ", `${formatNumber(l.rules.noticeDays)} يوم`]);
    return rows;
  }

  // وحدات نفس المالك، ووحدات مشابهة (نفس المدينة أو نفس الغرض)
  related(all: Listing[]) {
    const l = this.listing;
    const sameOwner = all.filter((o) => o.id !== l.id && o.ownerId === l.ownerId);
    const similar = all
      .filter((o) => o.id !== l.id && o.ownerId !== l.ownerId && (o.city === l.city || o.purpose === l.purpose))
      .sort((a, b) => Number(b.city === l.city) - Number(a.city === l.city))
      .slice(0, 3);
    return { sameOwner, similar };
  }
}
