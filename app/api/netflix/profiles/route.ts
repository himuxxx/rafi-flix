// language: TypeScript, file: app/api/netflix/profiles/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { nfFetch } from "@/lib/nf";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const session = await getSession(req);
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const r = await nfFetch(session.tgId, "/browse");
  const html = await r.text();

  // NF embeds profile metadata in a JSON blob; scrape the names
  const names = Array.from(html.matchAll(/"(?:profileName|name)"\s*:\s*"([^"]{1,40})"/g))
    .map((m) => m[1]);
  const unique = Array.from(new Set(names));

  return NextResponse.json({
    ok: r.status === 200,
    profiles: unique,
    count: unique.length,
  });
}
