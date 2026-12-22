import { splitLines } from "@/lib/text";
import { formatNumber } from "@/lib/number-format";
import { parseServices } from "../schemas/listing.schema";
import { DETAIL_LABELS, PURPOSE_LABELS, TYPE_LABELS, type DetailKey, type Listing } from "../types/listing.types";
import { BookingPolicy, WEEK_DAYS } from "./booking-policy";
import { listingImages } from "./listing-images";
import { monthsText, priceKind, RENT_PERIOD_LABELS, rentPeriodOf } from "./rent-period";
import { searchHref } from "./listing-search-params";

export type DetailRow = [label: string, value: string];

// بيجهز بيانات صفحة تفاصيل الإعلان (صور، مواصفات، جدول التفاصيل، إعلانات مشابهة) من غير ما الواجهة تحسب حاجة
export class ListingDetailsPresenter {
  constructor(private readonly listing: Listing) {}

  get isRent() { return this.listing.purpose === "rent"; }
  // بتتحجز بالليلة من الموقع. اللي بالشهر بس بيتفق مع صاحبها
  get isNightly() { return priceKind(this.listing) === "night"; }
  get images() { return listingImages(this.listing); }
  get amenities() { return splitLines(this.listing.amenities); }
  get services() { return parseServices(this.listing.services); }
  get houseRules() { return splitLines(this.listing.houseRules); }
  // المحافظة ← المدينة ← المنطقة ← القرية ← المرحلة
  get place() { const l = this.listing; return [l.governorate, l.city, l.zone, l.village, l.phase ? `مرحلة ${l.phase}` : ""].filter(Boolean).join(" • "); }
  private get mapQuery() { const l = this.listing; return encodeURIComponent([...new Set([l.phase, l.village, l.zone, l.city, l.governorate].filter(Boolean)), "مصر"].join("، ")); }
  get mapUrl() { return `https://www.google.com/maps/search/?api=1&query=${this.mapQuery}`; }
  get mapEmbedUrl() { return `https://maps.google.com/maps?q=${this.mapQuery}&z=13&hl=ar&output=embed`; }

  get crumbs() {
    const { purpose, city, phase } = this.listing;
    return [
      { label: this.isRent ? "وحدات للإيجار" : "وحدات للبيع", href: searchHref("/listings", { purpose }) },
      { label: city, href: searchHref("/listings", { purpose, city }) },
      ...(phase ? [{ label: phase, href: searchHref("/listings", { purpose, city, phase }) }] : []),
    ];
  }

  get summary() {
    const l = this.listing;
    return [
      l.guests && `${formatNumber(l.guests)} أفراد`,
      l.rooms && `${formatNumber(l.rooms)} غرف`,
      `${formatNumber(l.bathrooms)} حمام`,
      `${formatNumber(l.area)} م²`,
      l.garages && `${formatNumber(l.garages)} جراج`,
    ].filter(Boolean).join(" • ");
  }

  // أهم حاجتين تلاتة تهم العميل، من بيانات الوحدة نفسها
  get highlights() {
    const { stay, terms, minNights, furnished, completion, payment } = this.listing;
    const deposit = terms?.deposit ? (terms.depositType === "percent" ? `${formatNumber(terms.deposit)}٪ من الإجمالي` : `${formatNumber(terms.deposit)} جنيه`) : "";
    const rows: { icon: "clock" | "shield" | "card" | "moon" | "home"; title: string; text: string }[] = [];
    if (this.isNightly) {
      if (stay?.checkInTime) rows.push({ icon: "clock", title: `الدخول من ${stay.checkInTime}`, text: stay.checkOutTime ? `والخروج قبل ${stay.checkOutTime}.` : "" });
      if (deposit) rows.push({ icon: "card", title: `الحجز بيتأكد بعربون ${deposit}`, text: `والباقي ${new BookingPolicy(this.listing).balanceText()}.` });
      if (terms?.cancellation) rows.push({ icon: "shield", title: "شروط الإلغاء", text: terms.cancellation });
      if ((minNights ?? 1) > 1) rows.push({ icon: "moon", title: `أقل مدة حجز ${formatNumber(minNights!)} ليالي`, text: "" });
    } else if (this.isRent) {
      if ((this.listing.minMonths ?? 1) > 1) rows.push({ icon: "moon", title: `أقل مدة إيجار ${monthsText(this.listing.minMonths!)}`, text: "" });
    } else if (!this.isRent) {
      const label = (key: DetailKey, value?: string) => (value ? (DETAIL_LABELS[key].values as Record<string, string>)[value] : "");
      if (completion) rows.push({ icon: "home", title: label("completion", completion), text: `${TYPE_LABELS[this.listing.type]} ${label("furnished", furnished)}`.trim() });
      if (payment) rows.push({ icon: "card", title: `الدفع: ${label("payment", payment)}`, text: "" });
    }
    return rows.slice(0, 3);
  }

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
    const period = rentPeriodOf(l);
    if (period) rows.push(["نظام الإيجار", RENT_PERIOD_LABELS[period]]);
    if (period && period !== "daily" && (l.minMonths ?? 1) > 1) rows.push(["أقل مدة إيجار بالشهر", monthsText(l.minMonths!)]);
    if (!this.isNightly) return rows;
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
