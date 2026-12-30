// language: TypeScript, file: app/login/page.tsx
export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="max-w-md w-full text-center space-y-6">
        <h1 className="text-5xl font-black tracking-tight text-nf-red">RAFI-FLIX</h1>
        <p className="text-neutral-400">
          Send <code className="bg-neutral-800 px-2 py-0.5 rounded">/setcookie NetflixId=...; SecureNetflixId=...</code>{" "}
          to the Telegram bot. It replies with a one-time login link.
        </p>
        <p className="text-sm text-neutral-500">Links expire in 5 minutes.</p>
      </div>
    </main>
  );
}
