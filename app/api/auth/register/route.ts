import { authService, sessionManager } from "@/features/auth/server";
import { publicRegisterSchema } from "@/features/auth/schemas/auth.schema";
import type { IdentityDoc } from "@/features/auth/types/auth.types";
import { identityUploads } from "@/features/uploads/server";
import { handle, HttpError } from "@/lib/server/errors";
import { ok } from "@/lib/server/http";

const REQUIRED: IdentityDoc[] = ["front", "selfie"];
const LABELS: Record<IdentityDoc, string> = { front: "صورة البطاقة (الوش)", back: "صورة البطاقة (الضهر)", selfie: "صورتك الشخصية" };

// التسجيل من الموقع: بيانات الحساب + الرقم القومي + صور البطاقة والصورة الشخصية (multipart)
export const POST = (request: Request) =>
  handle(async () => {
    const form = await request.formData().catch(() => null);
    if (!form) throw HttpError.invalid("ابعت البيانات مع صور البطاقة والصورة الشخصية");
    const fields = Object.fromEntries(["name", "email", "phone", "password", "role", "nationalId"].map((k) => [k, form.get(k) ?? undefined]));
    const parsed = publicRegisterSchema.safeParse(fields);
    if (!parsed.success) throw HttpError.invalid(parsed.error.issues[0].message);
    for (const doc of REQUIRED) {
      const file = form.get(doc);
      if (!(file instanceof File) || !file.size) throw HttpError.invalid(`ارفع ${LABELS[doc]}`);
    }
    authService.checkNewAccount(parsed.data);

    // الصور الأول (بتتفحص إنها صور فعلاً)، ولو حاجة فشلت بتتمسح
    const docs: Partial<Record<IdentityDoc, string>> = {};
    try {
      for (const doc of ["front", "back", "selfie"] as const) {
        const file = form.get(doc);
        if (file instanceof File && file.size) docs[doc] = await identityUploads.saveKey(file);
      }
      const user = authService.registerWithIdentity(parsed.data, docs);
      await sessionManager.create(user.id);
      return ok(authService.toPublic(user), "تم إنشاء الحساب", 201);
    } catch (error) {
      Object.values(docs).forEach((key) => key && identityUploads.delete(key));
      throw error;
    }
  });
