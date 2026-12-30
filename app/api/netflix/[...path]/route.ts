// language: TypeScript, file: app/api/netflix/[...path]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { nfFetch } from "@/lib/nf";

export const runtime = "nodejs";

async function proxy(req: NextRequest, ctx: { params: { path: string[] } }) {
  const upstreamPath = "/" + ctx.params.path.join("/") + req.nextUrl.search;
  const init: RequestInit = {
    method: req.method,
    headers: { "content-type": req.headers.get("content-type") ?? "application/json" },
  };
  if (req.method !== "GET" && req.method !== "HEAD") {
    init.body = await req.text();
  }

  const r = await nfFetch(null, upstreamPath, init);
  const body = await r.arrayBuffer();
  return new NextResponse(body, {
    status: r.status,
    headers: {
      "content-type": r.headers.get("content-type") ?? "application/octet-stream",
      "cache-control": "no-store",
    },
  });
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const DELETE = proxy;
