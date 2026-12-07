"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { BottomNav } from "@/components/bottom-nav";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { BetslipPanel } from "@/components/sportsbook/betslip-panel";
import { MatchData, MatchRow } from "@/components/sportsbook/match-row";
import { MobileBetslipTrigger } from "@/components/sportsbook/mobile-betslip-trigger";
import { SportsNav } from "@/components/sportsbook/sports-nav";
import { SportsSidebar } from "@/components/sportsbook/sports-sidebar";
import { ActivityIcon, TrophyIcon } from "@/components/icons";
import { api } from "@/lib/api";

function SportsContent() {
  const searchParams = useSearchParams();
  const sport = searchParams.get("sport") || "football";
  const filter = searchParams.get("filter") || "all";
  const tournamentId = searchParams.get("tournament") || "";

  const [matches, setMatches] = useState<MatchData[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const loadMatches = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filter === "live") params.set("status", "live");
    if (filter === "upcoming") params.set("status", "upcoming");

    fetch(`/api/live-fixtures?${params.toString()}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((res) => {
        const items: MatchData[] = res.items || [];
        if (tournamentId) {
          setMatches(items.filter((m) => m.tournament_id === tournamentId));
        } else {
          setMatches(items);
        }
      })
      .catch(() => setMatches([]))
      .finally(() => setLoading(false));
  }, [filter, tournamentId]);

  useEffect(() => {
    loadMatches();
  }, [loadMatches]);

  const handleSync = async () => {
    setSyncing(true);
    try {
      await api("/sports/sync", { method: "POST", token: null }).catch(() => null);
      loadMatches();
    } finally {
      setSyncing(false);
    }
  };

  const liveCount = matches.filter((m) => m.status === "live").length;

  return (
    <div className="min-h-screen bg-ink flex flex-col">
      <Navbar />
      <SportsNav activeSport={sport} activeFilter={filter} />

      <div className="flex-1 flex max-w-screen-2xl mx-auto w-full">
        <SportsSidebar activeSport={sport} />

        <main className="flex-1 min-w-0 bg-panel border-r border-line pb-24 md:pb-12">
          {/* Aqivo Sportsbook Workspace Header */}
          <div className="border-b border-line bg-panel px-4 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#0a74cc]/10 text-brand px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em]">
                  Utabiri Sportsbook
                </span>
                <span className="text-[11px] font-semibold text-mut">
                  SportPesa StatsHub &amp; Live Feeds
                </span>
              </div>
              <h1 className="mt-1 font-[family-name:var(--font-editorial)] text-xl md:text-2xl font-extrabold tracking-tight text-[#0f172a] dark:text-white capitalize">
                {sport} Markets &amp; Odds
              </h1>
            </div>

            <div className="flex items-center gap-3 self-start sm:self-auto">
              <div className="border border-line bg-panel-2 px-3 py-1.5 text-right">
                <span className="text-[9px] font-bold uppercase tracking-wider text-mut block">Fixtures</span>
                <span className="text-sm font-extrabold font-mono text-[#0f172a] dark:text-white">
                  {matches.length} ({liveCount} Live)
                </span>
              </div>
              <button
                type="button"
                onClick={handleSync}
                disabled={syncing}
                className="rounded-full border border-line bg-panel-2 hover:border-brand/50 px-3.5 py-2 text-xs font-bold text-[#0f172a] dark:text-white transition cursor-pointer disabled:opacity-50"
              >
                {syncing ? "Syncing..." : "Refresh Feed"}
              </button>
            </div>
          </div>

          {/* Table Column Header Strip */}
          <div className="border-b border-line bg-panel-2 px-4 py-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.14em] text-mut">
            <div className="flex items-center gap-2">
              <TrophyIcon width={13} height={13} className="text-brand" />
              <span>Fixture &amp; Kickoff</span>
            </div>
            <div className="flex items-center gap-6 pr-2">
              <span>1 / X / 2</span>
              <span className="hidden lg:inline">O/U 2.5</span>
              <span className="hidden xl:inline">BTTS</span>
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-xs font-bold text-mut">
              Loading sports fixtures &amp; live markets...
            </div>
          ) : matches.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <p className="text-xs text-mut">No matches found for this filter.</p>
              <button
                type="button"
                onClick={handleSync}
                className="rounded-full bg-[#d2ff3a] px-4 py-1.5 text-xs font-bold text-[#0f172a] cursor-pointer"
              >
                Sync Live Fixtures
              </button>
            </div>
          ) : (
            <div className="divide-y divide-line">
              {matches.map((m) => (
                <MatchRow key={m.id} match={m} />
              ))}
            </div>
          )}
        </main>

        <BetslipPanel isDesktop={true} />
      </div>

      <BetslipPanel isDesktop={false} />
      <MobileBetslipTrigger />

      <Footer />
      <BottomNav />
    </div>
  );
}

export default function SportsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-mut">Loading Utabiri Sportsbook...</div>}>
      <SportsContent />
    </Suspense>
  );
}
