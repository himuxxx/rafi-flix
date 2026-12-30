// language: TypeScript, file: app/browse/page.tsx
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { nfFetch } from "@/lib/nf";
import catalog from "@/data/catalog.json";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Row from "@/components/Row";

export const dynamic = "force-dynamic";

export default async function BrowsePage() {
  const req = new Request("http://x", { headers: await import("next/headers").then(h => h.headers()) });
  const session = await getSession(req);
  if (!session) redirect("/login");

  // pull profile name from NF (best-effort; falls back if cookie dead)
  let profileName = "Guest";
  try {
    const r = await nfFetch(session.tgId, "/account/membership");
    if (r.ok) {
      const html = await r.text();
      const m = html.match(/profileName["']?\s*[:=]\s*["']([^"']+)/i);
      if (m) profileName = m[1];
    }
  } catch {}

  const featured = catalog[0];
  const rows = [
    { title: "Trending Now", items: catalog.slice(0, 8) },
    { title: "Sci-Fi & Fantasy", items: catalog.filter((c) => c.genres.includes("Sci-Fi") || c.genres.includes("Fantasy")) },
    { title: "Crime & Thriller", items: catalog.filter((c) => c.genres.includes("Crime") || c.genres.includes("Thriller")) },
  ];

  return (
    <div className="min-h-screen bg-nf-black">
      <Navbar profile={profileName} />
      <Hero item={featured} />
      <div className="relative -mt-32 z-10 space-y-8 pb-16">
        {rows.map((r) => <Row key={r.title} title={r.title} items={r.items} />)}
      </div>
    </div>
  );
}
