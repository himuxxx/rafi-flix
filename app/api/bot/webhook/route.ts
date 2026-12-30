// language: TypeScript, file: app/api/bot/webhook/route.ts
import { NextRequest, NextResponse } from "next/server";
import { redis } from "@/lib/redis";
import { setGlobalCookie, getGlobalCookie } from "@/lib/nf";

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

function tryDecode(v: string): string {
  try { return decodeURIComponent(v); } catch { return v; }
}

interface ParsedCookie { cookie: string; netflixIdCount: number; }

function extractCookies(input: string): ParsedCookie | null {
  const lines = input.split(/\r?\n/);
  const pick = new Map<string, string>();
  const nfIds = new Set<string>();
  const KNOWN = /^(NetflixId|SecureNetflixId|gsid|nfvdid)$/;

  for (const line of lines) {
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

  return {
    cookie: Array.from(pick.entries()).map(([k, v]) => `${k}=${v}`).join("; "),
    netflixIdCount: nfIds.size,
  };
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

async function saveAndReply(chatId: number, tgId: number, cookie: string, note = "") {
  await redis.set(`nf:${tgId}`, cookie);
  await setGlobalCookie(cookie);

  const parts = cookie.split(";").length;
  await send(
    chatId,
    `cookie saved (${parts} parts)${note}.\n` +
      `<b>Site live:</b> ${SITE}/browse\n` +
      `Sob browser theke direct khulbe — kono link lagbe na.`
  );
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

    const note = parsed.netflixIdCount > 1 ? ` — ${parsed.netflixIdCount} NetflixId found, last used` : "";
    await saveAndReply(chatId, tgId, parsed.cookie, note);
    return NextResponse.json({ ok: true });
  }

  const text = (msg.text ?? "").trim();
  if (!text) return NextResponse.json({ ok: true });

  if (text === "/start" || text === "/help") {
    await send(
      chatId,
      "<b>RAFI-FLIX</b>\n\n" +
        "Cookie dite 3 bhabe paro:\n" +
        "1) <code>/setcookie NetflixId=...; SecureNetflixId=...</code>\n" +
        "2) <code>/setcookie</code> + netscape table paste\n" +
        "3) shudhu dump paste koro (auto detect)\n" +
        "4) <code>/setcookie</code> pathiye .txt file pathao\n\n" +
        "Cookie global save hobe — <b>sob browser</b> theke site live.\n\n" +
        "<code>/status</code> — cookie check\n" +
        "<code>/clearcookie</code> — remove"
    );
    return NextResponse.json({ ok: true });
  }

  if (text === "/status") {
    const g = await getGlobalCookie();
    await send(chatId, g ? "global cookie: saved ✅" : "global cookie: none ❌ — /setcookie dao");
    return NextResponse.json({ ok: true });
  }

  if (text === "/clearcookie") {
    await redis.del(`nf:${tgId}`);
    await redis.del("global:nf");
    await send(chatId, "global + user cookie cleared.");
    return NextResponse.json({ ok: true });
  }

  if (text === "/setcookie") {
    await send(chatId, "ekhon cookie dump paste koro (text) ba .txt file pathao।\nFormat: <code>NetflixId=...; SecureNetflixId=...</code> OR netscape table।");
    return NextResponse.json({ ok: true });
  }

  if (text.startsWith("/setcookie")) {
    const raw = text.slice("/setcookie".length).trim();
    const parsed = extractCookies(raw);
    if (!parsed) {
      await send(chatId, "bad format — NetflixId pai ni।\n<code>/setcookie NetflixId=...; SecureNetflixId=...</code> OR netscape table paste koro।");
      return NextResponse.json({ ok: true });
    }
    const note = parsed.netflixIdCount > 1 ? ` — ${parsed.netflixIdCount} NetflixId found, last used` : "";
    await saveAndReply(chatId, tgId, parsed.cookie, note);
    return NextResponse.json({ ok: true });
  }

  if (/NetflixId/i.test(text)) {
    const parsed = extractCookies(text);
    if (parsed) {
      const note = parsed.netflixIdCount > 1 ? ` — ${parsed.netflixIdCount} NetflixId found, last used` : "";
      await saveAndReply(chatId, tgId, parsed.cookie, note);
      return NextResponse.json({ ok: true });
    }
    await send(chatId, "NetflixId dekhechi kintu parse korte parlam na — netscape table (tab-separated) paste koro ba .txt pathao।");
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ ok: true });
}
