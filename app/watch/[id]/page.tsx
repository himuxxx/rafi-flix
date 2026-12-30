// language: TypeScript, file: app/watch/[id]/page.tsx
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import catalog from "@/data/catalog.json";
import { verifySession } from "@/lib/session";

export default async function WatchPage({ params }: { params: { id: string } }) {
  const token = cookies().get("rafi_session")?.value;
  const session = token ? await verifySession(token) : null;
  if (!session) redirect("/login");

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
