import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=missing_code`);
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error || !data.session) {
    console.error("OAuth callback error:", error);
    return NextResponse.redirect(`${origin}/login?error=oauth_failed`);
  }

  // Ensure user_profile exists
  const user = data.session.user;
  const { data: profile } = await supabase
    .from("user_profiles")
    .select("id, is_approved")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile) {
    await supabase.from("user_profiles").insert({
      id: user.id,
      full_name: user.user_metadata?.full_name ?? user.user_metadata?.name ?? "",
      email: user.email ?? "",
      phone_number: "",
      is_approved: false,
    });
    return NextResponse.redirect(`${origin}/pending-approval`);
  }

  if (!profile.is_approved) {
    return NextResponse.redirect(`${origin}/pending-approval`);
  }

  return NextResponse.redirect(`${origin}${next}`);
}
