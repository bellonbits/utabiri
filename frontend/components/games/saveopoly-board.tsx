"use client";

import {
  BOARD_SPACES,
  CATEGORY_STYLES,
  getGridPosition,
  type BoardSpace,
  type Player,
} from "./saveopoly-data";
import { CoinsIcon, ShieldIcon, SparklesIcon, TrophyIcon } from "@/components/icons";

function DieFace({ value, rolling }: { value: number; rolling: boolean }) {
  const pips: Record<number, number[]> = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8],
  };
  const active = pips[value] || [4];
  return (
    <div
      className={`grid h-11 w-11 grid-cols-3 grid-rows-3 gap-1 rounded-xl border border-slate-300 bg-white p-1.5 shadow-sm transition-transform dark:border-white/20 dark:bg-[#111a2e] ${
        rolling ? "animate-bounce" : ""
      }`}
    >
      {Array.from({ length: 9 }).map((_, idx) => (
        <span
          key={idx}
          className={`rounded-full ${
            active.includes(idx) ? "bg-[#164D38] dark:bg-[#d2ff3a]" : "bg-transparent"
          }`}
        />
      ))}
    </div>
  );
}

interface SaveopolyBoardProps {
  players: Player[];
  currentPlayerIndex: number;
  dice: [number, number];
  rolling: boolean;
  round: number;
  maxRounds: number;
  onSelectSpace?: (space: BoardSpace) => void;
  onRoll: () => void;
  canRoll: boolean;
  lastEventText: string;
}

export function SaveopolyBoard({
  players,
  currentPlayerIndex,
  dice,
  rolling,
  round,
  maxRounds,
  onSelectSpace,
  onRoll,
  canRoll,
  lastEventText,
}: SaveopolyBoardProps) {
  const activePlayer = players[currentPlayerIndex];

  return (
    <div className="w-full overflow-x-auto pb-2">
      <div className="mx-auto grid aspect-square w-full min-w-[330px] max-w-[660px] grid-cols-9 grid-rows-9 gap-0.5 border-2 border-[#164D38] bg-[#164D38]/15 p-0.5 dark:border-[#55A878]/50 dark:bg-[#0b1222]">
        {/* 32 Perimeter Board Spaces */}
        {BOARD_SPACES.map((space) => {
          const { row, col } = getGridPosition(space.pos);
          const style = CATEGORY_STYLES[space.category];
          const isCorner = space.pos % 8 === 0;
          const tokensHere = players.filter((pl) => pl.position === space.pos);

          return (
            <button
              key={space.pos}
              type="button"
              onClick={() => onSelectSpace?.(space)}
              style={{ gridRow: row, gridColumn: col }}
              title={`${space.name}: ${space.desc}`}
              className={`group relative flex flex-col justify-between overflow-hidden border border-line bg-[#F7F4EB] text-left transition hover:z-10 hover:ring-2 hover:ring-[#164D38] dark:bg-[#111a2e] dark:hover:ring-[#d2ff3a] cursor-pointer ${
                isCorner ? "bg-[#B8E3C7]/45 dark:bg-[#042a27]" : ""
              }`}
            >
              {/* Top Category Color Strip */}
              <div className={`h-1.5 w-full shrink-0 ${style.strip}`} />

              <div className="flex flex-1 flex-col justify-between p-0.5 sm:p-1">
                <span className={`text-[7px] sm:text-[8px] font-extrabold uppercase tracking-tight leading-none ${style.badge}`}>
                  {style.label}
                </span>

                <span className="line-clamp-2 text-[7px] sm:text-[9px] font-bold leading-tight text-[#0f172a] dark:text-slate-100">
                  {space.name}
                </span>

                <span className="text-[7px] sm:text-[8px] font-mono font-extrabold text-mut">
                  {space.amount > 0
                    ? `+${space.amount}`
                    : space.amount < 0
                    ? `${space.amount}`
                    : "CARD"}
                </span>
              </div>

              {/* Player Tokens on this Space */}
              {tokensHere.length > 0 && (
                <div className="absolute inset-x-0.5 bottom-0.5 flex flex-wrap justify-end gap-0.5 pointer-events-none">
                  {tokensHere.map((pl) => (
                    <span
                      key={pl.id}
                      style={{ backgroundColor: pl.color }}
                      className={`flex h-3.5 w-3.5 sm:h-4 sm:w-4 items-center justify-center rounded-full border border-white text-[7px] sm:text-[8px] font-black text-white shadow-sm ${
                        pl.id === activePlayer?.id ? "ring-2 ring-[#d2ff3a]" : ""
                      }`}
                    >
                      {pl.tokenLabel}
                    </span>
                  ))}
                </div>
              )}
            </button>
          );
        })}

        {/* Center 7x7 Arena */}
        <div
          style={{ gridRow: "2 / 9", gridColumn: "2 / 9" }}
          className="flex flex-col items-center justify-between bg-[#F7F4EB]/95 p-3 sm:p-5 text-center dark:bg-[#080d1a]/95"
        >
          {/* Header Logo & Round Pill */}
          <div className="flex w-full items-center justify-between gap-2">
            <span className="rounded-full bg-[#164D38] px-2.5 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#B8E3C7]">
              Round {round} / {maxRounds}
            </span>
            <span className="flex items-center gap-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-mut">
              <ShieldIcon width={12} height={12} className="text-[#55A878]" /> 2% Round Interest
            </span>
          </div>

          {/* Save-opoly Center Emblem */}
          <div className="my-1 flex flex-col items-center">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#164D38]/25 bg-[#B8E3C7]/40 px-3 py-1 dark:border-[#55A878]/30 dark:bg-[#042a27]">
              <CoinsIcon width={14} height={14} className="text-[#164D38] dark:text-[#d2ff3a]" />
              <span className="font-[family-name:var(--font-editorial)] text-sm sm:text-xl font-extrabold tracking-tight text-[#164D38] dark:text-white">
                Save-opoly
              </span>
            </div>
            <p className="mt-1 text-[9px] sm:text-[11px] font-semibold text-mut">
              Roll. Save. Make Decisions. Build Your Future.
            </p>
          </div>

          {/* Animated Dice & Roll Action */}
          <div className="flex flex-col items-center gap-2.5">
            <div className="flex items-center gap-2.5">
              <DieFace value={dice[0]} rolling={rolling} />
              <DieFace value={dice[1]} rolling={rolling} />
            </div>

            {activePlayer && (
              <div className="flex flex-col items-center gap-1.5">
                <span className="text-[10px] sm:text-xs font-bold text-[#0f172a] dark:text-white">
                  Turn:{" "}
                  <span style={{ color: activePlayer.color }} className="font-extrabold dark:text-[#d2ff3a]">
                    {activePlayer.name}
                  </span>{" "}
                  {activePlayer.isAI ? "(AI)" : ""}
                </span>

                {canRoll && !activePlayer.isAI && (
                  <button
                    type="button"
                    onClick={onRoll}
                    disabled={rolling}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#164D38] hover:bg-[#1e664b] px-5 py-2 text-xs font-extrabold uppercase tracking-wider text-white shadow-sm transition active:scale-95 disabled:opacity-50 dark:bg-[#d2ff3a] dark:text-[#0f172a] dark:hover:bg-[#dcff63] cursor-pointer"
                  >
                    <SparklesIcon width={14} height={14} />
                    {rolling ? "Rolling..." : "Roll Dice"}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Live Event Strip */}
          <div className="w-full border border-line bg-panel px-2.5 py-1.5 text-[10px] sm:text-xs font-medium text-[#0f172a] dark:text-slate-200 line-clamp-2">
            {lastEventText}
          </div>
        </div>
      </div>
    </div>
  );
}
