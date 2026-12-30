// language: TypeScript, file: components/Hero.tsx
import Link from "next/link";
import type { CatalogItem } from "@/lib/nf-catalog";

function imgSrc(p: string): string {
  if (!p) return "";
  if (p.startsWith("http")) return p;
  return `https://image.tmdb.org/t/p/original${p}`;
}

export default function Hero({ item }: { item: CatalogItem }) {
  const bg = imgSrc(item.banner || item.poster);
  const isScraped = item.banner?.startsWith("http");

  return (
    <section className="relative h-[72vh] min-h-[460px] max-h-[820px] w-full overflow-hidden">
      {bg ? (
        isScraped ? (
          <img src={bg} alt={item.title} className="absolute inset-0 w-full h-full object-cover object-center" />
        ) : (
          <>
            <img src={bg} alt="" className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-50" />
            <img src={bg} alt={item.title} className="absolute inset-0 w-full h-full object-cover object-center opacity-80" />
          </>
        )
      ) : (
        <div className="absolute inset-0 bg-neutral-900" />
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-nf-black via-nf-black/50 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/40 to-transparent" />

      <div className="absolute bottom-24 left-6 md:left-12 max-w-xl pr-6">
        <p className="text-xs uppercase tracking-widest text-neutral-400 mb-2">Featured</p>
        <h2 className="text-4xl md:text-6xl font-black leading-tight mb-3 drop-shadow-2xl line-clamp-3">
          {item.title}
        </h2>

        {(item.year || item.rating || item.genres.length > 0) && (
          <p className="text-sm text-neutral-300 mb-3 flex flex-wrap gap-x-3 gap-y-1">
            {item.year ? <span>{item.year}</span> : null}
            {item.rating ? <span>★ {item.rating}</span> : null}
            {item.genres.length ? <span>{item.genres.join(" · ")}</span> : null}
          </p>
        )}

        {item.synopsis ? (
          <p className="text-sm md:text-base text-neutral-200 mb-6 leading-relaxed line-clamp-4">
            {item.synopsis}
          </p>
        ) : null}

        <div className="flex gap-3">
          <Link
            href={`/title/${item.id}`}
            className="inline-flex items-center gap-2 bg-white text-black font-bold px-6 py-2.5 rounded hover:bg-neutral-200 transition"
          >
            ▶ Details
          </Link>
          <Link
            href={`/watch/${item.id}`}
            className="inline-flex items-center gap-2 bg-neutral-800/80 text-white font-semibold px-6 py-2.5 rounded hover:bg-neutral-700 transition"
          >
            Watch
          </Link>
        </div>
      </div>
    </section>
  );
}
