"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { BottomNav } from "@/components/bottom-nav";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { BetslipPanel } from "@/components/sportsbook/betslip-panel";
import { MatchData, MatchRow } from "@/components/sportsbook/match-row";
import { MobileBetslipTrigger } from "@/components/sportsbook/mobile-betslip-trigger";
import { SportsNav } from "@/components/sportsbook/sports-nav";
import { SportsSidebar } from "@/components/sportsbook/sports-sidebar";
import { ActivityIcon, ArrowUpRightIcon } from "@/components/icons";
import { api } from "@/lib/api";

export default function LiveSportsPage() {
  const [matches, setMatches] = useState<MatchData[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const fetchLive = useCallback(() => {
    fetch("/api/live-fixtures?status=live", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((res) => setMatches(res.items || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchLive();
    const interval = setInterval(fetchLive, 4000);
    return () => clearInterval(interval);
  }, [fetchLive]);

  const handleSync = async () => {
    setSyncing(true);
    try {
      await api("/sports/sync", { method: "POST", token: null });
      fetchLive();
    } catch {
      // ignore
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="min-h-screen bg-ink flex flex-col">
      <Navbar />
      <SportsNav activeSport="football" activeFilter="live" />

      <div className="flex-1 flex max-w-screen-2xl mx-auto w-full">
        <SportsSidebar activeSport="football" />

        <main className="flex-1 min-w-0 bg-panel border-r border-line pb-24 md:pb-12">
          {/* Live In-Play Aqivo Header Strip */}
          <div className="border-b border-line bg-rose-500/5 px-4 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em]">
                  <ActivityIcon width={12} height={12} className="animate-pulse" /> In-Play Feed
                </span>
                <span className="text-[11px] font-semibold text-mut">4s real-time polling</span>
              </div>
              <h1 className="mt-1 font-[family-name:var(--font-editorial)] text-xl md:text-2xl font-extrabold tracking-tight text-[#0f172a] dark:text-white">
                Live Matches Now
              </h1>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="border border-line bg-panel px-3 py-1.5 text-xs font-mono font-extrabold text-[#0f172a] dark:text-white">
                {matches.length} Live
              </span>
              <button
                type="button"
                onClick={handleSync}
                disabled={syncing}
                className="rounded-full bg-[#d2ff3a] hover:bg-[#dcff63] px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0f172a] transition cursor-pointer disabled:opacity-50"
              >
                {syncing ? "Syncing..." : "Sync Live"}
              </button>
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-xs font-bold text-mut">
              Connecting to live in-play pitch feeds...
            </div>
          ) : matches.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <p className="text-xs text-mut">
                No live matches are active at this exact minute.
              </p>
              <Link
                href="/sports?filter=upcoming"
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-panel-2 px-4 py-2 text-xs font-bold text-[#0f172a] dark:text-white hover:border-brand/50"
              >
                <span>Browse Upcoming Fixtures</span>
                <ArrowUpRightIcon width={13} height={13} />
              </Link>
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
