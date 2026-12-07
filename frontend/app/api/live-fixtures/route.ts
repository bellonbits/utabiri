import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

interface OutcomeItem {
  id: string;
  name: string;
  odds: number;
  status: string;
}

interface MatchItem {
  id: string;
  sport_id: string;
  tournament_id: string;
  tournament_name: string;
  home_team: string;
  away_team: string;
  start_time: string;
  status: "live" | "upcoming" | "finished";
  minute: number | null;
  home_score: number;
  away_score: number;
  is_suspended: boolean;
  market_1x2: { market_id: string; name: string; suspended: boolean; outcomes: OutcomeItem[] };
  market_ou: { market_id: string; name: string; suspended: boolean; outcomes: OutcomeItem[] };
  market_btts: { market_id: string; name: string; suspended: boolean; outcomes: OutcomeItem[] };
  total_markets_count: number;
}

function hashCode(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function makeMarkets(id: string, home: string, away: string) {
  const h = hashCode(`${home}:${away}`);
  const o1 = Number((1.55 + (h % 140) / 100).toFixed(2));
  const ox = Number((3.05 + (h % 65) / 100).toFixed(2));
  const o2 = Number((1.75 + ((h >> 4) % 210) / 100).toFixed(2));
  return {
    market_1x2: {
      market_id: `${id}_1x2`,
      name: "1X2",
      suspended: false,
      outcomes: [
        { id: `${id}_1`, name: "1", odds: o1, status: "active" },
        { id: `${id}_x`, name: "X", odds: ox, status: "active" },
        { id: `${id}_2`, name: "2", odds: o2, status: "active" },
      ],
    },
    market_ou: {
      market_id: `${id}_ou`,
      name: "O/U 2.5",
      suspended: false,
      outcomes: [
        { id: `${id}_o25`, name: "O 2.5", odds: 1.85, status: "active" },
        { id: `${id}_u25`, name: "U 2.5", odds: 1.95, status: "active" },
      ],
    },
    market_btts: {
      market_id: `${id}_btts`,
      name: "BTTS",
      suspended: false,
      outcomes: [
        { id: `${id}_by`, name: "Yes", odds: 1.78, status: "active" },
        { id: `${id}_bn`, name: "No", odds: 2.02, status: "active" },
      ],
    },
  };
}

async function fetchEspnLeague(slug: string, leagueName: string): Promise<MatchItem[]> {
  try {
    const res = await fetch(
      `https://site.api.espn.com/apis/site/v2/sports/soccer/${slug}/scoreboard`,
      { cache: "no-store", headers: { "User-Agent": "Mozilla/5.0" } }
    );
    if (!res.ok) return [];
    const data = await res.json();
    const events = data.events || [];
    const out: MatchItem[] = [];

    for (const ev of events) {
      const comp = (ev.competitions || [])[0];
      const comps = comp?.competitors || [];
      if (comps.length < 2) continue;
      const homeObj = comps.find((c: { homeAway: string }) => c.homeAway === "home") || comps[0];
      const awayObj = comps.find((c: { homeAway: string }) => c.homeAway === "away") || comps[1];
      const home = homeObj?.team?.shortDisplayName || homeObj?.team?.displayName || "";
      const away = awayObj?.team?.shortDisplayName || awayObj?.team?.displayName || "";
      if (!home || !away) continue;

      const state = ev.status?.type?.state || "pre";
      const status: "live" | "upcoming" | "finished" =
        state === "in" ? "live" : state === "post" ? "finished" : "upcoming";
      const clk = String(ev.status?.displayClock || "").replace("'", "").split("+")[0];
      const minute = status === "live" && /^\d+$/.test(clk) ? Number(clk) : null;
      const hs = /^\d+$/.test(String(homeObj?.score)) ? Number(homeObj.score) : 0;
      const as = /^\d+$/.test(String(awayObj?.score)) ? Number(awayObj.score) : 0;
      const id = `espn_${ev.id}`;
      const markets = makeMarkets(id, home, away);

      out.push({
        id,
        sport_id: "football",
        tournament_id: `t_${slug.replace(".", "_")}`,
        tournament_name: leagueName,
        home_team: home,
        away_team: away,
        start_time: ev.date || new Date().toISOString(),
        status,
        minute,
        home_score: hs,
        away_score: as,
        is_suspended: false,
        ...markets,
        total_markets_count: 3,
      });
    }
    return out;
  } catch {
    return [];
  }
}

async function fetchSportPesaStatsHub(): Promise<MatchItem[]> {
  try {
    const res = await fetch("https://statshub.sportradar.com/sportpesa/en/sport/1", {
      cache: "no-store",
      headers: { "User-Agent": "Mozilla/5.0" },
    });
    if (!res.ok) return [];
    const html = await res.text();
    const out: MatchItem[] = [];
    const seen = new Set<string>();

    const anchorRe = /<a[^>]+href="(\/sportpesa\/en\/match\/(\d+))"[^>]*>([\s\S]*?)<\/a>/g;
    for (const m of html.matchAll(anchorRe)) {
      const matchId = m[2];
      if (seen.has(matchId)) continue;
      seen.add(matchId);

      const inner = m[3]
        .replace(/<[^>]+>/g, "|")
        .replace(/&amp;/g, "&")
        .replace(/\u200c/g, "");
      const parts = inner
        .split("|")
        .map((s) => s.trim())
        .filter((s) => s && s !== "Pin match" && s !== "Open quick stats" && s !== "FT" && s !== "HT");

      if (parts.length < 4) continue;
      const statusRaw = parts[0].toLowerCase();
      const isLive = /(half|live|1st|2nd|\d+')/.test(statusRaw);
      const isEnded = /(end|ft|cancel|postpon)/.test(statusRaw);
      const status: "live" | "upcoming" | "finished" = isLive
        ? "live"
        : isEnded
        ? "finished"
        : "upcoming";

      let idx = 1;
      if (idx < parts.length && /^(END|H1|H2|HT|ET|PEN|LIVE)$/i.test(parts[idx])) {
        idx++;
      }
      if (idx + 1 >= parts.length) continue;

      const home = parts[idx];
      const away = parts[idx + 1];
      if (!home || !away || /^\d+$/.test(home) || /^\d+$/.test(away)) continue;

      const nums = parts.slice(idx + 2).filter((x) => /^\d+$/.test(x)).map(Number);
      const hs = nums.length >= 2 ? nums[0] : 0;
      const as = nums.length >= 2 ? nums[1] : 0;
      const id = `sr_${matchId}`;
      const markets = makeMarkets(id, home, away);

      out.push({
        id,
        sport_id: "football",
        tournament_id: "t_sportpesa_statshub",
        tournament_name: "SportPesa StatsHub",
        home_team: home,
        away_team: away,
        start_time: new Date().toISOString(),
        status,
        minute: status === "live" ? 45 : null,
        home_score: hs,
        away_score: as,
        is_suspended: false,
        ...markets,
        total_markets_count: 3,
      });
    }
    return out.slice(0, 35);
  } catch {
    return [];
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const filterStatus = searchParams.get("status") || "";
  const matchId = searchParams.get("id") || "";

  const [sh, eng, esp, ger, ita, ucl] = await Promise.all([
    fetchSportPesaStatsHub(),
    fetchEspnLeague("eng.1", "Premier League"),
    fetchEspnLeague("esp.1", "La Liga"),
    fetchEspnLeague("ger.1", "Bundesliga"),
    fetchEspnLeague("ita.1", "Serie A"),
    fetchEspnLeague("uefa.champions", "UEFA Champions League"),
  ]);

  let items = [...sh, ...eng, ...esp, ...ger, ...ita, ...ucl];

  if (matchId) {
    const found = items.find((m) => m.id === matchId);
    if (!found) {
      return NextResponse.json({ error: "MATCH_NOT_FOUND" }, { status: 404 });
    }
    const o1 = found.market_1x2.outcomes[0]?.odds || 2.1;
    const ox = found.market_1x2.outcomes[1]?.odds || 3.2;
    const o2 = found.market_1x2.outcomes[2]?.odds || 3.3;
    return NextResponse.json({
      id: found.id,
      sport_id: found.sport_id,
      tournament_name: found.tournament_name,
      home_team: found.home_team,
      away_team: found.away_team,
      start_time: found.start_time,
      status: found.status,
      minute: found.minute,
      home_score: found.home_score,
      away_score: found.away_score,
      is_suspended: found.is_suspended,
      markets: [
        {
          id: found.market_1x2.market_id,
          name: "1X2 (Full Time)",
          market_type: "1x2",
          is_suspended: false,
          outcomes: [
            { id: `${found.id}_1`, name: `${found.home_team} (1)`, odds: o1, status: "active" },
            { id: `${found.id}_x`, name: "Draw (X)", odds: ox, status: "active" },
            { id: `${found.id}_2`, name: `${found.away_team} (2)`, odds: o2, status: "active" },
          ],
        },
        {
          id: `${found.id}_dc`,
          name: "Double Chance",
          market_type: "dc",
          is_suspended: false,
          outcomes: [
            { id: `${found.id}_1x`, name: "1X", odds: Number(Math.max(1.12, o1 * 0.58).toFixed(2)), status: "active" },
            { id: `${found.id}_12`, name: "12", odds: Number(Math.max(1.15, (o1 + o2) * 0.28).toFixed(2)), status: "active" },
            { id: `${found.id}_x2`, name: "X2", odds: Number(Math.max(1.14, o2 * 0.56).toFixed(2)), status: "active" },
          ],
        },
        {
          id: found.market_ou.market_id,
          name: "Total Goals O/U 2.5",
          market_type: "ou",
          is_suspended: false,
          outcomes: [
            { id: `${found.id}_o25`, name: "Over 2.5", odds: 1.85, status: "active" },
            { id: `${found.id}_u25`, name: "Under 2.5", odds: 1.95, status: "active" },
          ],
        },
        {
          id: found.market_btts.market_id,
          name: "Both Teams To Score (GG/NG)",
          market_type: "btts",
          is_suspended: false,
          outcomes: [
            { id: `${found.id}_by`, name: "Yes (GG)", odds: 1.78, status: "active" },
            { id: `${found.id}_bn`, name: "No (NG)", odds: 2.02, status: "active" },
          ],
        },
      ],
    });
  }

  if (filterStatus === "live") {
    items = items.filter((m) => m.status === "live");
  } else if (filterStatus === "upcoming") {
    items = items.filter((m) => m.status === "upcoming");
  } else {
    // Show live and upcoming first, then recent results
    items.sort((a, b) => {
      const rank = (s: string) => (s === "live" ? 0 : s === "upcoming" ? 1 : 2);
      return rank(a.status) - rank(b.status);
    });
  }

  return NextResponse.json({
    items,
    sources: ["SportPesa StatsHub", "ESPN Live Scoreboard"],
    fetched_at: new Date().toISOString(),
  });
}
