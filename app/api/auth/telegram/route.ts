// language: TypeScript, file: app/api/auth/telegram/route.ts
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  return NextResponse.redirect(new URL("/browse", req.url));
}
