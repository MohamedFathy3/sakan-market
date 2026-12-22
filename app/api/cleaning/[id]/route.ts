import { z } from "zod";
import { cleaningReportSchema } from "@/features/cleaning/schemas/cleaning.schema";
import { cleaningService } from "@/features/cleaning/server";
import { handle } from "@/lib/server/errors";
import { requireRole } from "@/lib/server/guard";
import { ok, parseBody } from "@/lib/server/http";
import { CLEANER_ROLES } from "@/features/auth/domain/roles";

type Context = { params: Promise<{ id: string }> };

const assignSchema = z.object({ cleanerId: z.string().max(60).nullable() });
const requestSchema = z.object({
  requested: z.boolean(),
  tasks: z.array(z.string().trim().min(1).max(200)).min(1, "اختار بند واحد على الأقل").max(40, "أقصى عدد 40 بند").optional(),
  notes: z.string().trim().max(500, "الملاحظات أقصاها 500 حرف").optional(),
});

// الأدمن بيحدد المنظف المسؤول عن الوحدة
export const PATCH = (request: Request, { params }: Context) =>
  handle(async () => {
    const { user, error } = await requireRole(["admin"]);
    if (error) return error;
    const body = await parseBody(request, assignSchema);
    if (body.error) return body.error;
    return ok(cleaningService.assign(user, (await params).id, body.data.cleanerId), "تم الحفظ");
  });

// الأدمن بيدي أمر تنظيف (أو بيلغيه) للوحدة
export const PUT = (request: Request, { params }: Context) =>
  handle(async () => {
    const { user, error } = await requireRole(["admin"]);
    if (error) return error;
    const body = await parseBody(request, requestSchema);
    if (body.error) return body.error;
    return ok(cleaningService.request(user, (await params).id, body.data.requested, body.data.tasks, body.data.notes), body.data.requested ? "تم إرسال أمر التنظيف" : "تم إلغاء الأمر");
  });

// المنظف بيأكد إنه نضف وحدته، ومعاه ملاحظات وصور اختيارية
export const POST = (request: Request, { params }: Context) =>
  handle(async () => {
    const { user, error } = await requireRole(CLEANER_ROLES);
    if (error) return error;
    const body = await parseBody(request, cleaningReportSchema);
    if (body.error) return body.error;
    return ok(cleaningService.confirmDone(user, (await params).id, body.data), "تم تسجيل التنظيف", 201);
  });
