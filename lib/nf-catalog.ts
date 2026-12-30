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

export function parseCatalog(html: string): CatalogItem[] {
  const out = new Map<string, CatalogItem>();
  const re = /"videoId"\s*:\s*(\d+)/g;
  let m: RegExpExecArray | null;

  while ((m = re.exec(html))) {
    const id = m[1];
    if (out.has(id)) continue;

    const start = Math.max(0, m.index - 3000);
    const end = Math.min(html.length, m.index + 3000);
    const win = html.slice(start, end);

    const titleM = win.match(/"title"\s*:\s*"((?:\\.|[^"\\])*)"/);
    if (!titleM) continue;
    const title = decodeEscapes(titleM[1]).trim();
    if (!title) continue;

    const synM = win.match(/"synopsis"\s*:\s*"((?:\\.|[^"\\])*)"/);
    const synopsis = synM ? decodeEscapes(synM[1]) : "";

    const imgs = Array.from(
      win.matchAll(/https?:\\?\/\\?\/[^"\s]+?\.(?:jpg|jpeg|png|webp)(?:\?[^"\s]*)?/g)
    ).map((x) => normImg(x[0]));
    const uniq = Array.from(new Set(imgs));
    const poster = uniq[0] ?? "";
    const banner = uniq[1] ?? poster;

    out.set(id, { id, title, genres: [], poster, banner, synopsis });
    if (out.size >= 40) break;
  }

  return Array.from(out.values());
}
