import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { origin, searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const failure = new URL("/auth?error=oauth", origin);
  if (!code) return NextResponse.redirect(failure);

  const supabase = await createClient();
  if (!supabase) return NextResponse.redirect(failure);

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(failure);

  const next = searchParams.get("next");
  const home = new URL("/", origin);
  if (!next?.startsWith("/") || !URL.canParse(next, origin)) {
    return NextResponse.redirect(home);
  }

  const destination = new URL(next, origin);
  return NextResponse.redirect(destination.origin === origin ? destination : home);
}
