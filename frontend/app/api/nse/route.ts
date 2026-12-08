import { NextResponse } from "next/server";

/**
 * Live NSE Kenya quotes, scraped server-side from afx.kwayisi.org
 * (publicly listed delayed NSE prices). Cached 5 minutes so we hit the
 * source at most ~12 times/hour regardless of traffic.
 */
const SOURCE = "https://afx.kwayisi.org/nse/";

// <tr><td><a title="Name">SYM</a><td><a>Name</a><td>volume<td>price<td class=hi|lo>change
const ROW =
  /<tr><td><a href=[^>]*title="([^"]+)">([A-Z0-9]+)<\/a><td><a [^>]*>[^<]*<\/a><td>([\d,]*)<td>([\d.,]+)<td(?:\s+class=(?:hi|lo))?>([+-]?[\d.]+)/g;

export type NseApiQuote = {
  symbol: string;
  name: string;
  volume: number;
  price: number;
  change: number;
  changePct: number;
};

async function fromBackend(reasons: string[]): Promise<NextResponse | null> {
  const origins = Array.from(
    new Set(
      [
        process.env.BACKEND_ORIGIN,
        "http://143.198.30.249:8001",
        "http://143.198.30.249:3100/backend",
      ].filter((u): u is string => Boolean(u)),
    ),
  );
  for (const backend of origins) {
    try {
      const r = await fetch(`${backend}/nse`, {
        cache: "no-store",
        signal: AbortSignal.timeout(6000),
      });
      if (!r.ok) {
        reasons.push(`${backend}/nse: HTTP ${r.status}`);
        continue;
      }
      const data = await r.json();
      if (Array.isArray(data?.quotes) && data.quotes.length > 0) {
        return NextResponse.json(data, {
          headers: { "Cache-Control": "public, max-age=300" },
        });
      }
      reasons.push(`${backend}/nse: empty quotes`);
    } catch (e) {
      reasons.push(`${backend}/nse: ${e instanceof Error ? e.message : "fetch failed"}`);
    }
  }
  return null;
}

export async function GET() {
  const reasons: string[] = [];
  try {
    const res = await fetch(SOURCE, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      reasons.push(`afx.kwayisi.org: HTTP ${res.status}`);
      return (
        (await fromBackend(reasons)) ??
        NextResponse.json(
          { quotes: [], error: "NSE_UNAVAILABLE", details: reasons, source: "NSE Kenya", fetchedAt: new Date().toISOString() },
          { status: 503 },
        )
      );
    }
    const html = await res.text();

    const quotes: NseApiQuote[] = [];
    for (const m of html.matchAll(ROW)) {
      const [, name, symbol, vol, priceRaw, changeRaw] = m;
      const price = Number(priceRaw.replace(/,/g, ""));
      const change = Number(changeRaw);
      const prev = price - change;
      quotes.push({
        symbol,
        name: name.replace(/&amp;/g, "&"),
        volume: Number(vol.replace(/,/g, "")) || 0,
        price,
        change,
        changePct: prev ? (change / prev) * 100 : 0,
      });
    }

    if (quotes.length === 0) {
      reasons.push(`afx.kwayisi.org: parsed 0 quotes (len=${html.length})`);
      return (
        (await fromBackend(reasons)) ??
        NextResponse.json(
          { quotes: [], error: "NSE_UNAVAILABLE", details: reasons, source: "NSE Kenya", fetchedAt: new Date().toISOString() },
          { status: 503 },
        )
      );
    }

    return NextResponse.json(
      { quotes, source: SOURCE, fetchedAt: new Date().toISOString() },
      { headers: { "Cache-Control": "public, max-age=300" } },
    );
  } catch (e) {
    reasons.push(`afx.kwayisi.org: ${e instanceof Error ? e.message : "fetch failed"}`);
    return (
      (await fromBackend(reasons)) ??
      NextResponse.json(
        { quotes: [], error: "NSE_UNAVAILABLE", details: reasons, source: "NSE Kenya", fetchedAt: new Date().toISOString() },
        { status: 503 },
      )
    );
  }
}
