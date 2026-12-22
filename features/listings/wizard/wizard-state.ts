import { normalize, splitLines } from "@/lib/text";
import { TYPE_LABELS, type CreateListingDto, type Listing, type ListingType } from "../types/listing.types";

// شاشات إضافة وحدة: مقدمة، ٦ خطوات، وشاشة النهاية. ونسخ وحدة خطوتين
export type Screen = "intro" | "name" | "where" | "placenew" | "photos" | "unit" | "feat" | "price" | "done" | "cpick" | "cphotos";

export const STEP_OF: Partial<Record<Screen, number>> = { name: 1, where: 2, placenew: 2, photos: 3, unit: 4, feat: 5, price: 6, cpick: 1, cphotos: 2 };
export const STEP_TITLE: Partial<Record<Screen, string>> = { name: "الاسم والكود", where: "فين؟", placenew: "فين؟", photos: "الصور", unit: "الوحدة", feat: "المميزات والوصف", price: "السعر" };
export const PREV: Partial<Record<Screen, Screen>> = { name: "intro", where: "name", placenew: "where", photos: "where", unit: "photos", feat: "unit", price: "feat", cpick: "intro", cphotos: "cpick" };

// المكان المختار بمستوياته (المحافظة ← المدينة ← ...)
export interface Place { governorate: string; city: string; zone: string; village: string; phase: string; label: string; hint: string }

export interface Draft {
  screen: Screen;
  name: string;
  code: string;
  codeOpen: boolean;
  gov: string;
  place: Place | null;
  placeQuery: string;
  newPlace: string;
  newCity: string;
  photos: string[]; // ما بتتحفظش في المسودة
  purpose: "rent" | "sale";
  usage: "residential" | "commercial";
  nightly: boolean;
  monthly: boolean;
  furnished: "yes" | "no";
  type: ListingType | "";
  guests: number;
  rooms: number;
  baths: number;
  garages: number;
  area: string;
  ownership: string;
  completion: string;
  finishing: string;
  payment: string;
  amenities: string[];
  services: string[];
  rules: string[];
  description: string;
  price: string;
  weekendOn: boolean;
  weekend: string;
  monthlyPrice: string;
  minMonths: number;
  downPayment: string;
  copyFrom: string;
  copyQuery: string;
}

export const blankDraft = (code: string): Draft => ({
  screen: "intro", name: "", code, codeOpen: false, gov: "", place: null, placeQuery: "", newPlace: "", newCity: "", photos: [],
  purpose: "rent", usage: "residential", nightly: true, monthly: false, furnished: "yes", type: "", guests: 0, rooms: 0, baths: 0, garages: 0, area: "",
  ownership: "", completion: "", finishing: "", payment: "", amenities: [], services: [], rules: [], description: "",
  price: "", weekendOn: false, weekend: "", monthlyPrice: "", minMonths: 1, downPayment: "", copyFrom: "", copyQuery: "",
});

// ── المسودة على الجهاز: كل حاجة ما عدا الصور، لمدة ٣٠ يوم ──
const KEEP_DAYS = 30;
export const draftKey = (userId: string) => `sakan:unit-draft:${userId}`;
export function saveDraft(userId: string, draft: Draft) {
  if (["intro", "done", "cpick", "cphotos"].includes(draft.screen)) return;
  const { photos, ...rest } = draft;
  try { window.localStorage.setItem(draftKey(userId), JSON.stringify({ ...rest, hadPhotos: photos.length > 0, at: Date.now() })); } catch { /* التخزين مقفول */ }
}
export function readDraft(userId: string): (Draft & { hadPhotos: boolean }) | null {
  try {
    const raw = JSON.parse(window.localStorage.getItem(draftKey(userId)) ?? "null");
    if (!raw || Date.now() - (raw.at ?? 0) > KEEP_DAYS * 86_400_000) return null;
    if (!String(raw.name ?? "").trim() && raw.screen === "name") return null;
    return { ...blankDraft(raw.code ?? ""), ...raw, photos: [] };
  } catch {
    return null;
  }
}
export function clearDraft(userId: string) { try { window.localStorage.removeItem(draftKey(userId)); } catch { /* التخزين مقفول */ } }

// ── أرقام: بيقبل عربي وإنجليزي ──
export const toNumber = (value: string) => {
  const n = Number(String(value).replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[^\d.]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : 0;
};

export const sameName = (a: string, b: string) => normalize(a).replace(/\s+/g, "") === normalize(b).replace(/\s+/g, "");
// «يمكن تقصد»: نفس الاسم، أو أول ٤ حروف، أو اسم جوه التاني
export function looksLike(a: string, b: string) {
  const x = normalize(a).replace(/\s+/g, ""), y = normalize(b).replace(/\s+/g, "");
  if (x.length < 3 || !y) return false;
  return x === y || x.slice(0, 4) === y.slice(0, 4) || x.includes(y) || y.includes(x);
}

// ── كل خطوة جاهزة ولا لأ، ولو لأ بيقول ناقص إيه ──
export function missing(d: Draft): string {
  switch (d.screen) {
    case "name": return d.name.trim().length < 5 ? "اكتب اسم للوحدة (٥ حروف على الأقل)" : "";
    case "where": return !d.place ? "اكتب اسم المكان واختاره من القايمة" : "";
    case "photos": case "cphotos": return d.photos.length ? "" : "لازم صورة واحدة على الأقل عشان الوحدة تنزل على الموقع";
    case "unit":
      if (!d.type) return "اختار نوع الوحدة";
      if (d.purpose === "rent" && rentPeriod(d) !== "monthly" && !d.nightly && !d.monthly) return "لازم تفضل واحدة: بالليلة أو بالشهر";
      // المحل أو المكتب ممكن يبقى من غير غرف أو حمام
      if (d.usage !== "commercial" && !d.rooms) return "حدد عدد الغرف";
      if (d.usage !== "commercial" && !d.baths) return "حدد عدد الحمامات";
      return toNumber(d.area) ? "" : "اكتب المساحة";
    case "price": {
      if (d.purpose === "sale") return toNumber(d.price) ? "" : "اكتب سعر البيع";
      const period = rentPeriod(d);
      if (period !== "monthly" && !toNumber(d.price)) return "اكتب سعر الليلة";
      if (period !== "daily" && !toNumber(d.monthlyPrice)) return "اكتب الإيجار في الشهر";
      if (period !== "monthly" && d.weekendOn && !toNumber(d.weekend)) return "اكتب سعر ليلة الويكند أو اقفل الويكند";
      return "";
    }
    case "cpick": return !d.copyFrom ? "اختار الوحدة اللي هتنسخ منها" : d.name.trim().length < 5 ? "اكتب اسم للوحدة الجديدة (٥ حروف على الأقل)" : "";
    default: return "";
  }
}

// غير المفروش بالشهر بس
export function rentPeriod(d: Pick<Draft, "purpose" | "furnished" | "usage" | "nightly" | "monthly">) {
  if (d.purpose !== "rent") return undefined;
  if (d.furnished === "no" || d.usage === "commercial") return "monthly" as const;
  return d.nightly && d.monthly ? "both" as const : d.monthly ? "monthly" as const : "daily" as const;
}

// وصف بسيط لو صاحب الوحدة ما كتبش
const autoDescription = (d: Draft) =>
  `${d.type ? TYPE_LABELS[d.type] : "وحدة"}${d.usage === "commercial" ? " تجاري" : ""}${d.rooms ? ` ${d.rooms} غرف` : ""}${d.baths ? ` و${d.baths} حمام` : ""}، ${toNumber(d.area)} م²${d.place ? ` في ${d.place.label}` : ""}.${d.amenities.length ? ` فيها ${d.amenities.slice(0, 4).join("، ")}.` : ""}`;

// المسودة ← بيانات إنشاء الوحدة
export function toCreateDto(d: Draft): CreateListingDto {
  const period = rentPeriod(d);
  const rent = d.purpose === "rent";
  return {
    title: d.name.trim(),
    description: d.description.trim().length >= 10 ? d.description.trim() : autoDescription(d),
    purpose: d.purpose,
    type: d.type || "chalet",
    price: rent ? toNumber(period === "monthly" ? d.monthlyPrice : d.price) : toNumber(d.price),
    governorate: d.place?.governorate ?? d.gov,
    city: d.place?.city ?? "",
    zone: d.place?.zone ?? "",
    village: d.place?.village ?? "",
    phase: d.place?.phase ?? "",
    rooms: d.rooms,
    bathrooms: d.baths,
    garages: d.garages,
    area: toNumber(d.area),
    imageUrl: "",
    gallery: d.photos.join("\n"),
    guests: rent && d.usage !== "commercial" && d.guests ? d.guests : undefined,
    amenities: d.amenities.join("\n"),
    services: d.usage === "commercial" ? "" : d.services.join("\n"),
    houseRules: d.usage === "commercial" ? "" : d.rules.join("\n"),
    code: d.code,
    furnished: d.furnished,
    usage: d.usage,
    rentPeriod: period,
    ownership: rent ? "" : (d.ownership as CreateListingDto["ownership"]),
    completion: rent ? "" : (d.completion as CreateListingDto["completion"]),
    finishing: rent ? "" : (d.finishing as CreateListingDto["finishing"]),
    payment: rent ? "" : (d.payment as CreateListingDto["payment"]),
    downPayment: !rent && d.payment !== "cash" && toNumber(d.downPayment) ? toNumber(d.downPayment) : undefined,
  };
}

// أسعار إضافية بتتحفظ بعد الإنشاء: الويكند والشهري
export function toPricing(d: Draft) {
  const period = rentPeriod(d);
  if (!period) return undefined;
  const weekend = period !== "monthly" && d.weekendOn ? toNumber(d.weekend) : 0;
  const monthly = period === "both" ? toNumber(d.monthlyPrice) : 0;
  if (!weekend && !monthly) return undefined;
  return { months: {}, occasions: [], ...(weekend ? { weekend } : {}), ...(monthly ? { monthly } : {}) };
}

// نسخ وحدة: كل بياناتها ما عدا الاسم والكود والصور
export function copyDto(from: Listing, d: Draft): CreateListingDto {
  const { id: _id, ownerId: _o, contactPhone: _c, status: _s, createdAt: _t, ...rest } = from as Listing & { createdAt?: string };
  return {
    ...(rest as unknown as CreateListingDto),
    title: d.name.trim(),
    code: d.code,
    imageUrl: "",
    gallery: d.photos.join("\n"),
    price: from.price || undefined,
  };
}

export const placeOfListing = (l: Listing) => [l.phase, l.village, l.zone, l.city].find(Boolean) ?? "";
export const photosOf = (l: Listing) => [...new Set([l.imageUrl, ...splitLines(l.gallery)])].filter((u) => u && u !== "/placeholder.svg");
