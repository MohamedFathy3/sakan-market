import type { Role } from "@/types/auth";
import type { Listing } from "@/types/listing";

// بيانات تجريبية للـ Mock API فقط
export const DEMO_PASSWORD = "demo-123456";

export const seedUsers: { id: string; name: string; email: string; phone: string; role: Role }[] = [
  { id: "u1", name: "مدير الموقع", email: "admin@demo.test", phone: "01000000001", role: "admin" },
  { id: "u2", name: "شركة تجريبية", email: "company@demo.test", phone: "01000000002", role: "company" },
  { id: "u3", name: "مالك تجريبي", email: "owner@demo.test", phone: "01000000003", role: "owner" },
  { id: "u4", name: "مسوق تجريبي", email: "marketer@demo.test", phone: "01000000004", role: "marketer" },
];

const base = { status: "approved" as const, createdAt: "2026-12-01T10:00:00Z" };

export const seedListings: Listing[] = [
  { ...base, id: "l1", type: "chalet", imageUrl: "/art/chalet.svg", featured: true, ownerId: "u2", contactPhone: "01000000002", title: "شاليه غرفتين للإيجار في مارينا", description: "شاليه قريب من البحر، مفروش بالكامل. السعر لليلة الواحدة.", purpose: "rent", price: 8000, city: "الساحل الشمالي", rooms: 2, area: 90 },
  { ...base, id: "l2", type: "apartment", imageUrl: "/art/apartment.svg", featured: true, ownerId: "u3", contactPhone: "01000000003", title: "شقة 3 غرف للبيع", description: "شقة تشطيب كامل في موقع هادي.", purpose: "sale", price: 3200000, city: "القاهرة الجديدة", rooms: 3, area: 165 },
  { ...base, id: "l3", type: "villa", imageUrl: "/art/villa.svg", featured: true, ownerId: "u2", contactPhone: "01000000002", title: "فيلا بحديقة للإيجار", description: "فيلا 4 غرف بحديقة خاصة. السعر لليلة الواحدة.", purpose: "rent", price: 15000, city: "الساحل الشمالي", rooms: 4, area: 280 },
  { ...base, id: "l4", type: "studio", imageUrl: "/art/studio.svg", ownerId: "u3", contactPhone: "01000000003", title: "استوديو للبيع قيد المراجعة", description: "استوديو صغير مناسب للاستثمار.", purpose: "sale", price: 950000, city: "الإسكندرية", rooms: 1, area: 55, status: "pending" },
  { ...base, id: "l5", type: "studio", imageUrl: "/art/studio.svg", ownerId: "u2", contactPhone: "01000000002", title: "استوديو بحديقة في مارينا", description: "استوديو أرضي بحديقة صغيرة. السعر لليلة الواحدة.", purpose: "rent", price: 3500, city: "الساحل الشمالي", rooms: 1, area: 50 },
  { ...base, id: "l6", type: "apartment", imageUrl: "/art/apartment.svg", ownerId: "u3", contactPhone: "01000000003", title: "شقة غرفتين للإيجار", description: "شقة مفروشة قريبة من الخدمات. السعر لليلة الواحدة.", purpose: "rent", price: 1800, city: "القاهرة الجديدة", rooms: 2, area: 110 },
];
