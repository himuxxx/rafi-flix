// language: TypeScript, file: app/title/[id]/page.tsx
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import catalog from "@/data/catalog.json";
import { getSession } from "@/lib/session";
import { headers } from "next/headers";

export default async function TitlePage({ params }: { params: { id: string } }) {
  const h = await headers();
  const cookie = h.get("cookie") ?? "";
  const s = await getSession(new Request("http://x", { headers: { cookie } }));
  if (!s) redirect("/login");

  const item = catalog.find((c) => c.id === params.id);
  if (!item) notFound();

  return (
    <main className="min-h-screen bg-nf-black">
      <div className="relative h-[70vh] w-full">
        <Image
          src={`https://image.tmdb.org/t/p/original${item.banner}`}
          alt={item.title}
          fill
          className="object-cover opacity-60"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-nf-black via-nf-black/40 to-transparent" />
        <div className="absolute bottom-12 left-12 max-w-2xl">
          <h1 className="text-6xl font-black mb-4">{item.title}</h1>
          <p className="text-sm text-neutral-300 mb-4">
            {item.year} · ★ {item.rating} · {item.genres.join(" · ")}
          </p>
          <p className="text-neutral-200 mb-6">{item.synopsis}</p>
          <Link
            href={`/watch/${item.id}`}
            className="inline-block bg-white text-black font-bold px-8 py-3 rounded hover:bg-neutral-200"
          >
            ▶ Play
          </Link>
        </div>
      </div>
    </main>
  );
}
