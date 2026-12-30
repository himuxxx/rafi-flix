// language: TypeScript, file: lib/session.ts

async function hmac(secret: string, data: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  return btoa(String.fromCharCode(...new Uint8Array(sig)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export interface Session { tgId: number; exp: number; }

export async function signSession(payload: Session): Promise<string> {
  const body = btoa(JSON.stringify(payload))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const sig = await hmac(process.env.SESSION_SECRET!, body);
  return `${body}.${sig}`;
}

export async function verifySession(token: string): Promise<Session | null> {
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = await hmac(process.env.SESSION_SECRET!, body);
  if (sig !== expected) return null;
  try {
    const data = JSON.parse(
      atob(body.replace(/-/g, "+").replace(/_/g, "/"))
    ) as Session;
    if (!data.exp || data.exp < Math.floor(Date.now() / 1000)) return null;
    return data;
  } catch {
    return null;
  }
}

export async function getSession(req: Request): Promise<Session | null> {
  const raw = req.headers.get("cookie") ?? "";
  const match = raw.split(/;\s*/).find((c) => c.startsWith("rafi_session="));
  if (!match) return null;
  const token = match.slice("rafi_session=".length);
  return verifySession(token);
}
