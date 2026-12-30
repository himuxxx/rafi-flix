// language: TypeScript, file: app/watch/[id]/page.tsx
import { notFound, redirect } from "next/navigation";
import catalog from "@/data/catalog.json";
import { getSession } from "@/lib/session";
import { headers } from "next/headers";

export default async function WatchPage({ params }: { params: { id: string } }) {
  const h = await headers();
  const cookie = h.get("cookie") ?? "";
  const s = await getSession(new Request("http://x", { headers: { cookie } }));
  if (!s) redirect("/login");

  const item = catalog.find((c) => c.id === params.id);
  if (!item) notFound();

  return (
    <main className="min-h-screen bg-black flex items-center justify-center">
      <video
        controls
        autoPlay
        className="w-full max-w-6xl aspect-video bg-black"
        src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
      />
    </main>
  );
}
