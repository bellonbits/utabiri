import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export interface MatchItem {
  id: string;
  sport_id: string;
  sport_name: string;
  league_slug: string;
  tournament_id: string;
  tournament_name: string;
  home_team: string;
  away_team: string;
  home_logo?: string | null;
  away_logo?: string | null;
  start_time: string;
  status: "live" | "upcoming" | "finished";
  status_detail: string;
  minute: number | null;
  home_score: number;
  away_score: number;
  venue?: string | null;
}

interface LeagueDef {
  sportId: string;
  sportName: string;
  espnSport: string;
  slug: string;
  name: string;
}

const LEAGUES: LeagueDef[] = [
  { sportId: "football", sportName: "Football", espnSport: "soccer", slug: "eng.1", name: "Premier League" },
  { sportId: "football", sportName: "Football", espnSport: "soccer", slug: "esp.1", name: "La Liga" },
  { sportId: "football", sportName: "Football", espnSport: "soccer", slug: "uefa.champions", name: "UEFA Champions League" },
  { sportId: "football", sportName: "Football", espnSport: "soccer", slug: "ita.1", name: "Serie A" },
  { sportId: "football", sportName: "Football", espnSport: "soccer", slug: "ger.1", name: "Bundesliga" },
  { sportId: "football", sportName: "Football", espnSport: "soccer", slug: "fra.1", name: "Ligue 1" },
  { sportId: "basketball", sportName: "Basketball", espnSport: "basketball", slug: "nba", name: "NBA" },
  { sportId: "basketball", sportName: "Basketball", espnSport: "basketball", slug: "wnba", name: "WNBA" },
  { sportId: "tennis", sportName: "Tennis", espnSport: "tennis", slug: "atp", name: "ATP Tour" },
  { sportId: "tennis", sportName: "Tennis", espnSport: "tennis", slug: "wta", name: "WTA Tour" },
  { sportId: "american-football", sportName: "American Football", espnSport: "football", slug: "nfl", name: "NFL" },
  { sportId: "american-football", sportName: "American Football", espnSport: "football", slug: "college-football", name: "NCAA Football" },
  { sportId: "hockey", sportName: "Ice Hockey", espnSport: "hockey", slug: "nhl", name: "NHL" },
  { sportId: "baseball", sportName: "Baseball", espnSport: "baseball", slug: "mlb", name: "MLB" },
  { sportId: "motorsport", sportName: "Motorsport", espnSport: "racing", slug: "f1", name: "Formula 1" },
  { sportId: "golf", sportName: "Golf", espnSport: "golf", slug: "pga", name: "PGA Tour" },
];

async function fetchEspnLeague(league: LeagueDef): Promise<MatchItem[]> {
  try {
    const res = await fetch(
      `https://site.api.espn.com/apis/site/v2/sports/${league.espnSport}/${league.slug}/scoreboard`,
      {
        cache: "no-store",
        headers: { "User-Agent": "Mozilla/5.0" },
        signal: AbortSignal.timeout(5000),
      },
    );
    if (!res.ok) return [];
    const data = await res.json();
    const events = data.events || [];
    const out: MatchItem[] = [];

    for (const ev of events) {
      const comp = (ev.competitions || [])[0];
      const comps = comp?.competitors || [];
      const venue = comp?.venue?.fullName || null;
      const state = ev.status?.type?.state || comp?.status?.type?.state || "pre";
      const statusDetail =
        ev.status?.type?.shortDetail ||
        comp?.status?.type?.shortDetail ||
        ev.status?.type?.description ||
        "";

      const status: "live" | "upcoming" | "finished" =
        state === "in" ? "live" : state === "post" ? "finished" : "upcoming";

      const clk = String(ev.status?.displayClock || "").replace("'", "").split("+")[0];
      const minute = status === "live" && /^\d+$/.test(clk) ? Number(clk) : null;

      if (comps.length >= 2) {
        const homeObj = comps.find((c: { homeAway?: string }) => c.homeAway === "home") || comps[0];
        const awayObj = comps.find((c: { homeAway?: string }) => c.homeAway === "away") || comps[1];
        const home =
          homeObj?.team?.shortDisplayName ||
          homeObj?.team?.displayName ||
          homeObj?.athlete?.displayName ||
          "";
        const away =
          awayObj?.team?.shortDisplayName ||
          awayObj?.team?.displayName ||
          awayObj?.athlete?.displayName ||
          "";
        if (!home || !away) continue;

        const hs = /^\d+$/.test(String(homeObj?.score)) ? Number(homeObj.score) : 0;
        const as = /^\d+$/.test(String(awayObj?.score)) ? Number(awayObj.score) : 0;

        out.push({
          id: `espn_${league.sportId}_${ev.id}`,
          sport_id: league.sportId,
          sport_name: league.sportName,
          league_slug: league.slug,
          tournament_id: `t_${league.slug.replace(".", "_")}`,
          tournament_name: league.name,
          home_team: home,
          away_team: away,
          home_logo: homeObj?.team?.logo || null,
          away_logo: awayObj?.team?.logo || null,
          start_time: ev.date || new Date().toISOString(),
          status,
          status_detail: statusDetail,
          minute,
          home_score: hs,
          away_score: as,
          venue,
        });
      } else if (ev.name) {
        // Tour / race events (F1, PGA, etc.)
        out.push({
          id: `espn_${league.sportId}_${ev.id}`,
          sport_id: league.sportId,
          sport_name: league.sportName,
          league_slug: league.slug,
          tournament_id: `t_${league.slug.replace(".", "_")}`,
          tournament_name: league.name,
          home_team: ev.shortName || ev.name,
          away_team: league.name,
          home_logo: null,
          away_logo: null,
          start_time: ev.date || new Date().toISOString(),
          status,
          status_detail: statusDetail,
          minute,
          home_score: 0,
          away_score: 0,
          venue,
        });
      }
    }
    return out;
  } catch {
    return [];
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const filterStatus = searchParams.get("status") || "all";
  const filterSport = searchParams.get("sport") || "all";
  const singleId = searchParams.get("id") || "";

  const targetLeagues =
    filterSport && filterSport !== "all"
      ? LEAGUES.filter((l) => l.sportId === filterSport)
      : LEAGUES;

  const settled = await Promise.all(
    (singleId ? LEAGUES : targetLeagues).map((l) => fetchEspnLeague(l)),
  );

  let items: MatchItem[] = settled.flat();

  if (singleId) {
    const found = items.find((m) => m.id === singleId);
    if (!found) {
      return NextResponse.json({ error: "Match not found" }, { status: 404 });
    }
    return NextResponse.json(found);
  }

  if (filterStatus === "live") {
    items = items.filter((m) => m.status === "live");
  } else if (filterStatus === "upcoming") {
    items = items.filter((m) => m.status === "upcoming");
  } else if (filterStatus === "finished") {
    items = items.filter((m) => m.status === "finished");
  } else {
    items.sort((a, b) => {
      const rank = (s: string) => (s === "live" ? 0 : s === "upcoming" ? 1 : 2);
      return rank(a.status) - rank(b.status);
    });
  }

  return NextResponse.json(
    {
      items,
      sources: ["ESPN Worldwide Scoreboard"],
      fetched_at: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store, max-age=0" } },
  );
}
