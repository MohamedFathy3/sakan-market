import { can } from "@/lib/permissions";
import { fail, ok, parseBody } from "@/lib/server/http";
import { getSessionUser } from "@/lib/server/session";
import { store } from "@/lib/server/store";
import { listingSchema, moderationSchema } from "@/schemas/listing";

type Context = { params: Promise<{ id: string }> };

// الإعلان مع التأكد إن المستخدم صاحبه أو أدمن
async function findOwned({ params }: Context) {
  const user = await getSessionUser();
  if (!user) return { error: fail("سجل دخول الأول", 401) };
  const { id } = await params;
  const listing = store.listings.find((l) => l.id === id);
  if (!listing) return { error: fail("الإعلان مش موجود", 404) };
  if (listing.ownerId !== user.id && !can(user.role, "listings.moderate")) return { error: fail("مش مسموح", 403) };
  return { user, listing };
}

export async function GET(_: Request, { params }: Context) {
  const { id } = await params;
  const listing = store.listings.find((l) => l.id === id);
  if (!listing) return fail("الإعلان مش موجود", 404);
  if (listing.status === "approved") return ok(listing);
  const user = await getSessionUser();
  const allowed = user && (user.id === listing.ownerId || can(user.role, "listings.moderate"));
  return allowed ? ok(listing) : fail("الإعلان مش موجود", 404);
}

export async function PUT(request: Request, context: Context) {
  const { user, listing, error } = await findOwned(context);
  if (error) return error;
  const body = await parseBody(request, listingSchema);
  if (body.error) return body.error;
  Object.assign(listing, body.data, { imageUrl: body.data.imageUrl || "/placeholder.svg" });
  if (!can(user.role, "listings.moderate")) listing.status = "pending"; // أي تعديل يتراجع تاني
  return ok(listing, "تم التعديل");
}

export async function PATCH(request: Request, context: Context) {
  const { user, listing, error } = await findOwned(context);
  if (error) return error;
  if (!can(user.role, "listings.moderate")) return fail("المراجعة للأدمن بس", 403);
  const body = await parseBody(request, moderationSchema);
  if (body.error) return body.error;
  Object.assign(listing, body.data);
  return ok(listing, "تم التحديث");
}

export async function DELETE(_: Request, context: Context) {
  const { listing, error } = await findOwned(context);
  if (error) return error;
  store.listings.splice(store.listings.indexOf(listing), 1);
  return ok(null, "تم الحذف");
}
