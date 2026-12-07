"use client";

import { Suspense } from "react";
import { BottomNav } from "@/components/bottom-nav";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { SaveopolyGame } from "@/components/games/saveopoly-game";
import { CoinsIcon, ShieldIcon } from "@/components/icons";

function GamesContent() {
  return (
    <main className="w-full pb-24 md:pb-12">
      {/* Top Educational Gaming Header Strip */}
      <div className="border-b border-line bg-panel px-4 py-4">
        <div className="mx-auto max-w-7xl flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[#164D38] text-[#d2ff3a] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em]">
                Financial Literacy Game
              </span>
              <span className="text-xs font-semibold text-mut flex items-center gap-1">
                <ShieldIcon className="h-3.5 w-3.5 text-[#55A878]" /> Zero Real-Money Gambling · Educational Virtual Coins
              </span>
            </div>
            <h1 className="mt-1.5 font-[family-name:var(--font-editorial)] text-xl md:text-2xl font-extrabold tracking-tight text-[#0f172a] dark:text-white">
              Save-opoly — Roll. Save. Build Your Future.
            </h1>
            <p className="text-xs text-mut">
              Navigate 32 financial spaces, grow your savings with 2% round interest, answer money challenges, and play solo or with friends.
            </p>
          </div>

          <div className="flex items-center gap-2.5 border border-line bg-panel-2 px-4 py-2 self-start sm:self-auto">
            <CoinsIcon className="h-4 w-4 text-[#164D38] dark:text-[#d2ff3a]" />
            <div className="text-xs">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-mut">Currency</span>
              <span className="font-extrabold text-[#0f172a] dark:text-white">Virtual Save Coins (SC)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Save-opoly Full-Bleed Workspace */}
      <div className="mx-auto max-w-7xl px-4 pt-4">
        <SaveopolyGame />
      </div>
    </main>
  );
}

export default function GamesPage() {
  return (
    <div className="min-h-dvh bg-ink">
      <Navbar />
      <Suspense fallback={<div className="p-12 text-center text-sm font-bold text-mut">Loading Save-opoly...</div>}>
        <GamesContent />
      </Suspense>
      <Footer />
      <BottomNav />
    </div>
  );
}
