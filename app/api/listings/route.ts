import { SELLERS } from "@/features/auth/domain/roles";
import { getSessionUser } from "@/features/auth/server";
import { listingSchema } from "@/features/listings/schemas/listing.schema";
import { listingAccess, listingCommands, publicListingService } from "@/features/listings/server";
import { HttpError, handle } from "@/lib/server/errors";
import { requireRole } from "@/lib/server/guard";
import { ok, parseBody } from "@/lib/server/http";

export const GET = (request: Request) =>
  handle(async () => {
    if (new URL(request.url).searchParams.get("scope") !== "mine") return ok(await publicListingService.list());
    const user = await getSessionUser();
    if (!user) throw HttpError.unauthorized();
    return ok(listingAccess.visibleTo(user));
  });

export const POST = (request: Request) =>
  handle(async () => {
    const { user, error } = await requireRole(SELLERS);
    if (error) return error;
    const body = await parseBody(request, listingSchema);
    if (body.error) return body.error;
    return ok(await listingCommands.create(user, body.data), "تم إضافة الإعلان", 201);
  });
