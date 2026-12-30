// language: TypeScript, file: app/api/bot/webhook/route.ts
import { NextRequest, NextResponse } from "next/server";
import { redis } from "@/lib/redis";
import { randomBytes } from "crypto";

export const runtime = "nodejs";

const BOT_TOKEN = (process.env.TELEGRAM_BOT_TOKEN ?? "").trim();
const WEBHOOK_SECRET = (process.env.TELEGRAM_WEBHOOK_SECRET ?? "").trim();
const SITE = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "");

const LOGIN_TTL = 60 * 60 * 24; // 24 hours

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

function tryDecode(v: string): string {
  try {
    return decodeURIComponent(v);
  } catch {
    return v;
  }
}

interface ParsedCookie {
  cookie: string;
  netflixIdCount: number;
}

function extractCookies(input: string): ParsedCookie | null {
  const lines = input.split(/\r?\n/);
  const pick = new Map<string, string>();
  const nfIds = new Set<string>();
  const KNOWN = /^(NetflixId|SecureNetflixId|gsid|nfvdid)$/;

  for (const line of lines) {
    // netscape cookie table: domain \t flag \t path \t secure \t exp \t name \t value
    if (line.includes("\t")) {
      const f = line.split("\t");
      if (f.length >= 7) {
        const name = f[5].trim();
        const rawVal = f[6].trim();
        if (KNOWN.test(name) && rawVal) {
          const val = tryDecode(rawVal);
          pick.set(name, val);
          if (name === "NetflixId") nfIds.add(val);
        }
        continue;
      }
    }

    // header format: NetflixId=...; SecureNetflixId=...
    const re = /(?:^|[;\s])(NetflixId|SecureNetflixId|gsid|nfvdid)=([^;\n]+)/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(line))) {
      const name = m[1];
      const val = tryDecode(m[2].trim());
      pick.set(name, val);
      if (name === "NetflixId") nfIds.add(val);
    }
  }

  if (!pick.has("NetflixId")) return null;

  const cookie = Array.from(pick.entries())
    .map(([k, v]) => `${k}=${v}`)
    .join("; ");

  return { cookie, netflixIdCount: nfIds.size };
}

async function getDocumentText(fileId: string): Promise<string | null> {
  try {
    const r1 = await fetch(
      `https://api.telegram.org/bot${BOT_TOKEN}/getFile?file_id=${encodeURIComponent(fileId)}`
    );
    const j1 = await r1.json();
    const filePath: string | undefined = j1?.result?.file_path;
    if (!filePath) return null;
    const r2 = await fetch(`https://api.telegram.org/file/bot${BOT_TOKEN}/${filePath}`);
    if (!r2.ok) return null;
    return await r2.text();
  } catch {
    return null;
  }
}

async function issueLoginLink(chatId: number, tgId: number, cookie: string, note = "") {
  await redis.set(`nf:${tgId}`, cookie);
  const token = randomBytes(24).toString("base64url");
  await redis.set(`login:${token}`, String(tgId), { ex: LOGIN_TTL });
  const url = `${SITE}/api/auth/telegram?t=${token}`;
  const parts = cookie.split(";").length;
  await send(chatId, `cookie saved (${parts} parts)${note}.\nOpen within 24 hours:\n${url}`);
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
  if (!msg) return NextResponse.json({ ok: true });

  const chatId: number = msg.chat.id;
  const tgId: number = msg.from?.id ?? msg.chat.id;

  // ── document (.txt / .log / text mime) ──────────────────────────
  if (msg.document) {
    const doc = msg.document;
    const name = (doc.file_name ?? "").toLowerCase();
    const mime = doc.mime_type ?? "";
    const okType =
      mime.startsWith("text/") ||
      name.endsWith(".txt") ||
      name.endsWith(".log") ||
      name.endsWith(".cookie");

    if (!okType) {
      await send(chatId, "txt file pathao (text/plain)।");
      return NextResponse.json({ ok: true });
    }
    if ((doc.file_size ?? 0) > 500_000) {
      await send(chatId, "file onek boro — choto txt dao।");
      return NextResponse.json({ ok: true });
    }

    const text = await getDocumentText(doc.file_id);
    if (!text) {
      await send(chatId, "file download fail — abar pathao।");
      return NextResponse.json({ ok: true });
    }

    const parsed = extractCookies(text);
    if (!parsed) {
      await send(chatId, "file e NetflixId pai ni। netscape table ba <code>NetflixId=...; SecureNetflixId=...</code> dao।");
      return NextResponse.json({ ok: true });
    }

    const note =
      parsed.netflixIdCount > 1
        ? ` — ${parsed.netflixIdCount} NetflixId found, last used`
        : "";
    await issueLoginLink(chatId, tgId, parsed.cookie, note);
    return NextResponse.json({ ok: true });
  }

  const text = (msg.text ?? "").trim();
  if (!text) return NextResponse.json({ ok: true });

  if (text === "/start" || text === "/help") {
    await send(
      chatId,
      "<b>RAFI-FLIX</b>\n\n" +
        "Cookie dite 4 bhabe paro:\n" +
        "1) <code>/setcookie NetflixId=...; SecureNetflixId=...</code>\n" +
        "2) <code>/setcookie</code> + netscape table paste\n" +
        "3) shudhu dump paste koro (prefix chara o auto dhore nibe)\n" +
        "4) <code>/setcookie</code> pathiye .txt file pathao\n\n" +
        "Bot one-time login link dibe (24 hours TTL)।\n\n" +
        "<code>/status</code> — cookie check\n" +
        "<code>/clearcookie</code> — remove"
    );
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

  if (text === "/setcookie") {
    await send(
      chatId,
      "ekhon cookie dump paste koro (text) ba .txt file pathao।\n" +
        "Format: <code>NetflixId=...; SecureNetflixId=...</code> OR netscape table।"
    );
    return NextResponse.json({ ok: true });
  }

  if (text.startsWith("/setcookie")) {
    const raw = text.slice("/setcookie".length).trim();
    const parsed = extractCookies(raw);
    if (!parsed) {
      await send(
        chatId,
        "bad format — NetflixId pai ni।\n" +
          "<code>/setcookie NetflixId=...; SecureNetflixId=...</code> OR netscape table paste koro।"
      );
      return NextResponse.json({ ok: true });
    }
    const note =
      parsed.netflixIdCount > 1
        ? ` — ${parsed.netflixIdCount} NetflixId found, last used`
        : "";
    await issueLoginLink(chatId, tgId, parsed.cookie, note);
    return NextResponse.json({ ok: true });
  }

  // ── auto-detect: /setcookie chara dump paste ─────────────────────
  if (/NetflixId/i.test(text)) {
    const parsed = extractCookies(text);
    if (parsed) {
      const note =
        parsed.netflixIdCount > 1
          ? ` — ${parsed.netflixIdCount} NetflixId found, last used`
          : "";
      await issueLoginLink(chatId, tgId, parsed.cookie, note);
      return NextResponse.json({ ok: true });
    }
    await send(
      chatId,
      "NetflixId dekhechi kintu parse korte parlam na — netscape table (tab-separated) hishebe paste koro ba .txt pathao।"
    );
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ ok: true });
}
