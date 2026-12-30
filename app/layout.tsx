// language: TypeScript, file: app/layout.tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RAFI-FLIX",
  description: "Netflix clone with cookie auth",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-nf-black text-white antialiased">{children}</body>
    </html>
  );
}
