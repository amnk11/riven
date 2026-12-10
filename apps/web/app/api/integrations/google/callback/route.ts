import { NextRequest, NextResponse } from "next/server";
import { OAuth2Client } from "google-auth-library";
import { db, sql } from "@repo/database";
import { integrationConnectionsTable } from "@repo/database/models/integrations";
import { encryptCredentials } from "@repo/services/integrations/crypto";
import { auth } from "@repo/auth";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const error = url.searchParams.get("error");

  const clientId = process.env.GOOGLE_INTEGRATION_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_INTEGRATION_CLIENT_SECRET;
  if (!clientId || !clientSecret || !/^[0-9a-f]{64}$/i.test(process.env.INTEGRATION_ENCRYPTION_KEY ?? "")) {
    return NextResponse.json({ error: "Google Sheets is not configured" }, { status: 503 });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const redirectUri = `${appUrl}/api/integrations/google/callback`;

  // 1. Get current user
  // (We need a standard fetch Request for Better Auth so we adapt req)
  const session = await auth.api.getSession({
    headers: req.headers,
  });

  if (!session?.user) {
    return NextResponse.redirect(`${appUrl}/login?error=Unauthorized`);
  }

  // 2. Validate state cookie
  const cookieStateStr = req.cookies.get("integration_oauth_state")?.value;
  if (!cookieStateStr) {
    return NextResponse.redirect(`${appUrl}/dashboard?error=MissingStateCookie`);
  }

  let cookieState: { state: string; redirectPath: string; sessionId: string; expiresAt: number };
  try {
    cookieState = JSON.parse(cookieStateStr);
  } catch {
    return NextResponse.redirect(`${appUrl}/dashboard?error=InvalidStateCookie`);
  }

  if (!state || state !== cookieState.state || session.session.id !== cookieState.sessionId ||
    !Number.isFinite(cookieState.expiresAt) || cookieState.expiresAt < Date.now()) {
    return NextResponse.redirect(`${appUrl}/dashboard?error=StateMismatch`);
  }

  const destination = new URL("/dashboard", appUrl);
  if (typeof cookieState.redirectPath === "string" && cookieState.redirectPath.startsWith("/dashboard/") &&
    !/[\\?#]/.test(cookieState.redirectPath)) destination.pathname = cookieState.redirectPath;
  const finish = (errorCode?: string) => {
    if (errorCode) destination.searchParams.set("error", errorCode);
    const response = NextResponse.redirect(destination);
    response.cookies.delete("integration_oauth_state");
    return response;
  };

  if (error) return finish("OAuthDenied");
  if (!code) return finish("MissingCode");

  try {
    // 3. Exchange code for tokens
    const client = new OAuth2Client(
      clientId,
      clientSecret,
      redirectUri
    );

    const { tokens } = await client.getToken(code);
    
    if (!tokens.access_token || !tokens.refresh_token) {
      return finish("MissingTokens");
    }

    // 4. Get Google user profile
    client.setCredentials(tokens);
    const oauth2 = await client.request<{ email: string; id: string }>({
      url: "https://www.googleapis.com/oauth2/v2/userinfo",
    });

    const googleEmail = oauth2.data.email;
    const googleId = oauth2.data.id;

    // 5. Encrypt credentials
    const credentials = {
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      expiresAt: tokens.expiry_date ?? Date.now() + 3600 * 1000,
      tokenType: tokens.token_type ?? "Bearer",
    };
    
    const encrypted = encryptCredentials(JSON.stringify(credentials));

    // 6. Save to DB (UPSERT on userId, provider, accountId)
    await db.insert(integrationConnectionsTable).values({
      userId:session.user.id, provider:"google_sheets", accountId:googleId,
      accountName:googleEmail, encryptedCredentials:encrypted,
    }).onConflictDoUpdate({
      target:[integrationConnectionsTable.userId,integrationConnectionsTable.provider,integrationConnectionsTable.accountId],
      set:{accountName:googleEmail,encryptedCredentials:encrypted,updatedAt:new Date(), version:sql`${integrationConnectionsTable.version}+1`},
    });

    return finish();
  } catch {
    console.error("Google OAuth exchange failed");
    return finish("OAuthExchangeFailed");
  }
}
