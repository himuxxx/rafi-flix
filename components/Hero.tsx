// language: TypeScript, file: components/Hero.tsx
import Image from "next/image";
import Link from "next/link";

interface Item {
  id: string; title: string; year: number; rating: number;
  genres: string[]; poster: string; banner: string; synopsis: string;
}

export default function Hero({ item }: { item: Item }) {
  return (
    <section className="relative h-[85vh] w-full">
      <Image
        src={`https://image.tmdb.org/t/p/original${item.banner}`}
        alt={item.title}
        fill
        priority
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-nf-black via-nf-black/30 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-transparent" />

      <div className="absolute bottom-32 left-12 max-w-2xl">
        <h2 className="text-7xl font-black mb-4 drop-shadow-2xl">{item.title}</h2>
        <p className="text-sm text-neutral-300 mb-3">
          {item.year} · ★ {item.rating} · {item.genres.join(" · ")}
        </p>
        <p className="text-base text-neutral-200 mb-6 leading-relaxed">{item.synopsis}</p>
        <Link
          href={`/title/${item.id}`}
          className="inline-block bg-white text-black font-bold px-8 py-3 rounded hover:bg-neutral-200 transition"
        >
          ▶ Play
        </Link>
      </div>
    </section>
  );
}
