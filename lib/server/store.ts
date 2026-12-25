import "server-only";
import { passwordHasher } from "@/features/auth/server/password-hasher";
import { DEMO_PASSWORD, seedActivities, seedActivityTypes, seedAreas, seedBanners, seedBookings, seedCities, seedListings, seedLocations, seedPromos, seedUnitOptions, seedUsers } from "@/mocks/seed";
import type { Activity } from "@/features/activities/types/activity.types";
import type { ActivityType } from "@/features/activity-types/types/activity-type.types";
import type { Area } from "@/features/areas/types/area.types";
import type { City } from "@/features/cities/types/city.types";
import type { LocationOption } from "@/features/locations/types/location.types";
import type { UnitOption } from "@/features/unit-options/types/unit-option.types";
import type { Booking } from "@/features/bookings/types/booking.types";
import type { CleaningLog } from "@/features/cleaning/server/cleaning.service";
import type { StoredUser } from "@/features/auth/types/auth.types";
import type { Listing } from "@/features/listings/types/listing.types";
import type { Banner } from "@/features/banners/types/banner.types";
import type { Promo } from "@/features/promos/types/promo.types";
import type { PointsEntry } from "@/features/points/types/points.types";

// داتا في الذاكرة: بترجع لأصلها مع كل إعادة تشغيل للسيرفر
const createStore = () => ({
  users: seedUsers.map((u): StoredUser => ({ ...u, passwordHash: passwordHasher.hash(DEMO_PASSWORD) })),
  listings: seedListings.map((l): Listing => ({ ...l })),
  bookings: seedBookings.map((b): Booking => ({ ...b })),
  promos: seedPromos.map((p): Omit<Promo, "used"> => ({ ...p })),
  cleanings: [] as CleaningLog[], // سجل التنظيف
  // سجل النقاط، وبيبدأ برصيد الداتا التجريبية
  pointsLog: seedUsers.filter((u) => u.points).map((u): PointsEntry => ({ id: `seed-${u.id}`, userId: u.id, amount: u.points!, balance: u.points!, reason: "رصيد بداية", byName: "النظام", at: "2026-12-01T10:00:00Z" })),
  activities: seedActivities.map((a): Activity => ({ ...a })),
  activityTypes: seedActivityTypes.map((t): ActivityType => ({ ...t })),
  cities: seedCities.map((c): City => ({ ...c })),
  areas: seedAreas.map((a): Area => ({ ...a })),
  locations: seedLocations.map((location): LocationOption => ({ ...location })),
  unitOptions: seedUnitOptions.map((option): UnitOption => ({ ...option })),
  banners: seedBanners.map((b): Banner => ({ ...b })),
  visits: new Map<string, { salesId: string; listingId?: string }>(), // المفتاح بيمنع تكرار نفس الزائر في اليوم
  uploads: new Map<string, { type: string; bytes: ArrayBuffer }>(), // الصور المرفوعة
  identityDocs: new Map<string, { type: string; bytes: ArrayBuffer }>(), // صور البطاقات والصور الشخصية: مش بتتعرض للعامة
});

// لو شكل الداتا اتغير زود الرقم، عشان dev server ما يفضلش ماسك النسخة القديمة
const STORE_VERSION = 27;

const globalStore = globalThis as unknown as { mockStore?: { version: number; data: ReturnType<typeof createStore> } };
if (globalStore.mockStore?.version !== STORE_VERSION) globalStore.mockStore = { version: STORE_VERSION, data: createStore() };
export const store = globalStore.mockStore.data;
