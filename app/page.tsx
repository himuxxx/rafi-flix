// language: TypeScript, file: app/page.tsx
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { headers } from "next/headers";

export default async function Home() {
  const h = headers();
  const cookie = h.get("cookie") ?? "";
  const token = cookie.split(/;\s*/).find((c) => c.startsWith("rafi_session="))?.slice(14);
  const s = token ? await getSession(new Request("http://x", { headers: { cookie } })) : null;
  redirect(s ? "/browse" : "/login");
}
