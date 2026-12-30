// language: TypeScript, file: components/Card.tsx
import Image from "next/image";
import Link from "next/link";

interface Item {
  id: string; title: string; year: number; rating: number;
  genres: string[]; poster: string; banner: string; synopsis: string;
}

export default function Card({ item }: { item: Item }) {
  return (
    <Link
      href={`/title/${item.id}`}
      className="relative flex-shrink-0 w-44 aspect-[2/3] rounded overflow-hidden group hover:scale-105 transition-transform duration-200"
    >
      <Image
        src={`https://image.tmdb.org/t/p/w500${item.poster}`}
        alt={item.title}
        fill
        sizes="176px"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="absolute bottom-2 left-2 right-2">
          <p className="text-xs font-bold truncate">{item.title}</p>
          <p className="text-[10px] text-neutral-300">★ {item.rating}</p>
        </div>
      </div>
    </Link>
  );
}
