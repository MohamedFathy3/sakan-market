import { uploadService } from "@/features/uploads/server";
import { handle } from "@/lib/server/errors";

export const GET = (_: Request, { params }: { params: Promise<{ id: string }> }) =>
  handle(async () => {
    const image = uploadService.get((await params).id);
    return new Response(image.bytes, {
      headers: { "Content-Type": image.type, "X-Content-Type-Options": "nosniff", "Cache-Control": "public, max-age=3600" },
    });
  });
