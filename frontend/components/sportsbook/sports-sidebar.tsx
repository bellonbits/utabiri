"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ActivityIcon,
  BasketballIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  FootballIcon,
  TennisIcon,
  TrophyIcon,
} from "@/components/icons";

const WORLDWIDE_TREE = [
  {
    id: "football",
    name: "Football",
    Icon: FootballIcon,
    competitions: [
      { id: "t_eng_1", name: "Premier League" },
      { id: "t_esp_1", name: "La Liga" },
      { id: "t_uefa_champions", name: "UEFA Champions League" },
      { id: "t_ita_1", name: "Serie A" },
      { id: "t_ger_1", name: "Bundesliga" },
      { id: "t_fra_1", name: "Ligue 1" },
    ],
  },
  {
    id: "basketball",
    name: "Basketball",
    Icon: BasketballIcon,
    competitions: [
      { id: "t_nba", name: "NBA" },
      { id: "t_wnba", name: "WNBA" },
    ],
  },
  {
    id: "tennis",
    name: "Tennis",
    Icon: TennisIcon,
    competitions: [
      { id: "t_atp", name: "ATP Tour" },
      { id: "t_wta", name: "WTA Tour" },
    ],
  },
  {
    id: "american-football",
    name: "American Football",
    Icon: TrophyIcon,
    competitions: [
      { id: "t_nfl", name: "NFL" },
      { id: "t_college-football", name: "NCAA Football" },
    ],
  },
  {
    id: "hockey",
    name: "Ice Hockey",
    Icon: TrophyIcon,
    competitions: [{ id: "t_nhl", name: "NHL" }],
  },
  {
    id: "baseball",
    name: "Baseball",
    Icon: TrophyIcon,
    competitions: [{ id: "t_mlb", name: "MLB" }],
  },
  {
    id: "motorsport",
    name: "Motorsport",
    Icon: TrophyIcon,
    competitions: [{ id: "t_f1", name: "Formula 1" }],
  },
  {
    id: "golf",
    name: "Golf",
    Icon: TrophyIcon,
    competitions: [{ id: "t_pga", name: "PGA Tour" }],
  },
];

export function SportsSidebar({ activeSport = "all" }: { activeSport?: string }) {
  const [openSports, setOpenSports] = useState<Record<string, boolean>>({
    football: true,
    basketball: true,
  });

  const toggleSport = (id: string) => {
    setOpenSports((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <nav className="hidden md:flex flex-col w-60 shrink-0 border-r border-line bg-panel h-[calc(100vh-3.5rem)] sticky top-14 overflow-y-auto">
      <Link
        href="/live"
        className="flex items-center justify-between px-3 py-2.5 border-b border-line bg-rose-500/10 hover:bg-rose-500/15 text-rose-700 dark:text-rose-400 text-xs font-extrabold transition"
      >
        <div className="flex items-center gap-2">
          <ActivityIcon width={15} height={15} className="text-rose-600 dark:text-rose-400 animate-pulse" />
          <span>Live Scores</span>
        </div>
        <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-white">
          LIVE
        </span>
      </Link>

      <Link
        href="/sports?sport=all"
        className={`flex items-center gap-2 px-3 py-2.5 border-b border-line text-xs font-bold transition ${
          activeSport === "all"
            ? "text-brand bg-brand/5 font-extrabold"
            : "text-[#0f172a] dark:text-slate-200 hover:bg-panel-2"
        }`}
      >
        <TrophyIcon width={15} height={15} />
        <span>All Sports · Worldwide</span>
      </Link>

      <div className="divide-y divide-line/60">
        {WORLDWIDE_TREE.map(({ id, name, Icon, competitions }) => {
          const isCurrent = id === activeSport;
          const isOpen = !!openSports[id];

          return (
            <div key={id} className="py-1">
              <div className="flex items-center justify-between px-3 py-2">
                <Link
                  href={`/sports?sport=${id}`}
                  className={`flex items-center gap-2 text-xs font-bold transition ${
                    isCurrent
                      ? "text-brand font-extrabold"
                      : "text-[#0f172a] dark:text-slate-200 hover:text-brand"
                  }`}
                >
                  <Icon width={15} height={15} className={isCurrent ? "text-brand" : "text-mut"} />
                  <span>{name}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => toggleSport(id)}
                  aria-label={`Toggle ${name} competitions`}
                  className="p-1 text-mut hover:text-[#0f172a] dark:hover:text-white cursor-pointer"
                >
                  {isOpen ? <ChevronDownIcon width={12} height={12} /> : <ChevronRightIcon width={12} height={12} />}
                </button>
              </div>

              {isOpen && (
                <div className="pl-6 pr-2 pb-1.5 space-y-0.5">
                  {competitions.map((c) => (
                    <Link
                      key={c.id}
                      href={`/sports?sport=${id}&tournament=${c.id}`}
                      className="block py-1 text-[11px] text-mut hover:text-brand truncate font-medium"
                    >
                      {c.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </nav>
  );
}
