// language: TypeScript, file: app/api/auth/telegram/route.ts
import { NextRequest, NextResponse } from "next/server";
import { redis } from "@/lib/redis";
import { signSession, verifySession } from "@/lib/session";

export const runtime = "nodejs";

const SESSION_TTL = 60 * 60 * 24 * 30; // 30 days

export async function GET(req: NextRequest) {
  const existing = req.cookies.get("rafi_session")?.value;
  if (existing) {
    const s = await verifySession(existing);
    if (s) return NextResponse.redirect(new URL("/browse", req.url));
  }

  const token = req.nextUrl.searchParams.get("t");
  if (!token) return NextResponse.json({ error: "missing_token" }, { status: 400 });

  const tgIdStr = await redis.get<string>(`login:${token}`);
  if (!tgIdStr) return NextResponse.json({ error: "token_expired" }, { status: 401 });
  await redis.del(`login:${token}`);

  const tgId = Number(tgIdStr);
  const nfCookie = await redis.get<string>(`nf:${tgId}`);
  if (!nfCookie) return NextResponse.json({ error: "no_nf_cookie" }, { status: 404 });

  const session = await signSession({
    tgId,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL,
  });

  const res = NextResponse.redirect(new URL("/browse", req.url));
  res.cookies.set("rafi_session", session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL,
  });
  return res;
}
