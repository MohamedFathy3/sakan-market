import { randomUUID } from "node:crypto";
import { can } from "@/lib/permissions";
import { fail, ok, parseBody } from "@/lib/server/http";
import { getPublicListings } from "@/lib/server/listings";
import { getSessionUser } from "@/lib/server/session";
import { store } from "@/lib/server/store";
import { listingSchema } from "@/schemas/listing";
import type { Listing } from "@/types/listing";

export async function GET(request: Request) {
  if (new URL(request.url).searchParams.get("scope") !== "mine") return ok(await getPublicListings());
  const user = await getSessionUser();
  if (!user) return fail("سجل دخول الأول", 401);
  if (can(user.role, "listings.viewAll")) return ok(store.listings);
  return ok(store.listings.filter((l) => l.ownerId === user.id));
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return fail("سجل دخول الأول", 401);
  if (!can(user.role, "listings.create")) return fail("مش مسموحلك تضيف إعلان", 403);
  const { data, error } = await parseBody(request, listingSchema);
  if (error) return error;
  const listing: Listing = {
    ...data,
    imageUrl: data.imageUrl || "/placeholder.svg",
    id: randomUUID(),
    ownerId: user.id,
    contactPhone: user.phone,
    status: can(user.role, "listings.moderate") ? "approved" : "pending",
    createdAt: new Date().toISOString(),
  };
  store.listings.unshift(listing);
  return ok(listing, "تم إضافة الإعلان", 201);
}
