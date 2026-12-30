// language: TypeScript, file: app/page.tsx
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifySession } from "@/lib/session";

export default async function Home() {
  const token = cookies().get("rafi_session")?.value;
  const session = token ? await verifySession(token) : null;
  redirect(session ? "/browse" : "/login");
}
