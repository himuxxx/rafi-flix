// language: TypeScript, file: app/watch/[id]/page.tsx
import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchNetflixBrowse } from "@/lib/nf";
import { parseCatalog } from "@/lib/nf-catalog";
import catalogFallback from "@/data/catalog.json";

export const dynamic = "force-dynamic";

export default async function WatchPage({ params }: { params: { id: string } }) {
  let item: any = null;
  try {
    const { html } = await fetchNetflixBrowse(null);
    item = parseCatalog(html).find((c) => c.id === params.id) ?? null;
  } catch {}
  if (!item) item = catalogFallback.find((c) => c.id === params.id) ?? null;
  if (!item) notFound();

  const numeric = /^\d+$/.test(item.id);
  const playUrl = numeric
    ? `https://www.netflix.com/watch/${item.id}`
    : `https://www.netflix.com/search?q=${encodeURIComponent(item.title)}`;

  return (
    <main className="min-h-screen bg-black flex items-center justify-center px-6">
      <div className="max-w-xl text-center space-y-4">
        <h1 className="text-3xl font-black">{item.title}</h1>
        <p className="text-neutral-300 text-sm leading-relaxed">
          Netflix stream Widevine DRM diye protected. Cookie diye account auth hoy, kintu video decrypt/stream korte DRM license lage — tai ei web clone theke direct play possible na.
        </p>
        <div className="flex gap-3 justify-center">
          <a
            href={playUrl}
            target="_blank"
            rel="noreferrer"
            className="bg-white text-black font-bold px-6 py-3 rounded hover:bg-neutral-200"
          >
            ▶ Open on Netflix
          </a>
          <Link href="/browse" className="border border-neutral-600 px-6 py-3 rounded hover:bg-neutral-800">
            Back
          </Link>
        </div>
      </div>
    </main>
  );
}
