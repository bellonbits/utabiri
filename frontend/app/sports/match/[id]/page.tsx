"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { BottomNav } from "@/components/bottom-nav";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { SportsSidebar } from "@/components/sportsbook/sports-sidebar";
import { MatchData } from "@/components/sportsbook/match-row";

export default function MatchDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [match, setMatch] = useState<MatchData | null>(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    fetch(`/api/live-fixtures?id=${encodeURIComponent(id)}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (res && !res.error) setMatch(res);
        else setUnavailable(true);
      })
      .catch(() => setUnavailable(true));
  }, [id]);

  if (unavailable) {
    return (
      <div className="min-h-screen bg-ink flex flex-col">
        <Navbar />
        <main className="flex-1 mx-auto max-w-2xl px-4 py-16 text-center">
          <h1 className="text-xl font-extrabold text-[#0f172a] dark:text-white">Match details unavailable</h1>
          <p className="mt-2 text-xs text-mut">This fixture could not be found in the live feed.</p>
          <Link
            href="/sports"
            className="mt-4 inline-flex rounded-full border border-line bg-panel px-4 py-2 text-xs font-bold text-[#0f172a] dark:text-white"
          >
            Back to Sports Center
          </Link>
        </main>
        <Footer />
        <BottomNav />
      </div>
    );
  }

  if (!match) {
    return (
      <div className="min-h-screen bg-ink flex flex-col">
        <Navbar />
        <div className="flex-1 p-12 text-center text-xs font-bold text-mut">Loading Match Centre…</div>
        <Footer />
        <BottomNav />
      </div>
    );
  }

  const isLive = match.status === "live";
  const isFinished = match.status === "finished";

  return (
    <div className="min-h-screen bg-ink flex flex-col">
      <Navbar />

      <div className="flex-1 flex max-w-screen-2xl mx-auto w-full">
        <SportsSidebar activeSport={match.sport_id} />

        <main className="flex-1 min-w-0 bg-panel pb-24 md:pb-12">
          {/* Match Centre Scoreboard Header */}
          <div className="border-b border-line bg-[#042a27] text-white p-6">
            <div className="flex items-center gap-2 text-xs text-[#d2ff3a] font-bold mb-3">
              <Link href="/sports" className="hover:underline">Sports Center</Link>
              <span>/</span>
              <span>{match.sport_name || match.sport_id}</span>
              {match.tournament_name && (
                <>
                  <span>/</span>
                  <span>{match.tournament_name}</span>
                </>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-xl md:text-3xl font-extrabold tracking-tight">
                  {match.home_team} vs {match.away_team}
                </h1>
                <p className="text-xs text-slate-300 mt-1">
                  {new Date(match.start_time).toLocaleString()}
                  {match.venue ? ` · ${match.venue}` : ""}
                </p>
              </div>

              <div className="flex flex-col sm:items-end">
                {isLive || isFinished ? (
                  <div className="text-3xl font-mono font-black flex items-center gap-2">
                    <span>{match.home_score}</span>
                    <span className="text-slate-400">-</span>
                    <span>{match.away_score}</span>
                  </div>
                ) : (
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-wider">
                    Scheduled
                  </span>
                )}
                {isLive && (
                  <span className="text-xs font-black text-[#d2ff3a] animate-pulse mt-1">
                    {match.minute !== null ? `${match.minute}' LIVE` : match.status_detail || "LIVE"}
                  </span>
                )}
                {isFinished && (
                  <span className="text-xs font-bold text-slate-300 mt-1">
                    {match.status_detail || "Final"}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Match Summary Details */}
          <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-line">
            <div className="border border-line bg-panel-2 p-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-mut">Competition</span>
              <p className="mt-1 text-sm font-bold text-[#0f172a] dark:text-white">
                {match.tournament_name || "International"}
              </p>
            </div>
            <div className="border border-line bg-panel-2 p-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-mut">Status</span>
              <p className="mt-1 text-sm font-bold text-[#0f172a] dark:text-white capitalize">
                {match.status_detail || match.status}
              </p>
            </div>
            <div className="border border-line bg-panel-2 p-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-mut">Venue</span>
              <p className="mt-1 text-sm font-bold text-[#0f172a] dark:text-white">
                {match.venue || "Worldwide Broadcast"}
              </p>
            </div>
          </div>
        </main>
      </div>

      <Footer />
      <BottomNav />
    </div>
  );
}
