// language: TypeScript, file: lib/nf.ts
import { redis } from "@/lib/redis";

const WEB_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

export async function getNfCookie(tgId: number): Promise<string | null> {
  const stored = await redis.get<string>(`nf:${tgId}`);
  return stored ?? process.env.NETFLIX_COOKIE ?? null;
}

export async function nfFetch(
  tgId: number,
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const cookie = await getNfCookie(tgId);
  if (!cookie) return new Response(JSON.stringify({ error: "no_cookie" }), { status: 404 });

  const url = path.startsWith("http")
    ? path
    : `https://www.netflix.com${path.startsWith("/") ? "" : "/"}${path}`;

  const headers = new Headers(init.headers);
  headers.set("cookie", cookie);
  headers.set("user-agent", WEB_UA);
  headers.set("accept-language", "en-US,en;q=0.9");
  if (!headers.has("accept")) headers.set("accept", "application/json,text/html,*/*");

  return fetch(url, { ...init, headers, redirect: "manual" });
}
