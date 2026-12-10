import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { auth } from "@repo/auth";

export async function GET(req: NextRequest) {
  const clientId = process.env.GOOGLE_INTEGRATION_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_INTEGRATION_CLIENT_SECRET;
  if (!clientId || !clientSecret || !/^[0-9a-f]{64}$/i.test(process.env.INTEGRATION_ENCRYPTION_KEY ?? "")) {
    return NextResponse.json({ error: "Google Sheets is not configured" }, { status: 503 });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  // 1. Require authenticated session before initiating OAuth
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session?.user) {
    return NextResponse.redirect(`${appUrl}/login?error=Unauthorized`);
  }

  // 2. Validate redirect path — must be a relative path to prevent open redirect
  const rawRedirect = req.nextUrl.searchParams.get("redirect") || "/dashboard";
  const redirectPath = (rawRedirect === "/dashboard" || rawRedirect.startsWith("/dashboard/")) && !/[\\?#]/.test(rawRedirect)
    ? rawRedirect
    : "/dashboard";

  // 3. Generate random state for CSRF protection
  const state = randomBytes(32).toString("hex");
  const cookieState = JSON.stringify({ state, redirectPath, sessionId: session.session.id, expiresAt: Date.now() + 300000 });

  // 4. Compute redirect URI (must match Google Console)
  const redirectUri = `${appUrl}/api/integrations/google/callback`;

  // 5. Build Google OAuth URL
  const googleAuthUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  googleAuthUrl.searchParams.set("client_id", clientId);
  googleAuthUrl.searchParams.set("redirect_uri", redirectUri);
  googleAuthUrl.searchParams.set("response_type", "code");
  googleAuthUrl.searchParams.set("scope", "https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/drive.file");
  googleAuthUrl.searchParams.set("access_type", "offline");
  googleAuthUrl.searchParams.set("prompt", "select_account consent");
  googleAuthUrl.searchParams.set("state", state);

  const response = NextResponse.redirect(googleAuthUrl);

  // 6. Set the state cookie (HttpOnly, Secure, 5 min expiry)
  response.cookies.set("integration_oauth_state", cookieState, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 300, // 5 minutes
    path: "/",
  });

  return response;
}
