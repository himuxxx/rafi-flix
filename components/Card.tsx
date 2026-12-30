// language: TypeScript, file: components/Card.tsx
import Link from "next/link";
import type { CatalogItem } from "@/lib/nf-catalog";

function imgSrc(p: string): string {
  if (!p) return "";
  if (p.startsWith("http")) return p;
  return `https://image.tmdb.org/t/p/w500${p}`;
}

export default function Card({ item }: { item: CatalogItem }) {
  return (
    <Link
      href={`/title/${item.id}`}
      className="relative flex-shrink-0 w-36 md:w-44 aspect-[2/3] rounded-md overflow-hidden group hover:scale-105 hover:z-20 transition-transform duration-200 bg-neutral-900 shadow-lg"
    >
      <img
        src={imgSrc(item.poster)}
        alt={item.title}
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="absolute bottom-2 left-2 right-2">
          <p className="text-xs font-bold truncate">{item.title}</p>
          {item.rating ? <p className="text-[10px] text-neutral-300">★ {item.rating}</p> : null}
        </div>
      </div>
    </Link>
  );
}
