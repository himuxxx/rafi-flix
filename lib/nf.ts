// language: TypeScript, file: lib/nf.ts
import { redis } from "@/lib/redis";

const WEB_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

export async function getGlobalCookie(): Promise<string | null> {
  const r = await redis.get<string>("global:nf");
  if (r) return r;
  return process.env.NETFLIX_COOKIE ?? null;
}

export async function setGlobalCookie(cookie: string) {
  await redis.set("global:nf", cookie);
}

export async function getNfCookie(tgId?: number | null): Promise<string | null> {
  if (tgId) {
    const u = await redis.get<string>(`nf:${tgId}`);
    if (u) return u;
  }
  return getGlobalCookie();
}

export async function nfFetch(
  tgId: number | null,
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
  if (!headers.has("accept")) headers.set("accept", "text/html,application/json;q=0.9,*/*;q=0.8");

  return fetch(url, { ...init, headers, redirect: init.redirect ?? "manual" });
}

function mergeSetCookies(cookie: string, setCookies: string[]): string {
  const map = new Map<string, string>();
  for (const part of cookie.split(/;\s*/)) {
    const i = part.indexOf("=");
    if (i > 0) map.set(part.slice(0, i), part.slice(i + 1));
  }
  for (const sc of setCookies) {
    for (const chunk of sc.split(/,(?=\s*\w+=)/)) {
      const kv = chunk.split(";")[0].trim();
      const i = kv.indexOf("=");
      if (i > 0) map.set(kv.slice(0, i), kv.slice(i + 1));
    }
  }
  return Array.from(map.entries()).map(([k, v]) => `${k}=${v}`).join("; ");
}

export async function fetchNetflixBrowse(tgId: number | null = null) {
  const cookie = await getNfCookie(tgId);
  if (!cookie) return { cookie: null as string | null, html: "" };

  let used = cookie;
  const r1 = await fetch("https://www.netflix.com/browse", {
    headers: {
      cookie: used,
      "user-agent": WEB_UA,
      accept: "text/html",
      "accept-language": "en-US,en;q=0.9",
    },
    redirect: "manual",
  });
  let html = await r1.text();

  if (!/"videoId"\s*:/.test(html)) {
    const pid =
      html.match(/"profileId"\s*:\s*(\d+)/)?.[1] ??
      html.match(/profileId=(\d+)/)?.[1];

    if (pid) {
      const sw = await fetch(`https://www.netflix.com/switchprofile?profileId=${pid}`, {
        headers: { cookie: used, "user-agent": WEB_UA, accept: "text/html" },
        redirect: "manual",
      });
      const sc = (sw.headers as any).getSetCookie?.() as string[] | undefined;
      const setCookies = sc && sc.length ? sc : [sw.headers.get("set-cookie") ?? ""].filter(Boolean);
      used = mergeSetCookies(used, setCookies);

      const r2 = await fetch("https://www.netflix.com/browse", {
        headers: { cookie: used, "user-agent": WEB_UA, accept: "text/html" },
        redirect: "manual",
      });
      html = await r2.text();

      if (/"videoId"\s*:/.test(html)) {
        try { await setGlobalCookie(used); } catch {}
      }
    }
  }

  return { cookie: used, html };
}
