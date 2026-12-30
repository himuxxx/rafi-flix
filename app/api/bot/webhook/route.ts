// language: TypeScript, file: app/api/bot/webhook/route.ts
import { NextRequest, NextResponse } from "next/server";
import { redis } from "@/lib/redis";
import { randomBytes } from "crypto";

export const runtime = "nodejs";

const BOT_TOKEN = (process.env.TELEGRAM_BOT_TOKEN ?? "").trim();
const WEBHOOK_SECRET = (process.env.TELEGRAM_WEBHOOK_SECRET ?? "").trim();
const SITE = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "");

async function send(chatId: number, text: string) {
  if (!BOT_TOKEN) return;
  await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "HTML",
      disable_web_page_preview: true,
    }),
  });
}

function parseCookieInput(raw: string): string | null {
  const text = raw.trim();
  if (!text) return null;

  // 1) already header format: NetflixId=...; SecureNetflixId=...
  if (/NetflixId\s*=/.test(text)) {
    return text.replace(/\s*;\s*/g, "; ").trim();
  }

  // 2) netscape cookie table:
  //    domain \t flag \t path \t secure \t expiry \t name \t value
  const rows = text.split(/\r?\n/).filter((l) => l.includes("\t"));
  const pick = new Map<string, string>();

  for (const line of rows) {
    const f = line.split("\t");
    if (f.length < 7) continue;
    const name = f[5].trim();
    let value = f[6].trim();
    if (!name || !value) continue;
    if (!/^(NetflixId|SecureNetflixId|gsid|nfvdid)$/.test(name)) continue;
    try {
      value = decodeURIComponent(value);
    } catch {
      // leave value as-is if decode fails
    }
    pick.set(name, value);
  }

  if (!pick.has("NetflixId")) return null;

  return Array.from(pick.entries())
    .map(([k, v]) => `${k}=${v}`)
    .join("; ");
}

export async function POST(req: NextRequest) {
  if (!WEBHOOK_SECRET) {
    return NextResponse.json({ ok: false, error: "no_secret_configured" }, { status: 500 });
  }
  if (req.headers.get("x-telegram-bot-api-secret-token") !== WEBHOOK_SECRET) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const update = await req.json();
  const msg = update?.message;
  if (!msg?.text) return NextResponse.json({ ok: true });

  const chatId: number = msg.chat.id;
  const tgId: number = msg.from.id;
  const text: string = msg.text.trim();

  if (text === "/start" || text === "/help") {
    await send(
      chatId,
      "<b>RAFI-FLIX</b>\n\n" +
        "Send <code>/setcookie NetflixId=...; SecureNetflixId=...</code>\n" +
        "OR paste a Netscape cookie dump (tab-separated) right after <code>/setcookie</code>.\n\n" +
        "Bot replies with a one-time login link (5 min TTL).\n\n" +
        "<code>/status</code> — check your saved cookie\n" +
        "<code>/clearcookie</code> — remove saved cookie"
    );
    return NextResponse.json({ ok: true });
  }

  if (text.startsWith("/setcookie")) {
    const raw = text.slice("/setcookie".length).trim();
    const cookie = parseCookieInput(raw);

    if (!cookie) {
      await send(
        chatId,
        "bad format — NetflixId pai ni.\n" +
          "Either <code>/setcookie NetflixId=...; SecureNetflixId=...</code>\n" +
          "or paste the full netscape cookie table after <code>/setcookie</code>."
      );
      return NextResponse.json({ ok: true });
    }

    await redis.set(`nf:${tgId}`, cookie);

    const token = randomBytes(24).toString("base64url");
    await redis.set(`login:${token}`, String(tgId), { ex: 300 });

    const url = `${SITE}/api/auth/telegram?t=${token}`;
    const parts = cookie.split(";").length;
    await send(chatId, `cookie saved (${parts} parts).\nOpen within 5 min:\n${url}`);
    return NextResponse.json({ ok: true });
  }

  if (text === "/status") {
    const has = await redis.get<string>(`nf:${tgId}`);
    await send(chatId, has ? "cookie: saved ✅" : "cookie: none ❌ — send /setcookie");
    return NextResponse.json({ ok: true });
  }

  if (text === "/clearcookie") {
    await redis.del(`nf:${tgId}`);
    await send(chatId, "cookie cleared.");
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ ok: true });
}
