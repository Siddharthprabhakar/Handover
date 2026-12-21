import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isJudge } from "./lib/judge";

// Optimistic gate: refreshes the session cookies and sends people to the right screen. Every page and
// API route still checks the session itself (src/lib/session.ts); this is not the only protection.
const OPEN = ["/welcome", "/demo/enter", "/login", "/signup", "/checkin/", "/handoff/", "/api/checkin", "/api/handoff", "/api/files/", "/api/calendar/", "/api/cron/", "/logout"];
const TOKEN_FLOWS = ["/checkin/", "/handoff/", "/api/checkin", "/api/handoff", "/api/files/", "/api/calendar/", "/api/cron/", "/logout"];
const starts = (path: string, list: string[]) => list.some((p) => (p.endsWith("/") ? path.startsWith(p) : path === p || path.startsWith(`${p}/`)));

export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    // on Vercel a missing variable must be loud, never a silent switch to the in-memory sample lab
    if (process.env.VERCEL) return new NextResponse("Handover is not configured: set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY in Vercel, then redeploy.", { status: 503 });
    return NextResponse.next(); // local demo mode: no accounts
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, anon, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (all) => {
        all.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        all.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const go = (to: string) => {
    const r = NextResponse.redirect(new URL(to, request.url));
    response.cookies.getAll().forEach((c) => r.cookies.set(c));
    return r;
  };

  const path = request.nextUrl.pathname;
  // getClaims checks the token signature locally, with no round trip to Supabase on each click
  const { data: claimsData } = await supabase.auth.getClaims();
  const user = claimsData?.claims ? { id: claimsData.claims.sub } : null;
  if (!user) {
    if (path === "/") { // the public front door: same address, no redirect
      const r = NextResponse.rewrite(new URL(`/welcome${request.nextUrl.search}`, request.url));
      response.cookies.getAll().forEach((c) => r.cookies.set(c));
      return r;
    }
    return starts(path, OPEN) ? response : go(`/login?next=${encodeURIComponent(path)}`);
  }
  // The shared demo user is read-only: no writes and no model calls, for any API route, token flows included.
  if (isJudge(claimsData?.claims?.email) && path.startsWith("/api/") && (!["GET", "HEAD"].includes(request.method) || path.startsWith("/api/muse")))
    return NextResponse.json({ error: "The shared demo is read-only. Create a lab to try this." }, { status: 403 });
  if (starts(path, TOKEN_FLOWS)) return response;

  if (isJudge(claimsData?.claims?.email)) return path === "/login" || path === "/signup" ? (request.nextUrl.searchParams.has("fresh") ? response : go("/")) : response; // shared judge account: no second factor

  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  const needsSetup = aal?.nextLevel === "aal1"; // no second factor yet: make them add one
  const needsVerify = aal?.nextLevel === "aal2" && aal.currentLevel !== "aal2";
  if (needsSetup && !path.startsWith("/security/setup")) return go("/security/setup");
  if (needsVerify && !path.startsWith("/security/verify")) return go("/security/verify");
  if (!needsSetup && !needsVerify && !request.nextUrl.searchParams.has("fresh") && (path === "/login" || path === "/signup" || path.startsWith("/security"))) return go("/");
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
