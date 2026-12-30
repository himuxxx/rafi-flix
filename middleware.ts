// language: TypeScript, file: middleware.ts, runtime: edge
import { NextRequest, NextResponse } from "next/server";
import { verifySession } from "@/lib/session";

export async function middleware(req: NextRequest) {
  const token = req.cookies.get("rafi_session")?.value;
  const session = token ? await verifySession(token) : null;
  const path = req.nextUrl.pathname;
  const isPublic = path === "/" || path === "/login";

  if (!session && !isPublic) {
    return NextResponse.redirect(new URL("/login", req.url));
  }
  if (session && path === "/login") {
    return NextResponse.redirect(new URL("/browse", req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
