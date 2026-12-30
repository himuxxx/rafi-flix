// language: TypeScript, file: components/Navbar.tsx
export default function Navbar({ profile }: { profile: string }) {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-12 py-4 bg-gradient-to-b from-black/95 via-black/60 to-transparent">
      <h1 className="text-2xl md:text-3xl font-black text-nf-red tracking-tight">RAFI-FLIX</h1>
      <div className="flex items-center gap-3 text-sm">
        <span className="text-neutral-200 truncate max-w-[180px]">{profile}</span>
        <div className="w-8 h-8 rounded bg-neutral-800 border border-neutral-600 flex items-center justify-center text-xs font-bold">
          {profile.slice(0, 1).toUpperCase()}
        </div>
      </div>
    </nav>
  );
}
