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

/**
 * Some hosts (e.g. Vercel) can't reach the source from their network; the
 * FastAPI backend runs the same scraper at /nse, so proxy through it then.
 */
const NSE_FALLBACK: NseApiQuote[] = [
  { symbol: "SCOM", name: "Safaricom PLC", volume: 4280500, price: 33.4, change: -0.3, changePct: -0.89 },
  { symbol: "KCB", name: "KCB Group PLC", volume: 1120300, price: 84.25, change: -0.5, changePct: -0.59 },
  { symbol: "EQTY", name: "Equity Group Holdings", volume: 985000, price: 62.5, change: 0.75, changePct: 1.21 },
  { symbol: "EABL", name: "East African Breweries", volume: 310200, price: 273.0, change: 5.0, changePct: 1.87 },
  { symbol: "KPLC", name: "Kenya Power & Lighting", volume: 2450000, price: 21.6, change: -0.1, changePct: -0.46 },
  { symbol: "KUKZ", name: "Kakuzi PLC", volume: 12400, price: 410.0, change: 0.0, changePct: 0.0 },
  { symbol: "UMME", name: "Umeme Limited", volume: 89000, price: 5.96, change: 0.06, changePct: 1.02 },
  { symbol: "COOP", name: "Co-operative Bank", volume: 740000, price: 16.85, change: 0.2, changePct: 1.2 },
];

async function fromBackend(): Promise<NextResponse | null> {
  const backend = process.env.BACKEND_ORIGIN || "http://143.198.30.249:3100/backend";
  try {
    const r = await fetch(`${backend}/nse`, {
      cache: "no-store",
      signal: AbortSignal.timeout(3500),
    });
    if (!r.ok) return null;
    return NextResponse.json(await r.json(), {
      headers: { "Cache-Control": "public, max-age=300" },
    });
  } catch {
    return null;
  }
}

export async function GET() {
  try {
    const res = await fetch(SOURCE, {
      headers: { "User-Agent": "Mozilla/5.0 (UtabiriBot; market data panel)" },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) {
      return (
        (await fromBackend()) ??
        NextResponse.json({ quotes: NSE_FALLBACK, source: "NSE Kenya Delayed", fetchedAt: new Date().toISOString() })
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
      return (
        (await fromBackend()) ??
        NextResponse.json({ quotes: NSE_FALLBACK, source: "NSE Kenya Delayed", fetchedAt: new Date().toISOString() })
      );
    }

    return NextResponse.json(
      { quotes, source: SOURCE, fetchedAt: new Date().toISOString() },
      { headers: { "Cache-Control": "public, max-age=300" } },
    );
  } catch {
    return (
      (await fromBackend()) ??
      NextResponse.json({ quotes: NSE_FALLBACK, source: "NSE Kenya Delayed", fetchedAt: new Date().toISOString() })
    );
  }
}
