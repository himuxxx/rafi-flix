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
    <main className="min-h-screen bg-nf-black flex items-center justify-center px-6 py-24">
      <div className="max-w-xl w-full text-center space-y-5">
        <p className="text-xs uppercase tracking-widest text-neutral-500">Now Playing</p>
        <h1 className="text-4xl md:text-5xl font-black leading-tight">{item.title}</h1>

        <div className="bg-neutral-900/80 border border-neutral-800 rounded-lg p-5 text-left text-sm text-neutral-300 space-y-2">
          <p>
            <b className="text-white">keno direct play hoy na?</b> Netflix stream Widevine DRM দিয়ে
            এনক্রিপ্টেড। কুকি দিয়ে অ্যাকাউন্ট অথেন্টিকেট হয়, কিন্তু ভিডিও ডিক্রিপ্ট করতে DRM
            লাইসেন্স + CDM লাগে — Vercel-এর ওয়েব অ্যাপ থেকে সেটা সম্ভব না।
          </p>
          <p>
            তাই এই বাটন আসল Netflix-এর watch page খুলবে (ওখানে কুকি/লগইন থাকলে ভিডিও চলবে)।
          </p>
        </div>

        <div className="flex flex-wrap gap-3 justify-center">
          <a
            href={playUrl}
            target="_blank"
            rel="noreferrer"
            className="bg-white text-black font-bold px-6 py-2.5 rounded hover:bg-neutral-200 transition"
          >
            ▶ Open on Netflix
          </a>
          <Link
            href={`/title/${item.id}`}
            className="border border-neutral-600 px-6 py-2.5 rounded hover:bg-neutral-800 transition"
          >
            Back
          </Link>
        </div>
      </div>
    </main>
  );
}
