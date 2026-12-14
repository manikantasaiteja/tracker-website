/**
 * GET /api/gmail/callback
 * Google OAuth 2.0 callback — exchanges code for tokens, stores in Supabase.
 */
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const origin =
    process.env.NEXT_PUBLIC_APP_URL ?? new URL(request.url).origin;
  const base = `${origin}/settings/gmail-sync`;

  const redirect = (param: string) =>
    NextResponse.redirect(`${base}?${param}`, { status: 302 });

  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const oauthErr = searchParams.get("error");

    if (oauthErr) {
      console.warn("[gmail/callback] OAuth error from Google:", oauthErr);
      return redirect("gmail_error=access_denied");
    }

    if (!code || !state) {
      console.warn("[gmail/callback] Missing code or state");
      return redirect("gmail_error=missing_params");
    }

    // Decode user ID from state
    let userId: string;
    try {
      const decoded = JSON.parse(
        Buffer.from(state, "base64url").toString("utf-8")
      );
      userId = decoded.userId;
      if (!userId) throw new Error("no userId");
    } catch (e) {
      console.warn("[gmail/callback] Invalid state:", e);
      return redirect("gmail_error=invalid_state");
    }

    // Check env vars before importing googleapis
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const redirectUri = process.env.GOOGLE_REDIRECT_URI;

    if (!clientId || !clientSecret || !redirectUri) {
      console.error("[gmail/callback] Missing Google OAuth env vars");
      return redirect("gmail_error=config_error");
    }

    // Lazy-import heavy deps so a missing env var doesn't crash at module level
    const { google } = await import("googleapis");
    const { OAuth2Client } = await import("google-auth-library");
    const { getSupabaseAdmin } = await import("@/lib/gmail/supabase-admin");

    // Exchange code for tokens
    const oauth2Client = new OAuth2Client(clientId, clientSecret, redirectUri);
    let tokens: import("google-auth-library").Credentials;
    try {
      const result = await oauth2Client.getToken(code);
      tokens = result.tokens;
    } catch (tokenErr) {
      console.error("[gmail/callback] Token exchange failed:", tokenErr);
      return redirect("gmail_error=token_exchange_failed");
    }

    if (!tokens.access_token) {
      console.error("[gmail/callback] No access_token in response");
      return redirect("gmail_error=no_access_token");
    }

    // Get Gmail address
    oauth2Client.setCredentials(tokens);
    let gmailEmail = "";
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const oauth2Api = google.oauth2({ version: "v2", auth: oauth2Client as any });
      const { data } = await oauth2Api.userinfo.get();
      gmailEmail = data.email ?? "";
    } catch (infoErr) {
      console.warn("[gmail/callback] Could not fetch userinfo:", infoErr);
      // non-fatal — continue without email
    }

    // Store in Supabase
    const admin = getSupabaseAdmin();
    const { error: upsertError } = await admin
      .from("gmail_tokens")
      .upsert(
        {
          user_id: userId,
          gmail_email: gmailEmail,
          access_token: tokens.access_token,
          refresh_token: tokens.refresh_token ?? null,
          token_expiry: tokens.expiry_date
            ? new Date(tokens.expiry_date).toISOString()
            : null,
          scope: tokens.scope ?? null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" }
      );

    if (upsertError) {
      console.error("[gmail/callback] DB upsert error:", upsertError);
      return redirect("gmail_error=db_error");
    }

    console.log(`[gmail/callback] Connected Gmail for user ${userId}: ${gmailEmail}`);
    return redirect("gmail_connected=true");

  } catch (err) {
    console.error("[gmail/callback] Unexpected error:", err);
    // Always redirect — never return a raw 500 to the browser
    return NextResponse.redirect(`${base}?gmail_error=server_error`, {
      status: 302,
    });
  }
}
