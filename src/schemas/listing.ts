import { z } from "zod";

const imageUrl = z
  .string()
  .trim()
  .refine((v) => v === "" || /^https?:\/\//.test(v) || v === "/placeholder.svg", "اكتب لينك يبدأ بـ http أو سيبه فاضي");

export const listingSchema = z.object({
  title: z.string().trim().min(5, "العنوان قصير").max(120),
  description: z.string().trim().min(10, "الوصف قصير").max(3000),
  purpose: z.enum(["sale", "rent"]),
  price: z.number({ error: "اكتب السعر" }).positive("السعر لازم يكون أكبر من صفر"),
  city: z.string().trim().min(2, "اكتب المكان").max(60),
  rooms: z.number({ error: "اكتب عدد الغرف" }).int().min(0).max(50),
  area: z.number({ error: "اكتب المساحة" }).positive("المساحة لازم تكون أكبر من صفر"),
  imageUrl,
});

export const statusSchema = z.object({ status: z.enum(["pending", "approved", "rejected"]) });
