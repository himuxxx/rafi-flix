// language: TypeScript, file: app/api/netflix/profiles/route.ts
import { NextResponse } from "next/server";
import { fetchNetflixBrowse } from "@/lib/nf";
import { parseProfiles } from "@/lib/nf-catalog";

export const runtime = "nodejs";

export async function GET() {
  const { html } = await fetchNetflixBrowse(null);
  const profiles = parseProfiles(html);
  return NextResponse.json({ ok: profiles.length > 0, profiles, count: profiles.length });
}
