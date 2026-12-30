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

  const bg = imgSrc(item.banner || item.poster);

  return (
    <main className="min-h-screen bg-nf-black">
      <div className="relative h-[75vh] min-h-[480px] w-full overflow-hidden">
        {bg ? (
          <img src={bg} alt={item.title} className="absolute inset-0 w-full h-full object-cover object-center opacity-70" />
        ) : (
          <div className="absolute inset-0 bg-neutral-900" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-nf-black via-nf-black/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/30 to-transparent" />

        <div className="absolute bottom-16 left-6 md:left-12 max-w-2xl pr-6">
          <h1 className="text-4xl md:text-6xl font-black leading-tight mb-3">{item.title}</h1>

          {(item.year || item.rating || item.genres?.length > 0) && (
            <p className="text-sm text-neutral-300 mb-3 flex flex-wrap gap-x-3 gap-y-1">
              {item.year ? <span>{item.year}</span> : null}
              {item.rating ? <span>★ {item.rating}</span> : null}
              {item.genres?.length ? <span>{item.genres.join(" · ")}</span> : null}
            </p>
          )}

          {item.synopsis ? (
            <p className="text-sm md:text-base text-neutral-200 mb-6 leading-relaxed">{item.synopsis}</p>
          ) : null}

          <div className="flex flex-wrap gap-3">
            <Link
              href={`/watch/${item.id}`}
              className="inline-flex items-center gap-2 bg-white text-black font-bold px-6 py-2.5 rounded hover:bg-neutral-200 transition"
            >
              ▶ Play
            </Link>
            <Link
              href="/browse"
              className="inline-flex items-center gap-2 border border-neutral-500 text-neutral-100 px-6 py-2.5 rounded hover:bg-neutral-800 transition"
            >
              Back
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
