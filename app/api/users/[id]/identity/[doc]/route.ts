import { getSessionUser, authService } from "@/features/auth/server";
import { IDENTITY_DOCS, type IdentityDoc } from "@/features/auth/types/auth.types";
import { identityUploads } from "@/features/uploads/server";
import { handle, HttpError } from "@/lib/server/errors";

// صورة من صور الهوية: للأدمن وصاحب الحساب بس، ومبتتخزنش في الكاش
export const GET = (_: Request, { params }: { params: Promise<{ id: string; doc: string }> }) =>
  handle(async () => {
    const viewer = await getSessionUser();
    if (!viewer) throw HttpError.unauthorized();
    const { id, doc } = await params;
    if (!IDENTITY_DOCS.includes(doc as IdentityDoc)) throw HttpError.notFound("الصورة مش موجودة");
    const image = identityUploads.get(authService.identityDoc(viewer, id, doc as IdentityDoc));
    return new Response(image.bytes, {
      headers: { "Content-Type": image.type, "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store" },
    });
  });
