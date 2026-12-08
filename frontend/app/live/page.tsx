"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { BottomNav } from "@/components/bottom-nav";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { MatchData, MatchRow } from "@/components/sportsbook/match-row";
import { SportsNav } from "@/components/sportsbook/sports-nav";
import { SportsSidebar } from "@/components/sportsbook/sports-sidebar";
import { ActivityIcon, ArrowUpRightIcon } from "@/components/icons";

export default function LiveSportsPage() {
  const [matches, setMatches] = useState<MatchData[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLive = useCallback(() => {
    fetch("/api/live-fixtures?status=live&sport=all", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((res) => setMatches(res.items || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchLive();
    const interval = setInterval(fetchLive, 10000);
    return () => clearInterval(interval);
  }, [fetchLive]);

  return (
    <div className="min-h-screen bg-ink flex flex-col">
      <Navbar />
      <SportsNav activeSport="all" activeFilter="live" />

      <div className="flex-1 flex max-w-screen-2xl mx-auto w-full">
        <SportsSidebar activeSport="all" />

        <main className="flex-1 min-w-0 bg-panel pb-24 md:pb-12">
          <div className="border-b border-line bg-rose-500/5 px-4 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em]">
                  <ActivityIcon width={12} height={12} className="animate-pulse" /> Live Scores
                </span>
                <span className="text-[11px] font-semibold text-mut">Worldwide real-time feed</span>
              </div>
              <h1 className="mt-1 font-[family-name:var(--font-editorial)] text-xl md:text-2xl font-extrabold tracking-tight text-[#0f172a] dark:text-white">
                Live Games Now
              </h1>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="border border-line bg-panel px-3 py-1.5 text-xs font-mono font-extrabold text-[#0f172a] dark:text-white">
                {matches.length} Live
              </span>
              <button
                type="button"
                onClick={fetchLive}
                className="rounded-full border border-line bg-panel px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0f172a] dark:text-white hover:border-brand/50 transition cursor-pointer"
              >
                Refresh
              </button>
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-xs font-bold text-mut">
              Connecting to live worldwide sports feeds...
            </div>
          ) : matches.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <p className="text-xs text-mut">
                No live matches are active right now across connected competitions.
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
      </div>

      <Footer />
      <BottomNav />
    </div>
  );
}
