import { NextResponse, type NextRequest } from "next/server";

// تحويل سريع للزائر. الحماية الحقيقية جوه الـ API نفسه.
export function proxy(request: NextRequest) {
  if (request.cookies.has("session")) return NextResponse.next();
  const url = new URL("/login", request.url);
  url.searchParams.set("next", request.nextUrl.pathname);
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/dashboard/:path*"] };
