"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { BottomNav } from "@/components/bottom-nav";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { AviatorGame } from "@/components/games/aviator-game";
import { ChessGame } from "@/components/games/chess-game";
import { SpinTheWheelGame } from "@/components/games/wheel-game";
import { useGameWallet } from "@/lib/game-wallet";
import { PlaneIcon, DiscIcon, CastleIcon, CoinsIcon, ShieldIcon } from "@/components/icons";

export type GameTab = "aviator" | "wheel" | "chess";

interface GamesHubProps {
  defaultTab?: GameTab;
}

function GamesContent({ defaultTab = "aviator" }: GamesHubProps) {
  const searchParams = useSearchParams();
  const tabFromQuery = searchParams ? (searchParams.get("tab") as GameTab) : null;
  const [activeTab, setActiveTab] = useState<GameTab>(tabFromQuery || defaultTab);
  const { balance, refill } = useGameWallet();

  useEffect(() => {
    if (tabFromQuery && (tabFromQuery === "aviator" || tabFromQuery === "wheel" || tabFromQuery === "chess")) {
      setActiveTab(tabFromQuery);
    }
  }, [tabFromQuery]);

  return (
    <main className="w-full pb-24 md:pb-12">
      {/* Top Sportsbook Header Strip */}
      <div className="border-b border-line bg-panel px-4 py-4">
        <div className="mx-auto max-w-7xl flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[#042a27] text-[#d2ff3a] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em]">
                Utabiri Arcade
              </span>
              <span className="text-xs font-semibold text-mut flex items-center gap-1">
                <ShieldIcon className="h-3.5 w-3.5 text-emerald-500" /> Provably Fair Gaming
              </span>
            </div>
            <h1 className="mt-1.5 font-[family-name:var(--font-editorial)] text-xl md:text-2xl font-extrabold tracking-tight text-[#0f172a] dark:text-white">
              Interactive Games
            </h1>
            <p className="text-xs text-mut">
              Aviator crash curve, fortune wheel multipliers, and Chess Master with Stockfish AI analysis.
            </p>
          </div>

          {/* Balance & Refill */}
          <div className="flex items-center gap-3 border border-line bg-panel-2 px-4 py-2 self-start sm:self-auto">
            <div className="flex flex-col">
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-mut">
                Wallet Balance
              </span>
              <span className="text-lg font-extrabold text-[#0f172a] dark:text-white flex items-center gap-1.5">
                <CoinsIcon className="h-4 w-4 text-amber-500" />
                {balance.toLocaleString()} <span className="text-xs text-mut font-bold">Coins</span>
              </span>
            </div>
            <button
              onClick={refill}
              className="rounded-full bg-[#d2ff3a] hover:bg-[#dcff63] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0f172a] transition cursor-pointer active:scale-95"
              title="Claim daily bonus coins"
            >
              +500 Free
            </button>
          </div>
        </div>
      </div>

      {/* Sub-Navigation Sport Tabs */}
      <div className="border-b border-line bg-panel px-4">
        <div className="mx-auto max-w-7xl flex items-center gap-2 overflow-x-auto py-2.5">
          <button
            onClick={() => setActiveTab("aviator")}
            className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition cursor-pointer border ${
              activeTab === "aviator"
                ? "border-[#0f172a] bg-[#0f172a] text-white dark:border-white dark:bg-white dark:text-[#0f172a]"
                : "border-line bg-panel text-mut hover:bg-panel-2 hover:text-[#0f172a] dark:hover:text-white"
            }`}
          >
            <PlaneIcon className="h-4 w-4" /> Aviator
          </button>

          <button
            onClick={() => setActiveTab("wheel")}
            className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition cursor-pointer border ${
              activeTab === "wheel"
                ? "border-[#0f172a] bg-[#0f172a] text-white dark:border-white dark:bg-white dark:text-[#0f172a]"
                : "border-line bg-panel text-mut hover:bg-panel-2 hover:text-[#0f172a] dark:hover:text-white"
            }`}
          >
            <DiscIcon className="h-4 w-4" /> Spin the Wheel
          </button>

          <button
            onClick={() => setActiveTab("chess")}
            className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition cursor-pointer border ${
              activeTab === "chess"
                ? "border-[#0f172a] bg-[#0f172a] text-white dark:border-white dark:bg-white dark:text-[#0f172a]"
                : "border-line bg-panel text-mut hover:bg-panel-2 hover:text-[#0f172a] dark:hover:text-white"
            }`}
          >
            <CastleIcon className="h-4 w-4" /> Chess Master
          </button>
        </div>
      </div>

      {/* Active Game Arena */}
      <div className="mx-auto max-w-7xl px-4 pt-4">
        {activeTab === "aviator" && <AviatorGame />}
        {activeTab === "wheel" && <SpinTheWheelGame />}
        {activeTab === "chess" && <ChessGame />}
      </div>
    </main>
  );
}

export function GamesHub({ defaultTab = "aviator" }: GamesHubProps) {
  return (
    <div className="min-h-dvh bg-ink">
      <Navbar />
      <Suspense fallback={<div className="p-12 text-center text-sm font-bold text-mut">Loading Games…</div>}>
        <GamesContent defaultTab={defaultTab} />
      </Suspense>
      <Footer />
      <BottomNav />
    </div>
  );
}

export default function GamesPage() {
  return <GamesHub defaultTab="aviator" />;
}
