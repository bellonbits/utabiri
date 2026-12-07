"use client";

import Link from "next/link";
import {
  ActivityIcon,
  ArrowUpRightIcon,
  BasketballIcon,
  CricketIcon,
  FootballIcon,
  RugbyIcon,
  TennisIcon,
  TrophyIcon,
  VirtualsIcon,
} from "@/components/icons";

const SPORTS = [
  { id: "football", name: "Football", Icon: FootballIcon },
  { id: "basketball", name: "Basketball", Icon: BasketballIcon },
  { id: "tennis", name: "Tennis", Icon: TennisIcon },
  { id: "rugby", name: "Rugby", Icon: RugbyIcon },
  { id: "cricket", name: "Cricket", Icon: CricketIcon },
  { id: "virtuals", name: "Virtuals", Icon: VirtualsIcon },
];

export function SportsNav({
  activeSport = "football",
  activeFilter = "all",
}: {
  activeSport?: string;
  activeFilter?: string;
}) {
  return (
    <div className="border-b border-line bg-panel sticky top-14 z-30">
      {/* Sticky Sport Pill Bar */}
      <div className="mx-auto max-w-screen-2xl flex items-center gap-1.5 overflow-x-auto no-scrollbar px-4 py-2.5 border-b border-line">
        <Link
          href="/live"
          className="flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider bg-rose-500/10 border border-rose-500/25 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 shrink-0 transition"
        >
          <ActivityIcon width={13} height={13} className="animate-pulse text-rose-600 dark:text-rose-400" />
          <span>Live Now</span>
        </Link>

        {SPORTS.map(({ id, name, Icon }) => {
          const isSelected = id === activeSport;
          return (
            <Link
              key={id}
              href={`/sports?sport=${id}`}
              className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold shrink-0 transition border ${
                isSelected
                  ? "border-[#0f172a] bg-[#0f172a] text-white dark:border-white dark:bg-white dark:text-[#0f172a]"
                  : "border-line bg-panel-2 text-mut hover:text-[#0f172a] dark:hover:text-white"
              }`}
            >
              <Icon width={14} height={14} />
              <span>{name}</span>
            </Link>
          );
        })}
      </div>

      {/* Sub-Filters Strip */}
      <div className="mx-auto max-w-screen-2xl flex items-center justify-between px-4 py-2 bg-panel-2/60 text-xs font-semibold">
        <div className="flex items-center gap-5 text-mut overflow-x-auto no-scrollbar">
          <Link
            href={`/sports?sport=${activeSport}&filter=all`}
            className={`whitespace-nowrap transition hover:text-[#0f172a] dark:hover:text-white ${
              activeFilter === "all" ? "text-brand font-extrabold" : ""
            }`}
          >
            All Matches
          </Link>
          <Link
            href={`/sports?sport=${activeSport}&filter=live`}
            className={`whitespace-nowrap transition hover:text-[#0f172a] dark:hover:text-white flex items-center gap-1.5 ${
              activeFilter === "live" ? "text-rose-600 dark:text-rose-400 font-extrabold" : ""
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-rose-600 animate-pulse" />
            Live In-Play
          </Link>
          <Link
            href={`/sports?sport=${activeSport}&filter=today`}
            className={`whitespace-nowrap transition hover:text-[#0f172a] dark:hover:text-white ${
              activeFilter === "today" ? "text-brand font-extrabold" : ""
            }`}
          >
            Today
          </Link>
          <Link
            href={`/sports?sport=${activeSport}&filter=upcoming`}
            className={`whitespace-nowrap transition hover:text-[#0f172a] dark:hover:text-white ${
              activeFilter === "upcoming" ? "text-brand font-extrabold" : ""
            }`}
          >
            Upcoming
          </Link>
        </div>

        <Link
          href="/predictor"
          className="hidden sm:inline-flex items-center gap-1 text-xs font-bold text-brand hover:underline shrink-0"
        >
          <span>Poisson Predictor</span>
          <ArrowUpRightIcon width={13} height={13} />
        </Link>
      </div>

      {/* Full-Width Dark Teal & Volt Lime Jackpot Strip */}
      <div className="bg-[#042a27] text-white px-4 py-2 border-b border-line">
        <div className="mx-auto max-w-screen-2xl flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <TrophyIcon width={16} height={16} className="text-[#d2ff3a] shrink-0" />
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#d2ff3a]">
              Mega Jackpot
            </span>
            <span className="text-xs text-slate-200">
              Prize Pool: <strong className="font-mono text-white">15,000,000 KES</strong> (13 Matches)
            </span>
          </div>
          <Link
            href="/sports/jackpot"
            className="inline-flex items-center gap-2 rounded-full bg-[#d2ff3a] hover:bg-[#dcff63] pl-3.5 pr-1.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#0f172a] transition active:scale-95 shrink-0"
          >
            <span>Enter for 50 Coins</span>
            <span className="grid h-5 w-5 place-items-center rounded-full bg-[#0f172a] text-white">
              <ArrowUpRightIcon width={11} height={11} />
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
