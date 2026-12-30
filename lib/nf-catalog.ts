// language: TypeScript, file: lib/nf-catalog.ts
export interface CatalogItem {
  id: string;
  title: string;
  year?: number;
  rating?: number;
  genres: string[];
  poster: string;
  banner: string;
  synopsis: string;
}

function decodeEscapes(s: string): string {
  return s
    .replace(/\\x([0-9a-fA-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/\\\//g, "/")
    .replace(/\\"/g, '"')
    .replace(/\\n/g, "\n");
}

function normImg(u: string): string {
  return u.replace(/\\\//g, "/").replace(/\\u002F/gi, "/");
}

export function parseProfiles(html: string): string[] {
  const names = new Set<string>();
  const re = /"profileName"\s*:\s*"((?:\\.|[^"\\])*)"/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    const n = decodeEscapes(m[1]).trim();
    if (n) names.add(n);
  }
  return Array.from(names);
}

function extractImg(slice: string, key: string): string {
  const reStr = new RegExp(`"${key}"\\s*:\\s*"(https?:\\\\?\\/\\\\?\\/[^"]+)"`);
  const a = slice.match(reStr);
  if (a) return normImg(a[1]);

  const reArr = new RegExp(
    `"${key}"\\s*:\\s*\\[[^\\]]*?"url"\\s*:\\s*"(https?:\\\\?\\/\\\\?\\/[^"]+)"`
  );
  const b = slice.match(reArr);
  if (b) return normImg(b[1]);

  return "";
}

export function parseCatalog(html: string): CatalogItem[] {
  const out = new Map<string, CatalogItem>();
  const matches = Array.from(html.matchAll(/"videoId"\s*:\s*(\d+)/g));

  for (let i = 0; i < matches.length; i++) {
    const m = matches[i];
    const id = m[1];
    if (out.has(id)) continue;

    const idx = m.index ?? 0;
    const nextIdx = i + 1 < matches.length ? matches[i + 1].index ?? html.length : html.length;
    const forward = html.slice(idx, Math.min(nextIdx, idx + 5000));
    const backward = html.slice(Math.max(0, idx - 800), idx);

    const titleM =
      forward.match(/"title"\s*:\s*"((?:\\.|[^"\\])*)"/) ??
      backward.match(/"title"\s*:\s*"((?:\\.|[^"\\])*)"/);
    if (!titleM) continue;

    const title = decodeEscapes(titleM[1]).trim();
    if (!title || title.length > 140) continue;
    if (/^(home|tv shows|movies|my list|new & popular|play something)$/i.test(title)) continue;

    const synM =
      forward.match(/"synopsis"\s*:\s*"((?:\\.|[^"\\])*)"/) ??
      backward.match(/"synopsis"\s*:\s*"((?:\\.|[^"\\])*)"/);
    const synopsis = synM ? decodeEscapes(synM[1]) : "";

    const boxart =
      extractImg(forward, "boxart") ||
      extractImg(backward, "boxart") ||
      extractImg(forward, "artwork") ||
      (forward.match(/https?:\\?\/\\?\/[^"\s]+?AAAAB[^"\s]*/) ?? [""])[0];
    const storyart =
      extractImg(forward, "storyart") ||
      extractImg(backward, "storyart") ||
      boxart;

    if (!boxart) continue;

    out.set(id, {
      id,
      title,
      genres: [],
      poster: normImg(boxart),
      banner: normImg(storyart),
      synopsis,
    });
    if (out.size >= 40) break;
  }

  return Array.from(out.values());
}
