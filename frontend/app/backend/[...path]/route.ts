import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const UPSTREAMS = Array.from(
  new Set(
    [
      process.env.BACKEND_ORIGIN,
      "http://143.198.30.249:8001",
      "http://143.198.30.249:3100/backend",
    ].filter((u): u is string => Boolean(u)),
  ),
);

async function handle(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const subpath = path.join("/");
  const qs = req.nextUrl.search || "";

  const headers = new Headers();
  const auth = req.headers.get("authorization");
  const ct = req.headers.get("content-type");
  if (auth) headers.set("authorization", auth);
  if (ct) headers.set("content-type", ct);

  const reqBody = req.method !== "GET" && req.method !== "HEAD" ? await req.text() : undefined;

  const errors: string[] = [];
  for (const base of UPSTREAMS) {
    const target = `${base}/${subpath}${qs}`;
    try {
      const upstreamRes = await fetch(target, {
        method: req.method,
        headers,
        body: reqBody,
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });
      if (upstreamRes.status >= 500) {
        errors.push(`${base}: HTTP ${upstreamRes.status}`);
        continue;
      }
      const body = await upstreamRes.arrayBuffer();
      return new NextResponse(body, {
        status: upstreamRes.status,
        headers: {
          "content-type": upstreamRes.headers.get("content-type") || "application/json",
        },
      });
    } catch (e) {
      errors.push(`${base}: ${e instanceof Error ? e.message : "fetch failed"}`);
    }
  }

  return NextResponse.json(
    { error: "BACKEND_UNAVAILABLE", message: "Backend service unavailable.", details: errors },
    { status: 503 },
  );
}

export const GET = handle;
export const POST = handle;
export const PATCH = handle;
export const PUT = handle;
export const DELETE = handle;
