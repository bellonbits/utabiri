import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const UPSTREAM = process.env.BACKEND_ORIGIN || "http://143.198.30.249:3100/backend";

async function handle(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const subpath = path.join("/");
  const qs = req.nextUrl.search || "";
  const target = `${UPSTREAM}/${subpath}${qs}`;

  try {
    const headers = new Headers();
    const auth = req.headers.get("authorization");
    const ct = req.headers.get("content-type");
    if (auth) headers.set("authorization", auth);
    if (ct) headers.set("content-type", ct);

    const init: RequestInit = {
      method: req.method,
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(4500),
    };
    if (req.method !== "GET" && req.method !== "HEAD") {
      init.body = await req.text();
    }

    const upstreamRes = await fetch(target, init);
    const body = await upstreamRes.arrayBuffer();
    return new NextResponse(body, {
      status: upstreamRes.status,
      headers: {
        "content-type": upstreamRes.headers.get("content-type") || "application/json",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "BACKEND_UNAVAILABLE", message: "Backend service unavailable." },
      { status: 503 },
    );
  }
}

export const GET = handle;
export const POST = handle;
export const PATCH = handle;
export const PUT = handle;
export const DELETE = handle;
