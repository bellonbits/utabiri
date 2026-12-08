"use client";

import Link from "next/link";
import {
  ActivityIcon,
  BasketballIcon,
  FootballIcon,
  TennisIcon,
  TrophyIcon,
} from "@/components/icons";

const SPORTS = [
  { id: "all", name: "All Sports", Icon: TrophyIcon },
  { id: "football", name: "Football", Icon: FootballIcon },
  { id: "basketball", name: "Basketball", Icon: BasketballIcon },
  { id: "tennis", name: "Tennis", Icon: TennisIcon },
  { id: "american-football", name: "American Football", Icon: TrophyIcon },
  { id: "hockey", name: "Ice Hockey", Icon: TrophyIcon },
  { id: "baseball", name: "Baseball", Icon: TrophyIcon },
  { id: "motorsport", name: "Motorsport", Icon: TrophyIcon },
  { id: "golf", name: "Golf", Icon: TrophyIcon },
];

export function SportsNav({
  activeSport = "all",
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
          <span>Live Scores</span>
        </Link>

        {SPORTS.map(({ id, name, Icon }) => {
          const isSelected = id === activeSport;
          return (
            <Link
              key={id}
              href={`/sports?sport=${id}&filter=${activeFilter}`}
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
            Live
          </Link>
          <Link
            href={`/sports?sport=${activeSport}&filter=upcoming`}
            className={`whitespace-nowrap transition hover:text-[#0f172a] dark:hover:text-white ${
              activeFilter === "upcoming" ? "text-brand font-extrabold" : ""
            }`}
          >
            Fixtures
          </Link>
          <Link
            href={`/sports?sport=${activeSport}&filter=finished`}
            className={`whitespace-nowrap transition hover:text-[#0f172a] dark:hover:text-white ${
              activeFilter === "finished" ? "text-brand font-extrabold" : ""
            }`}
          >
            Results
          </Link>
        </div>

        <span className="hidden sm:inline text-[11px] font-semibold text-mut">
          Worldwide Sports Information
        </span>
      </div>
    </div>
  );
}
