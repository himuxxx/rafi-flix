// language: TypeScript, file: app/api/netflix/health/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { nfFetch, getNfCookie } from "@/lib/nf";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const session = await getSession(req);
  if (!session) return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });

  const cookie = await getNfCookie(session.tgId);
  if (!cookie) return NextResponse.json({ ok: false, error: "no_cookie" }, { status: 404 });

  try {
    const r = await nfFetch(session.tgId, "/account/membership");
    return NextResponse.json({
      ok: r.status === 200,
      upstream_status: r.status,
      cookie_length: cookie.length,
    });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 502 });
  }
}
