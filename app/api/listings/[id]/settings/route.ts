import { getSessionUser } from "@/features/auth/server";
import { settingsSchema } from "@/features/listings/schemas/listing.schema";
import { listingCommands } from "@/features/listings/server";
import { HttpError, handle } from "@/lib/server/errors";
import { ok, parseBody } from "@/lib/server/http";

export const PATCH = (request: Request, { params }: { params: Promise<{ id: string }> }) =>
  handle(async () => {
    const user = await getSessionUser();
    if (!user) throw HttpError.unauthorized();
    const body = await parseBody(request, settingsSchema);
    if (body.error) return body.error;
    return ok(await listingCommands.updateSettings(user, (await params).id, body.data), "تم الحفظ");
  });
