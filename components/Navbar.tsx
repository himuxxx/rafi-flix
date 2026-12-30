// language: TypeScript, file: components/Navbar.tsx
"use client";

import { useRouter } from "next/navigation";

export default function Navbar({ profile }: { profile: string }) {
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-4 bg-gradient-to-b from-black/80 to-transparent">
      <h1 className="text-2xl font-black text-nf-red tracking-tight">RAFI-FLIX</h1>
      <div className="flex items-center gap-4 text-sm">
        <span className="text-neutral-300">{profile}</span>
        <button onClick={logout} className="px-3 py-1 border border-neutral-600 rounded hover:bg-neutral-800">
          Sign out
        </button>
      </div>
    </nav>
  );
}
