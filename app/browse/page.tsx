// language: TypeScript, file: app/browse/page.tsx
import { getGlobalCookie, fetchNetflixBrowse } from "@/lib/nf";
import { parseCatalog, parseProfiles, CatalogItem } from "@/lib/nf-catalog";
import catalogFallback from "@/data/catalog.json";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Row from "@/components/Row";

export const dynamic = "force-dynamic";

function Setup() {
  return (
    <main className="min-h-screen flex items-center justify-center px-6 bg-nf-black">
      <div className="max-w-md w-full text-center space-y-4">
        <h1 className="text-5xl font-black text-nf-red">RAFI-FLIX</h1>
        <p className="text-neutral-300">
          kono cookie set nei. Telegram bot ke{" "}
          <code className="bg-neutral-800 px-2 py-0.5 rounded">/setcookie</code> pathao।
        </p>
      </div>
    </main>
  );
}

export default async function BrowsePage() {
  const cookie = await getGlobalCookie();
  if (!cookie) return <Setup />;

  let items: CatalogItem[] = [];
  let profiles: string[] = [];

  try {
    const { html } = await fetchNetflixBrowse(null);
    items = parseCatalog(html);
    profiles = parseProfiles(html);
  } catch {}

  let usedFallback = false;
  if (items.length === 0) {
    usedFallback = true;
    items = catalogFallback.map((c) => ({
      id: c.id,
      title: c.title,
      year: c.year,
      rating: c.rating,
      genres: c.genres,
      poster: c.poster,
      banner: c.banner,
      synopsis: c.synopsis,
    }));
  }

  const profileName = profiles[0] ?? "Profile";
  const featured = items[0];

  const rows: { title: string; items: CatalogItem[] }[] = [];
  for (let i = 0; i < items.length; i += 12) {
    rows.push({
      title: i === 0 ? "Top Picks" : `More to Watch — ${i / 12 + 1}`,
      items: items.slice(i, i + 12),
    });
  }

  return (
    <div className="min-h-screen bg-nf-black">
      <Navbar profile={profileName} />

      {usedFallback && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-yellow-900/95 text-yellow-100 text-xs px-4 py-2 rounded shadow">
          NF scrape empty — demo catalog dekhacche. cookie/profile check koro।
        </div>
      )}

      {featured && <Hero item={featured} />}

      <div className="relative z-10 -mt-16 md:-mt-20 space-y-4 pb-20">
        {rows.map((r) => (
          <Row key={r.title} title={r.title} items={r.items} />
        ))}
      </div>
    </div>
  );
}
