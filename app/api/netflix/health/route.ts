// language: TypeScript, file: app/api/netflix/health/route.ts
import { NextResponse } from "next/server";
import { getGlobalCookie, nfFetch } from "@/lib/nf";

export const runtime = "nodejs";

export async function GET() {
  const cookie = await getGlobalCookie();
  if (!cookie) return NextResponse.json({ ok: false, error: "no_cookie" }, { status: 404 });
  try {
    const r = await nfFetch(null, "/account/membership");
    return NextResponse.json({
      ok: r.status === 200,
      upstream_status: r.status,
      cookie_length: cookie.length,
    });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 502 });
  }
}
