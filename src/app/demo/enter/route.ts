import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

// Signs a visitor in as the shared demo user (JUDGE_EMAIL, the read-only made-up lab). The password stays in a server variable.
export async function POST(req: Request) {
  const to = (path: string) => NextResponse.redirect(new URL(path, req.url), 303);
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return to("/"); // local mode has no accounts: the sample lab is already open
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== new URL(req.url).host) return to("/"); // only the button on our own page
  const email = process.env.JUDGE_EMAIL, password = process.env.DEMO_PASSWORD;
  if (!email || !password) return to("/?demo=unavailable");
  const { error } = await (await createServerSupabase()).auth.signInWithPassword({ email, password });
  return to(error ? "/?demo=unavailable" : "/");
}
