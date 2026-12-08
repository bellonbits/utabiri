"use client";

import Link from "next/link";
import { ArrowUpRightIcon } from "@/components/icons";

export interface MatchData {
  id: string;
  sport_id: string;
  sport_name?: string;
  league_slug?: string;
  tournament_id: string;
  tournament_name?: string;
  home_team: string;
  away_team: string;
  home_logo?: string | null;
  away_logo?: string | null;
  start_time: string;
  status: string;
  status_detail?: string;
  minute: number | null;
  home_score: number;
  away_score: number;
  venue?: string | null;
}

function formatKickoff(iso: string): string {
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function MatchRow({ match }: { match: MatchData }) {
  const isLive = match.status === "live";
  const isFinished = match.status === "finished";

  return (
    <Link
      href={`/sports/match/${match.id}`}
      className="flex flex-col sm:flex-row sm:items-center justify-between px-4 py-3 gap-3 hover:bg-panel-2/60 transition group"
    >
      {/* Left: Status / Kickoff + Competition + Teams */}
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <div className="w-24 shrink-0">
          {isLive ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-600 animate-ping" />
              {match.minute !== null ? `${match.minute}'` : match.status_detail || "LIVE"}
            </span>
          ) : isFinished ? (
            <span className="inline-flex items-center rounded-full bg-panel-2 border border-line px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-mut">
              {match.status_detail || "FINAL"}
            </span>
          ) : (
            <span className="text-[11px] font-semibold text-mut block leading-tight">
              {formatKickoff(match.start_time)}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-mut mb-0.5">
            {match.sport_name && <span className="text-brand">{match.sport_name}</span>}
            {match.tournament_name && (
              <>
                <span>·</span>
                <span className="truncate">{match.tournament_name}</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs md:text-sm font-bold text-[#0f172a] dark:text-white truncate">
            {match.home_logo && (
              <img src={match.home_logo} alt="" className="h-4 w-4 object-contain shrink-0" />
            )}
            <span className="truncate">{match.home_team}</span>
            <span className="text-mut font-normal shrink-0">vs</span>
            {match.away_logo && (
              <img src={match.away_logo} alt="" className="h-4 w-4 object-contain shrink-0" />
            )}
            <span className="truncate">{match.away_team}</span>
          </div>
        </div>
      </div>

      {/* Right: Score + Match Centre link */}
      <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pl-24 sm:pl-0">
        {isLive || isFinished ? (
          <div className="flex items-center gap-2 font-mono text-sm font-extrabold">
            <span className={isLive ? "text-rose-600 dark:text-rose-400" : "text-[#0f172a] dark:text-white"}>
              {match.home_score}
            </span>
            <span className="text-mut-2">-</span>
            <span className={isLive ? "text-rose-600 dark:text-rose-400" : "text-[#0f172a] dark:text-white"}>
              {match.away_score}
            </span>
          </div>
        ) : (
          <span className="text-[11px] font-semibold text-mut-2">Scheduled</span>
        )}

        <span className="inline-flex items-center gap-1 rounded-full border border-line bg-panel-2 px-3 py-1 text-[11px] font-bold text-[#0f172a] dark:text-white group-hover:border-brand/50 group-hover:text-brand transition">
          <span>Match Centre</span>
          <ArrowUpRightIcon width={12} height={12} />
        </span>
      </div>
    </Link>
  );
}
