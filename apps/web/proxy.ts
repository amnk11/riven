import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const response = NextResponse.next();

  if (request.nextUrl.pathname.startsWith("/form/")) {
    const rawFrameAncestors = process.env.FRAME_ANCESTORS;
    const frameAncestors =
      rawFrameAncestors && rawFrameAncestors.trim().length > 0
        ? rawFrameAncestors
        : "'self' *";

    // Set CSP frame-ancestors header safely
    response.headers.set(
      "Content-Security-Policy",
      `frame-ancestors ${frameAncestors};`
    );

    // Remove any restrictive X-Frame-Options header that might block iframe embedding
    response.headers.delete("X-Frame-Options");
  }

  return response;
}

export const config = {
  matcher: ["/form/:path*"],
};

