"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { BottomNav } from "@/components/bottom-nav";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { MatchData, MatchRow } from "@/components/sportsbook/match-row";
import { SportsNav } from "@/components/sportsbook/sports-nav";
import { SportsSidebar } from "@/components/sportsbook/sports-sidebar";
import { SearchIcon, TrophyIcon } from "@/components/icons";

function SportsContent() {
  const searchParams = useSearchParams();
  const sport = searchParams.get("sport") || "all";
  const filter = searchParams.get("filter") || "all";
  const tournamentId = searchParams.get("tournament") || "";

  const [matches, setMatches] = useState<MatchData[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);

  const loadMatches = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams();
    params.set("sport", sport);
    if (filter !== "all") params.set("status", filter);

    fetch(`/api/live-fixtures?${params.toString()}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((res) => {
        const items: MatchData[] = res.items || [];
        setFetchedAt(res.fetched_at || null);
        if (tournamentId) {
          setMatches(items.filter((m) => m.tournament_id === tournamentId));
        } else {
          setMatches(items);
        }
      })
      .catch(() => setMatches([]))
      .finally(() => setLoading(false));
  }, [sport, filter, tournamentId]);

  useEffect(() => {
    loadMatches();
  }, [loadMatches]);

  const filteredMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return matches;
    return matches.filter(
      (m) =>
        m.home_team.toLowerCase().includes(q) ||
        m.away_team.toLowerCase().includes(q) ||
        (m.tournament_name || "").toLowerCase().includes(q) ||
        (m.sport_name || "").toLowerCase().includes(q),
    );
  }, [matches, query]);

  const liveCount = matches.filter((m) => m.status === "live").length;
  const fixtureCount = matches.filter((m) => m.status === "upcoming").length;
  const resultCount = matches.filter((m) => m.status === "finished").length;

  const todayLabel = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="min-h-screen bg-ink flex flex-col">
      <Navbar />
      <SportsNav activeSport={sport} activeFilter={filter} />

      <div className="flex-1 flex max-w-screen-2xl mx-auto w-full">
        <SportsSidebar activeSport={sport} />

        <main className="flex-1 min-w-0 bg-panel pb-24 md:pb-12">
          {/* Worldwide Sports Dashboard Header */}
          <div className="border-b border-line bg-panel px-4 py-5 flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#0a74cc]/10 text-brand px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em]">
                    SPORTS CENTER
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-up">
                    <span className="h-1.5 w-1.5 rounded-full bg-up" />
                    Data connected
                  </span>
                </div>
                <h1 className="mt-1.5 font-[family-name:var(--font-editorial)] text-xl md:text-2xl font-extrabold tracking-tight text-[#0f172a] dark:text-white">
                  The world of sports, live.
                </h1>
                <p className="text-xs text-mut mt-0.5">
                  Worldwide sports coverage · {todayLabel}
                  {fetchedAt ? ` · Updated ${new Date(fetchedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}` : ""}
                </p>
              </div>

              <button
                type="button"
                onClick={loadMatches}
                disabled={loading}
                className="self-start sm:self-auto rounded-full border border-line bg-panel-2 hover:border-brand/50 px-4 py-2 text-xs font-bold text-[#0f172a] dark:text-white transition cursor-pointer disabled:opacity-50"
              >
                {loading ? "Refreshing..." : "Refresh Feed"}
              </button>
            </div>

            {/* KPI Strip: LIVE / FIXTURES / RESULTS */}
            <div className="grid grid-cols-3 gap-3">
              <div className="border border-line bg-panel-2 p-3">
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-rose-600 dark:text-rose-400">
                  LIVE · Live games
                </span>
                <p className="mt-1 font-mono text-xl font-extrabold text-[#0f172a] dark:text-white">
                  {liveCount}
                </p>
              </div>
              <div className="border border-line bg-panel-2 p-3">
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-brand">
                  FIXTURES · Upcoming
                </span>
                <p className="mt-1 font-mono text-xl font-extrabold text-[#0f172a] dark:text-white">
                  {fixtureCount}
                </p>
              </div>
              <div className="border border-line bg-panel-2 p-3">
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-mut">
                  RESULTS · Final scores
                </span>
                <p className="mt-1 font-mono text-xl font-extrabold text-[#0f172a] dark:text-white">
                  {resultCount}
                </p>
              </div>
            </div>

            {/* Search */}
            <div className="flex items-center gap-2 rounded-lg border border-line bg-panel-2 px-3 py-2 max-w-md">
              <SearchIcon width={15} height={15} className="text-mut-2 shrink-0" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by team, sport, or competition…"
                className="w-full bg-transparent text-xs outline-none text-[#0f172a] dark:text-white placeholder:text-mut-2"
              />
            </div>
          </div>

          {/* Table Column Header Strip */}
          <div className="border-b border-line bg-panel-2 px-4 py-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.14em] text-mut">
            <div className="flex items-center gap-2">
              <TrophyIcon width={13} height={13} className="text-brand" />
              <span>Match Centre · Competition &amp; Fixture</span>
            </div>
            <span>Score &amp; Details</span>
          </div>

          {loading ? (
            <div className="p-12 text-center text-xs font-bold text-mut">
              Loading worldwide sports scores &amp; fixtures...
            </div>
          ) : filteredMatches.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <p className="text-sm font-bold text-[#0f172a] dark:text-white">No matches available</p>
              <p className="text-xs text-mut">
                No live, upcoming, or completed events matched your current filter.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-line">
              {filteredMatches.map((m) => (
                <MatchRow key={m.id} match={m} />
              ))}
            </div>
          )}
        </main>
      </div>

      <Footer />
      <BottomNav />
    </div>
  );
}

export default function SportsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-mut">Loading Worldwide Sports Dashboard...</div>}>
      <SportsContent />
    </Suspense>
  );
}
