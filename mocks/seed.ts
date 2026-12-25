import type { ActivityType } from "@/features/activity-types/types/activity-type.types";
import type { Role } from "@/features/auth/types/auth.types";
import type { Booking } from "@/features/bookings/types/booking.types";
import type { Activity } from "@/features/activities/types/activity.types";
import type { Area } from "@/features/areas/types/area.types";
import type { City } from "@/features/cities/types/city.types";
import type { LocationOption } from "@/features/locations/types/location.types";
import type { UnitOption, UnitOptionType } from "@/features/unit-options/types/unit-option.types";
import type { Listing } from "@/features/listings/types/listing.types";

// بيانات تجريبية للـ Mock API فقط
export const DEMO_PASSWORD = "demo-123456";

export const seedUsers: { id: string; name: string; email: string; phone: string; role: Role; companyId?: string; discount?: number; points?: number }[] = [
  { id: "u1", name: "مدير الموقع", email: "admin@demo.test", phone: "01000000001", role: "admin" },
  { id: "u2", name: "شركة تجريبية", email: "company@demo.test", phone: "01000000002", role: "company", discount: 10, points: 300 },
  { id: "u3", name: "مالك تجريبي", email: "owner@demo.test", phone: "01000000003", role: "owner", points: 400 },
  { id: "u4", name: "سيلز تجريبي", email: "sales@demo.test", phone: "01000000004", role: "sales", companyId: "u2" },
  { id: "u5", name: "منظف تجريبي", email: "cleaner@demo.test", phone: "01000000005", role: "cleaner" },
  { id: "u6", name: "سوبر سيلز تجريبي", email: "super@demo.test", phone: "01000000006", role: "super_sales" },
  { id: "u7", name: "بروكر تجريبي", email: "broker@demo.test", phone: "01000000007", role: "broker" },
];

const base = { status: "approved" as const, createdAt: "2026-12-01T10:00:00Z" };

export const seedListings: Listing[] = [
  { ...base, id: "l1", cleanerId: "u5", commission: 5, terms: { depositType: "percent", deposit: 30, holdHours: 24, balanceDays: 2, insuranceType: "amount", insurance: 2000, methods: ["إنستاباي", "كاش عند الوصول"], instapay: "", wallet: "", bank: "", cancellation: "العربون بيترد لو الإلغاء قبل الوصول بـ 7 أيام." }, type: "chalet", imageUrl: "/images/modern-house.jpg", featured: true, ownerId: "u2", contactPhone: "01000000002", title: "شاليه غرفتين للإيجار في مارينا", description: "شاليه قريب من البحر، مفروش بالكامل. السعر لليلة الواحدة.", purpose: "rent", furnished: "yes", price: 8000, governorate: "مطروح", city: "الساحل الشمالي", zone: "مارينا", phase: "مارينا 5", houseRules: "ممنوع التدخين داخل الوحدة\nالهدوء بعد الساعة 12 بالليل\nممنوع الحفلات", cleaningRules: "تغيير الملايات والفوط بين كل حجز\nتنظيف المطبخ والثلاجة\nتصوير أي كسر أو تلف وإبلاغ الأدمن", rooms: 2, bathrooms: 1, garages: 0, area: 90, guests: 5, amenities: "تكييف\nمطبخ مجهز\nقريب من البحر\nمفروش بالكامل", services: "تنظيف يومي | 300\nتوصيل من وإلى المطار | 600\nشواء وفحم | 250\nاستقبال وتسليم المفتاح", gallery: "/images/modern-living.jpg\n/images/luxury-interior.jpg\n/images/hero-villa.jpg", pricing: { weekend: 10000, months: {}, occasions: [{ id: "o1", name: "رأس السنة", from: "2026-12-30", to: "2027-01-05", price: 30000 }] } },
  { ...base, id: "l2", ownership: "resale", completion: "ready", finishing: "finished", furnished: "no", payment: "cash", type: "apartment", imageUrl: "/images/modern-living.jpg", featured: true, ownerId: "u3", contactPhone: "01000000003", title: "شقة 3 غرف للبيع", description: "شقة تشطيب كامل في موقع هادي.", purpose: "sale", price: 3200000, city: "القاهرة الجديدة", rooms: 3, bathrooms: 2, garages: 1, area: 165 },
  { ...base, id: "l3", cleanerId: "u5", commission: 5, type: "villa", imageUrl: "/images/hero-villa.jpg", featured: true, ownerId: "u2", contactPhone: "01000000002", title: "فيلا بحديقة للإيجار", description: "فيلا 4 غرف بحديقة خاصة. السعر لليلة الواحدة.", purpose: "rent", furnished: "yes", price: 15000, governorate: "مطروح", city: "الساحل الشمالي", zone: "مارينا", phase: "مارينا 4", rooms: 4, bathrooms: 3, garages: 1, area: 280, guests: 8, amenities: "تكييف\nحديقة خاصة\nمطبخ مجهز\nجراج", services: "تسخين حمام السباحة | 800\nشيف منزلي | 1500\nتنظيف يومي | 400\nواي فاي", gallery: "/images/modern-house.jpg\n/images/modern-living.jpg\n/images/luxury-interior.jpg" },
  { ...base, id: "l4", type: "studio", imageUrl: "/images/luxury-interior.jpg", ownerId: "u3", contactPhone: "01000000003", title: "استوديو للبيع قيد المراجعة", description: "استوديو صغير مناسب للاستثمار.", purpose: "sale", price: 950000, city: "الإسكندرية", rooms: 1, bathrooms: 1, garages: 0, area: 55, status: "pending" },
  { ...base, id: "l5", commission: 7, type: "studio", imageUrl: "/images/luxury-interior.jpg", ownerId: "u2", contactPhone: "01000000002", title: "استوديو بحديقة في مارينا", description: "استوديو أرضي بحديقة صغيرة. السعر لليلة الواحدة.", purpose: "rent", furnished: "yes", price: 3500, governorate: "مطروح", city: "الساحل الشمالي", zone: "مارينا", phase: "مارينا 5", rooms: 1, bathrooms: 1, garages: 0, area: 50, guests: 4, amenities: "تكييف\nمطبخ مجهز\nحديقة خاصة", gallery: "/images/modern-house.jpg\n/images/modern-living.jpg\n/images/hero-villa.jpg" },
  { ...base, id: "l6", type: "apartment", imageUrl: "/images/modern-living.jpg", ownerId: "u3", contactPhone: "01000000003", title: "شقة غرفتين للإيجار", description: "شقة مفروشة قريبة من الخدمات. السعر لليلة الواحدة.", purpose: "rent", furnished: "yes", price: 1800, city: "القاهرة الجديدة", rooms: 2, bathrooms: 1, garages: 0, area: 110, guests: 4, amenities: "تكييف\nمطبخ مجهز", gallery: "/images/modern-house.jpg\n/images/luxury-interior.jpg\n/images/hero-villa.jpg" },
  { ...base, id: "l7", ownership: "primary", completion: "offplan", finishing: "semi", furnished: "no", payment: "both", downPayment: 1500000, type: "villa", imageUrl: "/images/modern-house.jpg", ownerId: "u2", contactPhone: "01000000002", title: "فيلا مودرن للبيع", description: "فيلا دورين بتشطيب كامل وحديقة.", purpose: "sale", price: 7500000, city: "القاهرة الجديدة", rooms: 4, bathrooms: 3, garages: 2, area: 320 },
  { ...base, id: "l8", type: "apartment", imageUrl: "/images/luxury-interior.jpg", ownerId: "u3", contactPhone: "01000000003", title: "شقة بإطلالة للإيجار", description: "شقة مفروشة بإطلالة مفتوحة. السعر لليلة الواحدة.", purpose: "rent", furnished: "yes", price: 2500, city: "الشيخ زايد", rooms: 2, bathrooms: 1, garages: 1, area: 120, guests: 4, amenities: "تكييف\nإطلالة مفتوحة\nمطبخ مجهز", gallery: "/images/modern-house.jpg\n/images/modern-living.jpg\n/images/hero-villa.jpg" },
  { ...base, id: "l9", ownership: "resale", completion: "ready", finishing: "finished", furnished: "yes", payment: "cash", type: "chalet", imageUrl: "/images/hero-villa.jpg", ownerId: "u2", contactPhone: "01000000002", title: "شاليه للبيع في السخنة", description: "شاليه قريب من البحر بتشطيب كامل.", purpose: "sale", price: 2900000, city: "العين السخنة", rooms: 2, bathrooms: 2, garages: 1, area: 115 },
];

// حجوزات تجريبية عشان الرسوم البيانية يبقى فيها أرقام
const demoStays: [string, string, number, Booking["status"], boolean][] = [
  ["l1", "2026-07-10", 4, "confirmed", true], ["l3", "2026-08-02", 5, "confirmed", false],
  ["l1", "2026-08-20", 3, "confirmed", false], ["l5", "2026-09-05", 6, "confirmed", true],
  ["l6", "2026-09-18", 4, "cancelled", false], ["l3", "2026-10-09", 3, "confirmed", true],
  ["l1", "2026-11-12", 2, "confirmed", false], ["l8", "2026-11-25", 5, "confirmed", false],
  ["l5", "2026-12-03", 4, "confirmed", true], ["l3", "2026-12-28", 4, "confirmed", false],
  ["l1", "2027-01-08", 3, "new", true], ["l6", "2027-01-15", 2, "new", false],
  // ضيوف خارجين النهارده وبكره وبعد بكره، عشان صفحة التنظيف
  ...([["l5", 0], ["l6", 1], ["l8", 2]] as const).map(([id, out]): [string, string, number, Booking["status"], boolean] =>
    [id, new Date(Date.now() + (out - 3) * 86_400_000).toISOString().slice(0, 10), 3, "confirmed", false]),
];

export const seedBookings: Booking[] = demoStays.map(([listingId, checkIn, nights, status, viaSales], index) => {
  const listing = seedListings.find((l) => l.id === listingId)!;
  const checkOut = new Date(Date.parse(checkIn) + nights * 86_400_000).toISOString().slice(0, 10);
  return {
    id: `b${index + 1}`, listingId, listingTitle: listing.title, ownerId: listing.ownerId,
    referrerId: viaSales ? "u4" : undefined, name: `عميل تجريبي ${index + 1}`, phone: `0100000${String(index + 10).padStart(4, "0")}`,
    checkIn, checkOut, nights, total: nights * listing.price, status,
    commission: viaSales ? Math.round((nights * listing.price * (listing.commission ?? 0)) / 100) : undefined, createdAt: `${checkIn}T10:00:00Z`,
  };
});

export const seedPromos = [{ id: "p1", code: "WELCOME10", type: "percent" as const, value: 10, active: true }];
export const seedBanners = [
  { id: "bn1", title: "عينة قبل الإطلاق: وحدات للإيجار", text: "محتوى وصورة ورابط تجريبي للتأكد من شكل الإعلان.", image: "/images/hero-villa.jpg", link: "/listings/l1", placement: "home" as const, pages: "all" as const, from: "2026-12-01", to: "2027-01-30", active: true },
  { id: "bn2", title: "مساحة إعلانية نموذجية", text: "مكان مخصص لإضافة نص الإعلان ورابطه قبل الإطلاق.", image: "/images/modern-living.jpg", link: "/listings/l2", placement: "float" as const, pages: "all" as const, from: "2026-12-01", to: "2027-01-30", active: true },
  { id: "bn3", title: "عينة قبل الإطلاق: تجهيز الوحدات", text: "استبدل هذا النص بمحتوى الإعلان الحقيقي.", image: "/images/luxury-interior.jpg", link: "/listings/l5", placement: "unit-side" as const, pages: "all" as const, from: "2026-12-01", to: "2027-01-30", active: true },
  { id: "bn4", title: "عينة قبل الإطلاق: خدمات التشطيب", text: "استبدل الصورة والوصف والرابط ببيانات الحملة الفعلية.", image: "/images/modern-house.jpg", link: "/listings/l7", placement: "unit-top" as const, pages: "all" as const, from: "2026-12-01", to: "2027-01-30", active: true },
  { id: "bn5", title: "عينة قبل الإطلاق: كارت إعلان", text: "كارت ممول وسط الوحدات. استبدل النص والصورة والرابط.", image: "/images/modern-house.jpg", link: "/listings/l3", placement: "grid" as const, pages: "all" as const, from: "2026-12-01", to: "2027-01-30", active: true },
];

// أنشطة تجريبية (أسماء ورقم تواصل وهمية)
const act = { status: "approved" as const, active: true, createdAt: "2026-12-05T10:00:00Z" };
export const seedActivities: Activity[] = [
  { ...act, id: "a1", ownerId: "u2", ownerName: "شركة تجريبية", verified: true, featured: true, category: "banana", title: "بنانا بوت وكريزي إيت في مارينا", location: "مارينا 5", price: 400, priceUnit: "person", durationMinutes: 20, maxPeople: 8, captain: "yes", lifeJackets: "yes", contactPhone: "01000000002", imageUrl: "/art/banana.svg", description: "رحلة بنانا بوت مع كابتن، السترات متوفرة، وإحاطة سلامة قبل الرحلة." },
  { ...act, id: "a2", ownerId: "u2", ownerName: "شركة تجريبية", verified: true, category: "jetski", title: "جت سكي سريع للإيجار", location: "مارينا 5", price: 950, priceUnit: "ride", durationMinutes: 30, maxPeople: 2, captain: "no", lifeJackets: "yes", contactPhone: "01000000002", imageUrl: "/art/jetski.svg", description: "جت سكي حديث لفردين، مع شرح قبل الركوب وسترات نجاة." },
  { ...act, id: "a3", ownerId: "u3", ownerName: "مالك تجريبي", verified: false, category: "jetski", title: "جولة جت سكي على الشاطئ", location: "مارينا", price: 1800, priceUnit: "ride", durationMinutes: 30, maxPeople: 2, captain: "yes", lifeJackets: "yes", contactPhone: "01000000003", imageUrl: "/art/jetski.svg", description: "جولة بصحبة مرشد على طول الشاطئ بمعدات سلامة كاملة." },
  { ...act, id: "a4", ownerId: "u3", ownerName: "مالك تجريبي", verified: true, category: "tube", title: "سوفا تيوب للعائلات والأطفال", location: "مارينا 4", price: 350, priceUnit: "person", durationMinutes: 20, maxPeople: 10, captain: "yes", lifeJackets: "yes", contactPhone: "01000000003", imageUrl: "/art/banana.svg", description: "تيوب مناسب للعائلات والأطفال مع سترات نجاة لكل الأعمار." },
  { ...act, id: "a5", ownerId: "u2", ownerName: "شركة تجريبية", verified: true, category: "flyboard", title: "جت سكي مزدوج وفلاي بورد", location: "هاسيندا باي", price: 2000, priceUnit: "hour", durationMinutes: 60, maxPeople: 4, captain: "yes", lifeJackets: "yes", contactPhone: "01000000002", imageUrl: "/art/jetski.svg", description: "ساعة كاملة بجهازين وكابتن، مناسبة للمجموعات الصغيرة." },
  { ...act, id: "a6", ownerId: "u3", ownerName: "مالك تجريبي", verified: false, category: "speedboat", title: "سبيد بوت مع بنانا بوت", location: "هاسيندا باي", price: 600, priceUnit: "person", durationMinutes: 30, maxPeople: 8, captain: "yes", lifeJackets: "yes", contactPhone: "01000000003", imageUrl: "/art/boat.svg", description: "باقة سبيد بوت وبنانا بوت مع طاقم معتمد واستقبال على الشاطئ." },
];

const at = "2026-01-01T00:00:00.000Z";
export const seedCities: City[] = [
  { id: "c1", name: "الساحل الشمالي", active: true, createdAt: at },
  { id: "c2", name: "القاهرة الجديدة", active: true, createdAt: at },
  { id: "c3", name: "الإسكندرية", active: true, createdAt: at },
  { id: "c4", name: "الشيخ زايد", active: true, createdAt: at },
  { id: "c5", name: "العين السخنة", active: true, createdAt: at },
];
export const seedAreas: Area[] = [
  { id: "a1", cityId: "c1", name: "مارينا", active: true, createdAt: at },
  { id: "a2", cityId: "c1", name: "هاسيندا باي", active: true, createdAt: at },
  { id: "a3", cityId: "c2", name: "التجمع الخامس", active: true, createdAt: at },
  { id: "a4", cityId: "c2", name: "الرحاب", active: true, createdAt: at },
  { id: "a5", cityId: "c5", name: "الجلالة", active: true, createdAt: at },
];

const governorateNames = ["القاهرة", "مطروح", "الإسكندرية", "الجيزة", "السويس"];
const governorateIds = Object.fromEntries(governorateNames.map((name, index) => [name, `loc-gov-${index + 1}`]));
const cityGovernorates: Record<string, string> = {
  "الساحل الشمالي": "مطروح",
  "القاهرة الجديدة": "القاهرة",
  "الإسكندرية": "الإسكندرية",
  "الشيخ زايد": "الجيزة",
  "العين السخنة": "السويس",
};
const locationCities: LocationOption[] = seedCities.map((city) => ({
  id: `loc-city-${city.id}`,
  name: city.name,
  level: "city",
  parentId: governorateIds[cityGovernorates[city.name]],
  active: city.active,
  createdAt: city.createdAt,
}));
const locationZones: LocationOption[] = seedAreas.map((area) => ({
  id: `loc-zone-${area.id}`,
  name: area.name,
  level: "zone",
  parentId: `loc-city-${area.cityId}`,
  active: area.active,
  createdAt: area.createdAt,
}));
const locationPhases = [...new Set(seedListings.flatMap((listing) => listing.phase ? [listing.phase] : []))].map((name, index) => {
  const listing = seedListings.find((item) => item.phase === name);
  const city = seedCities.find((item) => item.name === listing?.city);
  const zone = seedAreas.find((item) => item.cityId === city?.id && item.name === listing?.zone);
  return {
    id: `loc-phase-${index + 1}`,
    name,
    level: "phase" as const,
    parentId: zone ? `loc-zone-${zone.id}` : undefined,
    active: true,
    createdAt: at,
  };
});

export const seedLocations: LocationOption[] = [
  ...governorateNames.map((name, index) => ({
    id: `loc-gov-${index + 1}`,
    name,
    level: "governorate" as const,
    active: true,
    createdAt: at,
  })),
  ...locationCities,
  ...locationZones,
  { id: "loc-zone-marassi", name: "سيدي عبد الرحمن", level: "zone", parentId: "loc-city-c1", active: true, createdAt: at },
  { id: "loc-village-marassi", name: "مراسي", level: "village", parentId: "loc-zone-marassi", active: true, createdAt: at },
  ...locationPhases,
];

const seedOptionValues = new Map<string, Omit<UnitOption, "id" | "active" | "createdAt">>();
const addSeedOption = (type: UnitOptionType, value: string) => {
  const [rawName, rawPrice] = value.split("|");
  const name = rawName.trim();
  if (!name) return;
  const price = type === "service" && rawPrice?.trim() ? Number(rawPrice.trim()) : undefined;
  const key = `${type}:${name.toLocaleLowerCase()}`;
  if (!seedOptionValues.has(key)) seedOptionValues.set(key, { name, type, ...(price && price > 0 && Number.isFinite(price) ? { price } : {}) });
};

seedListings.forEach((listing) => {
  listing.amenities?.split("\n").forEach((value) => addSeedOption("amenity", value));
  listing.services?.split("\n").forEach((value) => addSeedOption("service", value));
  listing.cleaningRules?.split("\n").forEach((value) => addSeedOption("cleaningRule", value));
});
// لوائح تنظيف عامة لأي وحدة ما اتختارلهاش بنود
["تنظيف الحمامات", "مسح الأرضيات", "تفضية الزبالة"].forEach((value) => addSeedOption("cleaningRule", value));

// أنواع الأنشطة الأولى، والأدمن بيزوّد عليها من «أنواع الأنشطة»
export const seedActivityTypes: ActivityType[] = [
  ["banana", "بنانا بوت"], ["jetski", "جت سكي"], ["tube", "كريزي إيت وتيوب"], ["flyboard", "فلاي بورد"], ["parasailing", "باراسيلينج"], ["speedboat", "سبيد بوت"],
].map(([id, name]) => ({ id, name, active: true, createdAt: "2026-01-01T00:00:00Z" }));

export const seedUnitOptions: UnitOption[] = [...seedOptionValues.values()].map((option, index) => ({
  ...option,
  id: `unit-option-${index + 1}`,
  active: true,
  createdAt: at,
}));
