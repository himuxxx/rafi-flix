// language: TypeScript, file: components/Navbar.tsx
export default function Navbar({ profile }: { profile: string }) {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-4 bg-gradient-to-b from-black/80 to-transparent">
      <h1 className="text-2xl font-black text-nf-red tracking-tight">RAFI-FLIX</h1>
      <div className="flex items-center gap-4 text-sm">
        <span className="text-neutral-300">{profile}</span>
      </div>
    </nav>
  );
}
