// language: TypeScript, file: components/Card.tsx
import Link from "next/link";

interface Item {
  id: string; title: string; year?: number; rating?: number;
  genres: string[]; poster: string; banner: string; synopsis: string;
}

function imgSrc(p: string): string {
  if (!p) return "";
  if (p.startsWith("http")) return p;
  return `https://image.tmdb.org/t/p/w500${p}`;
}

export default function Card({ item }: { item: Item }) {
  return (
    <Link
      href={`/title/${item.id}`}
      className="relative flex-shrink-0 w-44 aspect-[2/3] rounded overflow-hidden group hover:scale-105 transition-transform duration-200 bg-neutral-900"
    >
      <img
        src={imgSrc(item.poster)}
        alt={item.title}
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="absolute bottom-2 left-2 right-2">
          <p className="text-xs font-bold truncate">{item.title}</p>
          {item.rating ? <p className="text-[10px] text-neutral-300">★ {item.rating}</p> : null}
        </div>
      </div>
    </Link>
  );
}
