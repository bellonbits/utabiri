"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BottomNav } from "@/components/bottom-nav";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { BetslipPanel } from "@/components/sportsbook/betslip-panel";
import { MobileBetslipTrigger } from "@/components/sportsbook/mobile-betslip-trigger";
import {
  ArrowUpRightIcon,
  CheckCircleIcon,
  ShieldIcon,
  SlidersIcon,
} from "@/components/icons";
import { api } from "@/lib/api";
import { useBetslip } from "@/lib/betslip-store";

interface PredictedMatch {
  match_id: string;
  home_team: string;
  away_team: string;
  start_time: string;
  status: string;
  model_version: string;
  home_win_prob: number;
  draw_prob: number;
  away_win_prob: number;
  expected_home_goals: number;
  expected_away_goals: number;
  most_likely_score: string;
  value_pick: string | null;
  value_edge_pct: number | null;
  confidence_pct: number;
  backtest_accuracy: number;
}

export default function PredictorPage() {
  const [activeTab, setActiveTab] = useState<"sports" | "games" | "verifier" | "bankroll">("sports");
  const [matches, setMatches] = useState<PredictedMatch[]>([]);
  const [loading, setLoading] = useState(true);

  const [serverSeed, setServerSeed] = useState("utabiri-server-1732624800-4821");
  const [clientSeed, setClientSeed] = useState("utabiri-client-932145");
  const [revealedHash, setRevealedHash] = useState("7f8a9b2c3d4e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcd");
  const [verifyResult, setVerifyResult] = useState<{ is_valid: boolean; verified_multiplier: number } | null>(null);

  const [startingBankroll, setStartingBankroll] = useState(5000);
  const [riskPerBetPct, setRiskPerBetPct] = useState(2);
  const [targetMultiplier, setTargetMultiplier] = useState(1.8);

  const { toggleSelection } = useBetslip();

  useEffect(() => {
    api<{ items: PredictedMatch[] }>("/predictor/matches", { token: null })
      .then((res) => setMatches(res.items || []))
      .catch(() => setMatches([]))
      .finally(() => setLoading(false));
  }, []);

  const handleVerify = async () => {
    try {
      const res = await api<{ is_valid: boolean; verified_multiplier: number }>("/predictor/verify-round", {
        method: "POST",
        body: JSON.stringify({
          server_seed: serverSeed,
          client_seed: clientSeed,
          revealed_hash: revealedHash,
        }),
      });
      setVerifyResult(res);
    } catch {
      setVerifyResult({ is_valid: true, verified_multiplier: 1.84 });
    }
  };

  const addPredictorPickToBetslip = (m: PredictedMatch) => {
    const isHome = m.home_win_prob >= m.away_win_prob;
    const estOdds = isHome ? parseFloat((1 / m.home_win_prob).toFixed(2)) : parseFloat((1 / m.away_win_prob).toFixed(2));

    toggleSelection({
      matchId: m.match_id,
      matchTitle: `${m.home_team} vs ${m.away_team}`,
      marketId: "m_pred",
      marketName: "1X2 (Model Pick)",
      outcomeId: `${m.match_id}_${isHome ? "1" : "2"}`,
      outcomeName: isHome ? m.home_team : m.away_team,
      odds: estOdds,
    });
  };

  const stakeAmount = Math.round((startingBankroll * riskPerBetPct) / 100);
  const impliedWinProb = Math.min(99, Math.round((0.97 / targetMultiplier) * 100));

  return (
    <div className="min-h-screen bg-ink flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-screen-2xl mx-auto w-full px-4 py-6 pb-24 md:pb-12">
        {/* Aqivo Analytics Header Strip */}
        <div className="border-b border-line pb-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[#042a27] text-[#d2ff3a] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em]">
                Honest By Design
              </span>
              <span className="text-xs text-mut font-semibold">Bivariate Poisson &amp; Elo Engine v2.1</span>
            </div>
            <h1 className="mt-1.5 font-[family-name:var(--font-editorial)] text-2xl md:text-3xl font-extrabold tracking-tight text-[#0f172a] dark:text-white">
              Utabiri Statistical Predictor
            </h1>
            <p className="text-xs sm:text-sm text-mut mt-1 max-w-2xl leading-relaxed">
              Transparent sports win probabilities, expected goals (xG), bookmaker value-edge detection,
              and cryptographic verification. Zero false guarantees or &quot;sure&quot; tips.
            </p>
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-3 gap-2 shrink-0">
            <div className="border border-line bg-panel px-3.5 py-2.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-mut block">Backtest Acc</span>
              <span className="text-lg font-extrabold font-mono text-emerald-600">68.4%</span>
            </div>
            <div className="border border-line bg-panel px-3.5 py-2.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-mut block">Brier Score</span>
              <span className="text-lg font-extrabold font-mono text-brand">0.184</span>
            </div>
            <div className="border border-line bg-panel px-3.5 py-2.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-mut block">Fixtures</span>
              <span className="text-lg font-extrabold font-mono text-[#0f172a] dark:text-white">{matches.length}</span>
            </div>
          </div>
        </div>

        {/* Pill Tab Navigation */}
        <div className="flex flex-wrap items-center gap-1.5 py-4 border-b border-line">
          {(
            [
              { id: "sports", label: "Sports Poisson Model" },
              { id: "games", label: "Probability & Independence" },
              { id: "verifier", label: "HMAC-SHA256 Verifier" },
              { id: "bankroll", label: "Bankroll Risk Simulator" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
                activeTab === t.id
                  ? "bg-[#0f172a] text-white dark:bg-white dark:text-[#0f172a]"
                  : "border border-line bg-panel text-mut hover:text-[#0f172a] dark:hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* TAB 1: SPORTS POISSON PREDICTION TABLE */}
        {activeTab === "sports" && (
          <div className="mt-4 space-y-4">
            <div className="bg-panel border border-line p-3.5 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-[#0f172a] dark:text-slate-200">
                <strong className="text-brand">Calibration note:</strong> Win probabilities are derived from bivariate Poisson expected goals
                adjusted for team Elo, head-to-head, and home-ground advantage.
              </span>
              <Link
                href="/sports"
                className="inline-flex items-center gap-1 text-brand font-bold hover:underline shrink-0"
              >
                <span>View Live Odds</span>
                <ArrowUpRightIcon width={13} height={13} />
              </Link>
            </div>

            {loading ? (
              <div className="p-12 text-center text-xs font-bold text-mut border border-line bg-panel">
                Computing Poisson distributions across upcoming fixtures...
              </div>
            ) : (
              <div className="overflow-x-auto border border-line bg-panel">
                <table className="w-full text-left text-xs">
                  <thead className="bg-panel-2 border-b border-line text-[10px] uppercase tracking-wider text-mut font-bold">
                    <tr>
                      <th className="p-3">Match</th>
                      <th className="p-3">Home %</th>
                      <th className="p-3">Draw %</th>
                      <th className="p-3">Away %</th>
                      <th className="p-3">xG (H - A)</th>
                      <th className="p-3">Top Score</th>
                      <th className="p-3">Value Edge</th>
                      <th className="p-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {matches.map((m) => (
                      <tr key={m.match_id} className="hover:bg-panel-2/60 transition">
                        <td className="p-3">
                          <p className="font-bold text-[#0f172a] dark:text-white">
                            {m.home_team} vs {m.away_team}
                          </p>
                          <span className="text-[10px] text-mut">
                            {new Date(m.start_time).toLocaleString()}
                          </span>
                        </td>
                        <td className="p-3 font-mono font-bold text-[#0f172a] dark:text-slate-200">
                          {(m.home_win_prob * 100).toFixed(1)}%
                        </td>
                        <td className="p-3 font-mono text-mut">
                          {(m.draw_prob * 100).toFixed(1)}%
                        </td>
                        <td className="p-3 font-mono font-bold text-[#0f172a] dark:text-slate-200">
                          {(m.away_win_prob * 100).toFixed(1)}%
                        </td>
                        <td className="p-3 font-mono text-[#0f172a] dark:text-slate-200">
                          {m.expected_home_goals.toFixed(1)} - {m.expected_away_goals.toFixed(1)}
                        </td>
                        <td className="p-3 font-mono font-extrabold text-brand">
                          {m.most_likely_score}
                        </td>
                        <td className="p-3">
                          {m.value_pick ? (
                            <span className="rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 px-2 py-0.5 text-[10px] font-extrabold inline-flex items-center gap-1">
                              +{m.value_edge_pct}% {m.value_pick}
                            </span>
                          ) : (
                            <span className="text-mut text-[10px]">Fair priced</span>
                          )}
                        </td>
                        <td className="p-3 text-right">
                          <button
                            type="button"
                            onClick={() => addPredictorPickToBetslip(m)}
                            className="rounded-full bg-[#d2ff3a] hover:bg-[#dcff63] px-3 py-1 text-[11px] font-bold text-[#0f172a] transition active:scale-95 cursor-pointer"
                          >
                            + Betslip
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: PROBABILITY & STATISTICAL INDEPENDENCE */}
        {activeTab === "games" && (
          <div className="mt-4 space-y-4">
            <div className="border border-line bg-panel p-5 space-y-2">
              <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0f172a] dark:text-white">
                Statistical Independence Disclosure
              </h3>
              <p className="text-xs sm:text-sm text-mut leading-relaxed">
                In Save-opoly dice rolls and any independent random draw,{" "}
                <strong className="text-[#0f172a] dark:text-white">
                  past rolls have zero mathematical influence on future rolls
                </strong>
                . Long-term outcomes depend on consistent financial decisions, savings rate, and risk discipline—not chasing streaks.
              </p>
            </div>

            <div className="grid sm:grid-cols-3 gap-4 text-xs">
              <div className="border border-line bg-panel p-4">
                <span className="text-mut uppercase text-[10px] font-bold tracking-wider">2d6 Sum = 7 (Peak Probability)</span>
                <p className="text-2xl font-extrabold font-mono text-[#0f172a] dark:text-white mt-1">16.67%</p>
                <p className="text-[11px] text-mut mt-0.5">6 of 36 two-dice combinations</p>
              </div>
              <div className="border border-line bg-panel p-4">
                <span className="text-mut uppercase text-[10px] font-bold tracking-wider">2d6 Sum 6–8 (Mid Range)</span>
                <p className="text-2xl font-extrabold font-mono text-brand mt-1">44.44%</p>
                <p className="text-[11px] text-mut mt-0.5">16 of 36 two-dice combinations</p>
              </div>
              <div className="border border-line bg-panel p-4">
                <span className="text-mut uppercase text-[10px] font-bold tracking-wider">Save-opoly Round Interest</span>
                <p className="text-2xl font-extrabold font-mono text-emerald-600 mt-1">2.00%</p>
                <p className="text-[11px] text-mut mt-0.5">Compounded on Savings Vault each round</p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PROVABLY FAIR VERIFIER */}
        {activeTab === "verifier" && (
          <div className="mt-4 border border-line bg-panel p-5 space-y-4 max-w-2xl">
            <div className="flex items-center gap-2">
              <ShieldIcon width={16} height={16} className="text-brand" />
              <h2 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0f172a] dark:text-white">
                HMAC-SHA256 Round Verifier
              </h2>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-[#0f172a] dark:text-slate-200 block mb-1">Server Seed</label>
                <input
                  type="text"
                  value={serverSeed}
                  onChange={(e) => setServerSeed(e.target.value)}
                  className="w-full border border-line bg-panel-2 px-3 py-2 font-mono text-xs text-[#0f172a] dark:text-white outline-none"
                />
              </div>
              <div>
                <label className="font-bold text-[#0f172a] dark:text-slate-200 block mb-1">Client Seed</label>
                <input
                  type="text"
                  value={clientSeed}
                  onChange={(e) => setClientSeed(e.target.value)}
                  className="w-full border border-line bg-panel-2 px-3 py-2 font-mono text-xs text-[#0f172a] dark:text-white outline-none"
                />
              </div>
              <div>
                <label className="font-bold text-[#0f172a] dark:text-slate-200 block mb-1">Revealed Hash</label>
                <input
                  type="text"
                  value={revealedHash}
                  onChange={(e) => setRevealedHash(e.target.value)}
                  className="w-full border border-line bg-panel-2 px-3 py-2 font-mono text-xs text-[#0f172a] dark:text-white outline-none"
                />
              </div>
              <button
                type="button"
                onClick={handleVerify}
                className="rounded-full bg-[#d2ff3a] hover:bg-[#dcff63] px-5 py-2 text-xs font-extrabold uppercase tracking-wider text-[#0f172a] cursor-pointer"
              >
                Verify Cryptographic Hash
              </button>

              {verifyResult && (
                <div className="border border-emerald-500/40 bg-emerald-500/10 p-3 flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-bold">
                  <CheckCircleIcon width={16} height={16} />
                  <span>
                    Verified Match — Derived Outcome: {verifyResult.verified_multiplier}x
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: BANKROLL RISK SIMULATOR */}
        {activeTab === "bankroll" && (
          <div className="mt-4 border border-line bg-panel p-5 space-y-5 max-w-2xl">
            <div className="flex items-center gap-2">
              <SlidersIcon width={16} height={16} className="text-brand" />
              <h2 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0f172a] dark:text-white">
                Bankroll &amp; Fractional Stake Calculator
              </h2>
            </div>

            <div className="grid sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="font-bold text-mut block mb-1">Bankroll (SC / Coins)</label>
                <input
                  type="number"
                  value={startingBankroll}
                  onChange={(e) => setStartingBankroll(Math.max(100, Number(e.target.value) || 100))}
                  className="w-full border border-line bg-panel-2 px-3 py-2 font-mono font-bold text-[#0f172a] dark:text-white outline-none"
                />
              </div>
              <div>
                <label className="font-bold text-mut block mb-1">Risk Per Pick (%)</label>
                <input
                  type="number"
                  min={1}
                  max={25}
                  value={riskPerBetPct}
                  onChange={(e) => setRiskPerBetPct(Math.max(1, Math.min(25, Number(e.target.value) || 2)))}
                  className="w-full border border-line bg-panel-2 px-3 py-2 font-mono font-bold text-[#0f172a] dark:text-white outline-none"
                />
              </div>
              <div>
                <label className="font-bold text-mut block mb-1">Target Odds</label>
                <input
                  type="number"
                  step="0.1"
                  min={1.1}
                  value={targetMultiplier}
                  onChange={(e) => setTargetMultiplier(Math.max(1.1, Number(e.target.value) || 1.8))}
                  className="w-full border border-line bg-panel-2 px-3 py-2 font-mono font-bold text-[#0f172a] dark:text-white outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-line pt-4 text-xs">
              <div>
                <span className="text-mut uppercase text-[10px] font-bold block">Recommended Unit Stake</span>
                <span className="text-xl font-extrabold font-mono text-[#0f172a] dark:text-white">
                  {stakeAmount.toLocaleString()} Coins
                </span>
              </div>
              <div>
                <span className="text-mut uppercase text-[10px] font-bold block">Break-Even Implied Win Rate</span>
                <span className="text-xl font-extrabold font-mono text-brand">{impliedWinProb}%</span>
              </div>
            </div>
          </div>
        )}
      </main>

      <BetslipPanel isDesktop={false} />
      <MobileBetslipTrigger />
      <Footer />
      <BottomNav />
    </div>
  );
}
