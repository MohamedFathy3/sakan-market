import { getSessionUser } from "@/features/auth/server";
import { listingSchema, moderationSchema } from "@/features/listings/schemas/listing.schema";
import { listingCommands, publicListingService } from "@/features/listings/server";
import { HttpError, handle } from "@/lib/server/errors";
import { ok, parseBody } from "@/lib/server/http";

type Context = { params: Promise<{ id: string }> };

const currentUser = async () => (await getSessionUser()) ?? (() => { throw HttpError.unauthorized(); })();

export const GET = (_: Request, { params }: Context) =>
  handle(async () => {
    const { id } = await params;
    const user = await getSessionUser();
    if (user) {
      try {
        return ok(await listingCommands.getOwned(user, id));
      } catch (error) {
        if (!(error instanceof HttpError) || error.status === 404) throw error;
      }
    }
    const view = await publicListingService.get(id);
    if (!view) throw HttpError.notFound("الإعلان مش موجود");
    return ok(view);
  });

export const PUT = (request: Request, { params }: Context) =>
  handle(async () => {
    const user = await currentUser();
    const body = await parseBody(request, listingSchema);
    if (body.error) return body.error;
    return ok(await listingCommands.update(user, (await params).id, body.data), "تم التعديل");
  });

export const PATCH = (request: Request, { params }: Context) =>
  handle(async () => {
    const user = await currentUser();
    const body = await parseBody(request, moderationSchema);
    if (body.error) return body.error;
    return ok(await listingCommands.moderate(user, (await params).id, body.data), "تم التحديث");
  });

export const DELETE = (_: Request, { params }: Context) =>
  handle(async () => {
    await listingCommands.remove(await currentUser(), (await params).id);
    return ok(null, "تم الحذف");
  });
