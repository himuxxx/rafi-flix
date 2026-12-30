// language: TypeScript, file: app/title/[id]/page.tsx
import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchNetflixBrowse } from "@/lib/nf";
import { parseCatalog } from "@/lib/nf-catalog";
import catalogFallback from "@/data/catalog.json";

export const dynamic = "force-dynamic";

function imgSrc(p: string): string {
  if (!p) return "";
  if (p.startsWith("http")) return p;
  return `https://image.tmdb.org/t/p/original${p}`;
}

export default async function TitlePage({ params }: { params: { id: string } }) {
  let item: any = null;

  try {
    const { html } = await fetchNetflixBrowse(null);
    item = parseCatalog(html).find((c) => c.id === params.id) ?? null;
  } catch {}

  if (!item) {
    item = catalogFallback.find((c) => c.id === params.id) ?? null;
  }
  if (!item) notFound();

  const numeric = /^\d+$/.test(item.id);
  const playUrl = numeric
    ? `https://www.netflix.com/watch/${item.id}`
    : `https://www.netflix.com/search?q=${encodeURIComponent(item.title)}`;

  return (
    <main className="min-h-screen bg-nf-black">
      <div className="relative h-[70vh] w-full">
        <img src={imgSrc(item.banner || item.poster)} alt={item.title} className="absolute inset-0 w-full h-full object-cover opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-t from-nf-black via-nf-black/40 to-transparent" />
        <div className="absolute bottom-12 left-12 max-w-2xl">
          <h1 className="text-6xl font-black mb-4">{item.title}</h1>
          <p className="text-sm text-neutral-300 mb-4">
            {item.year ? `${item.year} · ` : ""}
            {item.rating ? `★ ${item.rating} · ` : ""}
            {(item.genres ?? []).join(" · ")}
          </p>
          <p className="text-neutral-200 mb-6">{item.synopsis}</p>
          <div className="flex gap-3">
            <a
              href={playUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-block bg-white text-black font-bold px-8 py-3 rounded hover:bg-neutral-200"
            >
              ▶ Play on Netflix
            </a>
            <Link href="/browse" className="inline-block border border-neutral-600 px-6 py-3 rounded hover:bg-neutral-800">
              Back
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
