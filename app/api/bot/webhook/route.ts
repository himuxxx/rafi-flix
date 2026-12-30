// language: TypeScript, file: app/api/bot/webhook/route.ts
import { NextRequest, NextResponse } from "next/server";
import { redis } from "@/lib/redis";
import { randomBytes } from "crypto";

export const runtime = "nodejs";

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN ?? "";
const WEBHOOK_SECRET = process.env.TELEGRAM_WEBHOOK_SECRET ?? "";
const SITE = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "");

async function send(chatId: number, text: string) {
  await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML", disable_web_page_preview: true }),
  });
}

export async function POST(req: NextRequest) {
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
        "Bot replies with a one-time login link (5 min TTL).\n\n" +
        "<code>/status</code> — check your saved cookie\n" +
        "<code>/clearcookie</code> — remove saved cookie"
    );
    return NextResponse.json({ ok: true });
  }

  if (text.startsWith("/setcookie")) {
    const cookie = text.slice("/setcookie".length).trim();
    if (!cookie || !/NetflixId=/.test(cookie)) {
      await send(chatId, "bad format — need <code>NetflixId=...; SecureNetflixId=...</code>");
      return NextResponse.json({ ok: true });
    }

    await redis.set(`nf:${tgId}`, cookie);

    const token = randomBytes(24).toString("base64url");
    await redis.set(`login:${token}`, String(tgId), { ex: 300 });

    const url = `${SITE}/api/auth/telegram?t=${token}`;
    await send(chatId, `cookie saved.\nOpen within 5 min:\n${url}`);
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
