"use client";

import { useEffect, useState } from "react";
import { sfx } from "@/lib/game-audio";
import { useSession } from "@/lib/session";
import {
  BOARD_SPACES,
  calculateScore,
  QUIZ_QUESTIONS,
  SURPRISE_CARDS,
  type AIPersonality,
  type BoardSpace,
  type Player,
  type QuizQuestion,
  type SurpriseCard,
} from "./saveopoly-data";
import { SaveopolyBoard } from "./saveopoly-board";
import {
  AlertCircleIcon,
  BotIcon,
  CheckCircleIcon,
  CoinsIcon,
  FileTextIcon,
  ShieldIcon,
  SparklesIcon,
  TrophyIcon,
  UserIcon,
  XCircleIcon,
} from "@/components/icons";

type ViewTab = "setup" | "play" | "learn" | "results";
type GameMode = "single" | "local" | "online";
type AIDifficulty = "easy" | "medium" | "hard";

const PLAYER_COLORS = ["#164D38", "#0a74cc", "#d97706", "#7c3aed"];

interface PendingEvent {
  type: "quiz" | "decision" | "surprise";
  space: BoardSpace;
  quiz?: QuizQuestion;
  selectedOption?: number;
  quizFeedback?: { isCorrect: boolean; explanation: string };
  surprise?: SurpriseCard;
}

export function SaveopolyGame() {
  const user = useSession();

  const [view, setView] = useState<ViewTab>("setup");
  const [mode, setMode] = useState<GameMode>("single");
  const [playerName, setPlayerName] = useState("Player 1");
  const [aiCount, setAiCount] = useState(2);
  const [aiDifficulty, setAiDifficulty] = useState<AIDifficulty>("medium");
  const [maxRounds, setMaxRounds] = useState(8);
  const [savingsGoal, setSavingsGoal] = useState(600);
  const [localNames, setLocalNames] = useState(["Player 1", "Player 2"]);

  // Online room state
  const [roomCode, setRoomCode] = useState("");
  const [joinCodeInput, setJoinCodeInput] = useState("");
  const [onlineStatusMsg, setOnlineStatusMsg] = useState<string | null>(null);

  // Active game state
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [round, setRound] = useState(1);
  const [dice, setDice] = useState<[number, number]>([3, 4]);
  const [rolling, setRolling] = useState(false);
  const [pendingEvent, setPendingEvent] = useState<PendingEvent | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const [lastEventText, setLastEventText] = useState("Roll the dice to begin your financial journey.");
  const [inspectedSpace, setInspectedSpace] = useState<BoardSpace | null>(null);

  // Learning Centre state
  const [learnDifficulty, setLearnDifficulty] = useState<"All" | "Beginner" | "Intermediate" | "Advanced">("All");
  const [learnAnswers, setLearnAnswers] = useState<Record<string, number>>({});
  const [learnPoints, setLearnPoints] = useState(0);

  useEffect(() => {
    if (user?.display_name) {
      setPlayerName(user.display_name);
    }
  }, [user?.display_name]);

  const addLog = (msg: string) => {
    setLogs((prev) => [msg, ...prev.slice(0, 29)]);
    setLastEventText(msg);
  };

  const makePlayer = (
    id: string,
    name: string,
    idx: number,
    isAI: boolean,
    personality?: AIPersonality
  ): Player => ({
    id,
    name,
    isAI,
    personality,
    position: 0,
    cash: 1000,
    savings: 0,
    investments: 0,
    totalEarned: 1000,
    totalExpenses: 0,
    knowledgePoints: 0,
    decisionPoints: 0,
    quizzesCorrect: 0,
    quizzesAttempted: 0,
    goalCompleted: false,
    color: PLAYER_COLORS[idx % PLAYER_COLORS.length],
    tokenLabel: name.slice(0, 2).toUpperCase(),
  });

  const startSingleOrLocalGame = () => {
    const list: Player[] = [];
    if (mode === "single") {
      list.push(makePlayer("p1", playerName.trim() || "You", 0, false));
      const aiProfiles: { name: string; p: AIPersonality }[] = [
        { name: "The Saver (AI)", p: "saver" },
        { name: "Entrepreneur (AI)", p: "entrepreneur" },
        { name: "The Spender (AI)", p: "spender" },
      ];
      for (let i = 0; i < aiCount; i++) {
        const prof = aiProfiles[i % aiProfiles.length];
        list.push(makePlayer(`ai${i + 1}`, prof.name, i + 1, true, prof.p));
      }
    } else {
      localNames.forEach((n, i) => {
        list.push(makePlayer(`p${i + 1}`, n.trim() || `Player ${i + 1}`, i, false));
      });
    }

    setPlayers(list);
    setCurrentIdx(0);
    setRound(1);
    setDice([1, 1]);
    setPendingEvent(null);
    setLogs(["Game started. Every player starts with SC 1,000 and SC 0 savings."]);
    setLastEventText(`${list[0].name}'s turn. Roll the dice!`);
    setView("play");
  };

  const createOnlineRoom = async () => {
    setOnlineStatusMsg(null);
    try {
      const res = await fetch("/backend/saveopoly/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          host_name: playerName.trim() || "Host",
          max_rounds: maxRounds,
          savings_goal: savingsGoal,
        }),
      });
      if (!res.ok) throw new Error("Failed to create room");
      const room = await res.json();
      setRoomCode(room.code);
      setOnlineStatusMsg(`Room ${room.code} created! Share this code with friends.`);
    } catch {
      setOnlineStatusMsg("Could not reach multiplayer server. You can still play Single-player or Local Pass & Play.");
    }
  };

  const joinOnlineRoom = async () => {
    if (!joinCodeInput.trim()) return;
    setOnlineStatusMsg(null);
    try {
      const res = await fetch("/backend/saveopoly/rooms/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: joinCodeInput.trim().toUpperCase(),
          player_name: playerName.trim() || "Guest",
        }),
      });
      if (!res.ok) {
        setOnlineStatusMsg("Room not found or full.");
        return;
      }
      const room = await res.json();
      setRoomCode(room.code);
      const mapped: Player[] = room.players.map((rp: { id: string; name: string; position: number; cash: number; savings: number; investments: number; knowledge_points: number; decision_points: number; color: string }, i: number) => ({
        ...makePlayer(rp.id, rp.name, i, false),
        position: rp.position,
        cash: rp.cash,
        savings: rp.savings,
        investments: rp.investments,
        knowledgePoints: rp.knowledge_points,
        decisionPoints: rp.decision_points,
      }));
      setPlayers(mapped);
      setRound(room.round);
      setCurrentIdx(room.turn_index);
      setLogs(room.logs || []);
      setView("play");
    } catch {
      setOnlineStatusMsg("Multiplayer server unreachable.");
    }
  };

  const advanceTurn = (updatedPlayers: Player[]) => {
    const nextIdx = (currentIdx + 1) % updatedPlayers.length;
    if (nextIdx === 0) {
      const nextRound = round + 1;
      // Apply 2% simulated round interest on savings
      const withInterest = updatedPlayers.map((pl) => {
        if (pl.savings > 0) {
          const interest = Math.max(1, Math.round(pl.savings * 0.02));
          const newSavings = pl.savings + interest;
          return {
            ...pl,
            savings: newSavings,
            totalEarned: pl.totalEarned + interest,
            goalCompleted: pl.goalCompleted || newSavings >= savingsGoal,
          };
        }
        return pl;
      });
      setPlayers(withInterest);
      if (nextRound > maxRounds) {
        addLog("Final round complete! Calculating Financial & Learning rankings.");
        setView("results");
        return;
      }
      setRound(nextRound);
      addLog(`Round ${nextRound} started. 2% simulated interest credited to all savings accounts.`);
    } else {
      setPlayers(updatedPlayers);
    }
    setCurrentIdx(nextIdx);
  };

  const handleSpaceArrival = (playerList: Player[], idx: number, space: BoardSpace) => {
    const p = playerList[idx];

    if (space.category === "go" || space.category === "income") {
      const next = playerList.map((pl, i) =>
        i === idx ? { ...pl, cash: pl.cash + space.amount, totalEarned: pl.totalEarned + space.amount } : pl
      );
      sfx.playWin();
      addLog(`${p.name} landed on ${space.name} and earned SC ${space.amount}.`);
      advanceTurn(next);
      return;
    }

    if (space.category === "expense" || space.category === "tax") {
      const cost = Math.abs(space.amount);
      if (p.isAI) {
        const next = playerList.map((pl, i) => {
          if (i !== idx) return pl;
          let cash = pl.cash - cost;
          let savings = pl.savings;
          if (cash < 0 && savings > 0) {
            const draw = Math.min(savings, Math.abs(cash));
            savings -= draw;
            cash += draw;
          }
          return { ...pl, cash: Math.max(0, cash), savings, totalExpenses: pl.totalExpenses + cost };
        });
        addLog(`${p.name} paid SC ${cost} for ${space.name}.`);
        advanceTurn(next);
        return;
      }
      setPendingEvent({ type: "decision", space });
      return;
    }

    if (space.category === "savings" || space.category === "investment" || space.category === "emergency") {
      if (p.isAI) {
        // AI personality behavior
        const shouldAct =
          p.personality === "saver"
            ? p.cash >= space.amount
            : p.personality === "entrepreneur"
            ? space.category === "investment" || p.cash >= space.amount + 150
            : aiDifficulty === "hard" && p.cash >= space.amount + 200;

        const next = playerList.map((pl, i) => {
          if (i !== idx || !shouldAct) return pl;
          const amt = Math.min(pl.cash, space.amount);
          if (space.category === "investment") {
            return {
              ...pl,
              cash: pl.cash - amt,
              investments: pl.investments + Math.round(amt * 1.15),
              decisionPoints: pl.decisionPoints + 25,
            };
          }
          const newSavings = pl.savings + amt;
          return {
            ...pl,
            cash: pl.cash - amt,
            savings: newSavings,
            decisionPoints: pl.decisionPoints + 25,
            goalCompleted: pl.goalCompleted || newSavings >= savingsGoal,
          };
        });
        addLog(
          shouldAct
            ? `${p.name} chose to ${space.category === "investment" ? "invest" : "save"} SC ${space.amount} at ${space.name}.`
            : `${p.name} skipped ${space.name} to keep cash liquid.`
        );
        advanceTurn(next);
        return;
      }
      setPendingEvent({ type: "decision", space });
      return;
    }

    if (space.category === "challenge") {
      const q = QUIZ_QUESTIONS[Math.floor(Math.random() * QUIZ_QUESTIONS.length)];
      if (p.isAI) {
        const aiSuccessChance = aiDifficulty === "hard" ? 0.85 : aiDifficulty === "medium" ? 0.65 : 0.4;
        const correct = Math.random() < aiSuccessChance;
        const next = playerList.map((pl, i) =>
          i === idx
            ? {
                ...pl,
                cash: pl.cash + (correct ? space.amount : 0),
                knowledgePoints: pl.knowledgePoints + (correct ? q.points : 0),
                quizzesCorrect: pl.quizzesCorrect + (correct ? 1 : 0),
                quizzesAttempted: pl.quizzesAttempted + 1,
              }
            : pl
        );
        addLog(
          correct
            ? `${p.name} answered a ${q.category} challenge correctly (+SC ${space.amount}).`
            : `${p.name} missed a ${q.category} challenge.`
        );
        advanceTurn(next);
        return;
      }
      setPendingEvent({ type: "quiz", space, quiz: q });
      return;
    }

    if (space.category === "surprise") {
      const card = SURPRISE_CARDS[Math.floor(Math.random() * SURPRISE_CARDS.length)];
      if (p.isAI) {
        const next = playerList.map((pl, i) => {
          if (i !== idx) return pl;
          const delta = card.amount;
          return {
            ...pl,
            cash: Math.max(0, pl.cash + delta),
            totalEarned: delta > 0 ? pl.totalEarned + delta : pl.totalEarned,
            totalExpenses: delta < 0 ? pl.totalExpenses + Math.abs(delta) : pl.totalExpenses,
          };
        });
        addLog(`${p.name} drew "${card.title}" (${card.amount >= 0 ? `+SC ${card.amount}` : `-SC ${Math.abs(card.amount)}`}).`);
        advanceTurn(next);
        return;
      }
      setPendingEvent({ type: "surprise", space, surprise: card });
    }
  };

  const rollDice = () => {
    if (rolling || pendingEvent || players.length === 0) return;
    setRolling(true);
    sfx.playTick();

    setTimeout(() => {
      const d1 = Math.floor(Math.random() * 6) + 1;
      const d2 = Math.floor(Math.random() * 6) + 1;
      const total = d1 + d2;
      setDice([d1, d2]);
      setRolling(false);

      const p = players[currentIdx];
      const oldPos = p.position;
      const newPos = (oldPos + total) % 32;
      const passedGo = oldPos + total >= 32;

      const updated = players.map((pl, i) => {
        if (i !== currentIdx) return pl;
        return {
          ...pl,
          position: newPos,
          cash: pl.cash + (passedGo ? 200 : 0),
          totalEarned: pl.totalEarned + (passedGo ? 200 : 0),
        };
      });

      if (passedGo) {
        addLog(`${p.name} rolled ${d1} + ${d2} = ${total}, passed GO (+SC 200), landed on ${BOARD_SPACES[newPos].name}.`);
      } else {
        addLog(`${p.name} rolled ${d1} + ${d2} = ${total} and landed on ${BOARD_SPACES[newPos].name}.`);
      }

      setPlayers(updated);
      handleSpaceArrival(updated, currentIdx, BOARD_SPACES[newPos]);
    }, 450);
  };

  // Trigger AI turn automatically
  useEffect(() => {
    if (view !== "play" || pendingEvent || rolling || players.length === 0) return;
    const active = players[currentIdx];
    if (active?.isAI) {
      const t = setTimeout(() => {
        rollDice();
      }, 950);
      return () => clearTimeout(t);
    }
  }, [view, currentIdx, pendingEvent, rolling, players]);

  const handleDecision = (accept: boolean) => {
    if (!pendingEvent) return;
    const { space } = pendingEvent;
    const p = players[currentIdx];

    const updated = players.map((pl, i) => {
      if (i !== currentIdx) return pl;

      if (space.category === "expense" || space.category === "tax") {
        const cost = Math.abs(space.amount);
        let cash = pl.cash - cost;
        let savings = pl.savings;
        if (cash < 0 && savings > 0) {
          const draw = Math.min(savings, Math.abs(cash));
          savings -= draw;
          cash += draw;
        }
        return { ...pl, cash: Math.max(0, cash), savings, totalExpenses: pl.totalExpenses + cost };
      }

      if (!accept) return pl;

      const amt = Math.min(pl.cash, space.amount);
      if (amt <= 0) return pl;

      if (space.category === "investment") {
        return {
          ...pl,
          cash: pl.cash - amt,
          investments: pl.investments + Math.round(amt * 1.18),
          decisionPoints: pl.decisionPoints + 25,
        };
      }

      // Savings or Emergency Fund
      const bonus = space.name === "Savings Match" ? 50 : 0;
      const newSavings = pl.savings + amt + bonus;
      return {
        ...pl,
        cash: pl.cash - amt,
        savings: newSavings,
        decisionPoints: pl.decisionPoints + 25,
        goalCompleted: pl.goalCompleted || newSavings >= savingsGoal,
      };
    });

    if (space.category === "expense" || space.category === "tax") {
      sfx.playCrash();
      addLog(`${p.name} paid SC ${Math.abs(space.amount)} for ${space.name}.`);
    } else if (accept) {
      sfx.playWin();
      addLog(`${p.name} completed ${space.name} (+25 Decision Points).`);
    } else {
      addLog(`${p.name} skipped ${space.name}.`);
    }

    setPendingEvent(null);
    advanceTurn(updated);
  };

  const handleQuizAnswer = (optionIdx: number) => {
    if (!pendingEvent?.quiz || pendingEvent.quizFeedback) return;
    const q = pendingEvent.quiz;
    const isCorrect = optionIdx === q.correct_index;
    if (isCorrect) sfx.playWin();
    else sfx.playCrash();

    setPendingEvent({
      ...pendingEvent,
      selectedOption: optionIdx,
      quizFeedback: { isCorrect, explanation: q.explanation },
    });
  };

  const closeQuizAndContinue = () => {
    if (!pendingEvent?.quiz || !pendingEvent.quizFeedback) return;
    const { space, quiz, quizFeedback } = pendingEvent;
    const p = players[currentIdx];

    const updated = players.map((pl, i) => {
      if (i !== currentIdx) return pl;
      return {
        ...pl,
        cash: pl.cash + (quizFeedback.isCorrect ? space.amount : 0),
        totalEarned: pl.totalEarned + (quizFeedback.isCorrect ? space.amount : 0),
        knowledgePoints: pl.knowledgePoints + (quizFeedback.isCorrect ? quiz.points : 0),
        quizzesCorrect: pl.quizzesCorrect + (quizFeedback.isCorrect ? 1 : 0),
        quizzesAttempted: pl.quizzesAttempted + 1,
      };
    });

    addLog(
      quizFeedback.isCorrect
        ? `${p.name} solved "${quiz.category}" quiz (+SC ${space.amount}, +${quiz.points} Knowledge Pts).`
        : `${p.name} reviewed "${quiz.category}" quiz explanation.`
    );
    setPendingEvent(null);
    advanceTurn(updated);
  };

  const closeSurpriseAndContinue = () => {
    if (!pendingEvent?.surprise) return;
    const card = pendingEvent.surprise;
    const p = players[currentIdx];
    const updated = players.map((pl, i) => {
      if (i !== currentIdx) return pl;
      const delta = card.amount;
      let cash = pl.cash + delta;
      let savings = pl.savings;
      if (cash < 0 && savings > 0) {
        const draw = Math.min(savings, Math.abs(cash));
        savings -= draw;
        cash += draw;
      }
      return {
        ...pl,
        cash: Math.max(0, cash),
        savings,
        totalEarned: delta > 0 ? pl.totalEarned + delta : pl.totalEarned,
        totalExpenses: delta < 0 ? pl.totalExpenses + Math.abs(delta) : pl.totalExpenses,
      };
    });
    if (card.amount >= 0) sfx.playWin();
    else sfx.playCrash();
    addLog(`${p.name}: ${card.title} (${card.amount >= 0 ? `+SC ${card.amount}` : `-SC ${Math.abs(card.amount)}`}).`);
    setPendingEvent(null);
    advanceTurn(updated);
  };

  const manualDepositSavings = (amt: number) => {
    const p = players[currentIdx];
    if (!p || p.isAI || p.cash < amt || pendingEvent) return;
    sfx.playWin();
    const updated = players.map((pl, i) => {
      if (i !== currentIdx) return pl;
      const newSavings = pl.savings + amt;
      return {
        ...pl,
        cash: pl.cash - amt,
        savings: newSavings,
        decisionPoints: pl.decisionPoints + 10,
        goalCompleted: pl.goalCompleted || newSavings >= savingsGoal,
      };
    });
    setPlayers(updated);
    addLog(`${p.name} deposited SC ${amt} into Savings Vault.`);
  };

  const manualWithdrawSavings = (amt: number) => {
    const p = players[currentIdx];
    if (!p || p.isAI || p.savings < amt || pendingEvent) return;
    sfx.playTick();
    const updated = players.map((pl, i) =>
      i === currentIdx ? { ...pl, cash: pl.cash + amt, savings: pl.savings - amt } : pl
    );
    setPlayers(updated);
    addLog(`${p.name} withdrew SC ${amt} from Savings Vault.`);
  };

  const activePlayer = players[currentIdx];
  const rankedPlayers = [...players].sort((a, b) => calculateScore(b).totalScore - calculateScore(a).totalScore);
  const filteredQuestions =
    learnDifficulty === "All"
      ? QUIZ_QUESTIONS
      : QUIZ_QUESTIONS.filter((q) => q.difficulty === learnDifficulty);

  return (
    <div className="w-full border border-line bg-panel text-[#0f172a] dark:text-[#e2e8f0]">
      {/* Save-opoly Sub-Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-panel-2 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#164D38] text-[#d2ff3a]">
            <CoinsIcon width={16} height={16} />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-[family-name:var(--font-editorial)] text-base sm:text-lg font-extrabold tracking-tight text-[#164D38] dark:text-white">
                Save-opoly
              </h2>
              <span className="rounded-full bg-[#B8E3C7]/60 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#164D38] dark:bg-[#042a27] dark:text-[#d2ff3a]">
                Financial Literacy
              </span>
            </div>
            <p className="text-[11px] text-mut">Roll. Save. Make Decisions. Build Your Future.</p>
          </div>
        </div>

        {/* Navigation Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "setup", label: "Setup" },
              { id: "play", label: "Board" },
              { id: "learn", label: "Learning Centre" },
              { id: "results", label: "Rankings" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                if (t.id === "play" && players.length === 0) {
                  startSingleOrLocalGame();
                } else {
                  setView(t.id);
                }
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                view === t.id
                  ? "bg-[#164D38] text-white dark:bg-[#d2ff3a] dark:text-[#0f172a]"
                  : "border border-line bg-panel text-mut hover:text-[#0f172a] dark:hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* VIEW 1: SETUP */}
      {view === "setup" && (
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] divide-y lg:divide-y-0 lg:divide-x divide-line">
          {/* Left: Mode & Player Configuration */}
          <div className="p-5 sm:p-6 space-y-5">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#55A878]">
                Step 1 · Select Game Mode
              </span>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "single", label: "vs Computer", sub: "1–3 AI Opponents" },
                    { id: "local", label: "Pass & Play", sub: "2–4 Local Players" },
                    { id: "online", label: "Private Room", sub: "Room Code" },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMode(m.id)}
                    className={`border p-3 text-left transition cursor-pointer ${
                      mode === m.id
                        ? "border-[#164D38] bg-[#B8E3C7]/35 dark:border-[#d2ff3a] dark:bg-[#042a27]"
                        : "border-line bg-panel-2 hover:bg-panel"
                    }`}
                  >
                    <span className="block text-xs font-extrabold text-[#0f172a] dark:text-white">{m.label}</span>
                    <span className="block text-[10px] text-mut mt-0.5">{m.sub}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Player Name & Mode Specifics */}
            {mode === "single" && (
              <div className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-mut mb-1">
                    Your Display Name
                  </label>
                  <input
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    className="w-full border border-line bg-panel-2 px-3 py-2 text-sm font-bold text-[#0f172a] dark:text-white outline-none"
                    placeholder="Enter your name"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-mut mb-1">
                      AI Opponents (1–3)
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[1, 2, 3].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setAiCount(n)}
                          className={`border py-2 text-xs font-extrabold cursor-pointer ${
                            aiCount === n
                              ? "border-[#164D38] bg-[#164D38] text-white dark:border-[#d2ff3a] dark:bg-[#d2ff3a] dark:text-[#0f172a]"
                              : "border-line bg-panel-2 text-mut"
                          }`}
                        >
                          {n} AI
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-mut mb-1">
                      AI Difficulty
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(["easy", "medium", "hard"] as const).map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setAiDifficulty(d)}
                          className={`border py-2 text-xs font-extrabold uppercase cursor-pointer ${
                            aiDifficulty === d
                              ? "border-[#164D38] bg-[#164D38] text-white dark:border-[#d2ff3a] dark:bg-[#d2ff3a] dark:text-[#0f172a]"
                              : "border-line bg-panel-2 text-mut"
                          }`}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {mode === "local" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-mut">
                    Local Players ({localNames.length}/4)
                  </span>
                  {localNames.length < 4 && (
                    <button
                      type="button"
                      onClick={() => setLocalNames([...localNames, `Player ${localNames.length + 1}`])}
                      className="text-xs font-bold text-brand hover:underline cursor-pointer"
                    >
                      + Add Player
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {localNames.map((n, idx) => (
                    <input
                      key={idx}
                      value={n}
                      onChange={(e) => {
                        const copy = [...localNames];
                        copy[idx] = e.target.value;
                        setLocalNames(copy);
                      }}
                      className="border border-line bg-panel-2 px-3 py-2 text-xs font-bold text-[#0f172a] dark:text-white outline-none"
                    />
                  ))}
                </div>
              </div>
            )}

            {mode === "online" && (
              <div className="space-y-4 border border-line bg-panel-2 p-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-mut mb-1">
                    Your Display Name
                  </label>
                  <input
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    className="w-full border border-line bg-panel px-3 py-2 text-xs font-bold text-[#0f172a] dark:text-white outline-none"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={createOnlineRoom}
                    className="rounded-full bg-[#164D38] px-4 py-2 text-xs font-bold text-white hover:bg-[#1e664b] cursor-pointer"
                  >
                    Create Private Room
                  </button>
                  <div className="flex flex-1 min-w-[180px] gap-1.5">
                    <input
                      value={joinCodeInput}
                      onChange={(e) => setJoinCodeInput(e.target.value)}
                      placeholder="Enter code (e.g. SAV-AB12)"
                      className="flex-1 border border-line bg-panel px-3 py-1.5 text-xs font-mono font-bold uppercase text-[#0f172a] dark:text-white outline-none"
                    />
                    <button
                      type="button"
                      onClick={joinOnlineRoom}
                      className="rounded-full bg-brand px-4 py-1.5 text-xs font-bold text-white cursor-pointer"
                    >
                      Join
                    </button>
                  </div>
                </div>
                {roomCode && (
                  <p className="text-xs font-mono font-bold text-[#164D38] dark:text-[#d2ff3a]">
                    Active Room Code: {roomCode}
                  </p>
                )}
                {onlineStatusMsg && <p className="text-xs text-mut">{onlineStatusMsg}</p>}
              </div>
            )}

            {/* Game Duration & Savings Goal */}
            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-line">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-mut mb-1">
                  Game Length
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[5, 8, 12].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setMaxRounds(r)}
                      className={`border py-1.5 text-xs font-bold cursor-pointer ${
                        maxRounds === r
                          ? "border-[#164D38] bg-[#164D38] text-white dark:border-[#d2ff3a] dark:bg-[#d2ff3a] dark:text-[#0f172a]"
                          : "border-line bg-panel-2 text-mut"
                      }`}
                    >
                      {r} Rounds
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-mut mb-1">
                  Savings Target (SC)
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[400, 600, 1000].map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setSavingsGoal(g)}
                      className={`border py-1.5 text-xs font-bold cursor-pointer ${
                        savingsGoal === g
                          ? "border-[#164D38] bg-[#164D38] text-white dark:border-[#d2ff3a] dark:bg-[#d2ff3a] dark:text-[#0f172a]"
                          : "border-line bg-panel-2 text-mut"
                      }`}
                    >
                      SC {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={startSingleOrLocalGame}
              className="w-full rounded-full bg-[#d2ff3a] hover:bg-[#dcff63] py-3 text-xs font-extrabold uppercase tracking-[0.14em] text-[#0f172a] shadow-sm transition active:scale-98 cursor-pointer"
            >
              Start Save-opoly Game
            </button>
          </div>

          {/* Right: Rules, AI Personalities & Scoring Overview */}
          <div className="p-5 sm:p-6 bg-panel-2 space-y-5">
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#164D38] dark:text-[#B8E3C7]">
                How Save-opoly Works
              </h3>
              <ul className="mt-2.5 space-y-2 text-xs text-mut leading-relaxed">
                <li>
                  <strong className="text-[#0f172a] dark:text-white">Starting Wealth:</strong> Every player starts with{" "}
                  <strong className="font-mono">SC 1,000</strong> cash and <strong className="font-mono">SC 0</strong> savings.
                </li>
                <li>
                  <strong className="text-[#0f172a] dark:text-white">2% Round Interest:</strong> Savings earn 2% simulated virtual interest at the end of every complete round.
                </li>
                <li>
                  <strong className="text-[#0f172a] dark:text-white">Knowledge Matters:</strong> You cannot win on dice luck alone—quiz answers, savings rate, and smart decisions drive your final score.
                </li>
                <li>
                  <strong className="text-[#0f172a] dark:text-white">Zero Real-Money Gambling:</strong> 100% educational virtual Save Coins (SC).
                </li>
              </ul>
            </div>

            <div className="border-t border-line pt-4">
              <h3 className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#164D38] dark:text-[#B8E3C7]">
                AI Opponent Personalities
              </h3>
              <div className="mt-2.5 divide-y divide-line border border-line bg-panel text-xs">
                <div className="p-2.5 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-[#0f172a] dark:text-white block">The Saver</span>
                    <span className="text-[11px] text-mut">Prioritizes savings &amp; emergency reserves</span>
                  </div>
                  <span className="text-[10px] font-bold uppercase text-[#164D38] dark:text-[#B8E3C7]">Conservative</span>
                </div>
                <div className="p-2.5 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-[#0f172a] dark:text-white block">The Entrepreneur</span>
                    <span className="text-[11px] text-mut">Seeks calculated investments &amp; growth</span>
                  </div>
                  <span className="text-[10px] font-bold uppercase text-brand">Growth</span>
                </div>
                <div className="p-2.5 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-[#0f172a] dark:text-white block">The Spender</span>
                    <span className="text-[11px] text-mut">Spends freely and faces budget shocks</span>
                  </div>
                  <span className="text-[10px] font-bold uppercase text-amber-600">High Risk</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: PLAY BOARD & FINANCIAL DASHBOARD */}
      {view === "play" && activePlayer && (
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_380px] divide-y xl:divide-y-0 xl:divide-x divide-line">
          {/* Left: 32-Space Interactive Board */}
          <div className="p-3 sm:p-5 bg-ink flex flex-col items-center justify-center">
            <SaveopolyBoard
              players={players}
              currentPlayerIndex={currentIdx}
              dice={dice}
              rolling={rolling}
              round={round}
              maxRounds={maxRounds}
              onSelectSpace={(sp) => setInspectedSpace(sp)}
              onRoll={rollDice}
              canRoll={!pendingEvent && !activePlayer.isAI}
              lastEventText={lastEventText}
            />

            {inspectedSpace && (
              <div className="mt-3 w-full max-w-[660px] border border-line bg-panel px-4 py-2.5 flex items-center justify-between text-xs">
                <div>
                  <span className="font-extrabold text-[#0f172a] dark:text-white">{inspectedSpace.name}</span>
                  <span className="mx-2 text-mut">·</span>
                  <span className="text-mut">{inspectedSpace.desc}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectedSpace(null)}
                  className="text-[11px] font-bold text-mut hover:text-[#0f172a] dark:hover:text-white cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}
          </div>

          {/* Right: Financial Dashboard, Active Event, Standings & Ledger */}
          <div className="flex flex-col bg-panel divide-y divide-line">
            {/* Active Event Prompt (Decision / Quiz / Surprise) */}
            {pendingEvent && (
              <div className="p-4 bg-[#F7F4EB] dark:bg-[#042a27] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#164D38] dark:text-[#d2ff3a]">
                    {pendingEvent.type === "quiz"
                      ? "Financial Knowledge Challenge"
                      : pendingEvent.type === "surprise"
                      ? "Surprise Event Card"
                      : "Financial Decision"}
                  </span>
                  <span className="text-xs font-bold text-mut">{pendingEvent.space.name}</span>
                </div>

                {pendingEvent.type === "decision" && (
                  <>
                    <p className="text-xs font-medium text-[#0f172a] dark:text-slate-100 leading-relaxed">
                      {pendingEvent.space.desc}
                    </p>
                    <div className="flex gap-2">
                      {pendingEvent.space.category === "expense" || pendingEvent.space.category === "tax" ? (
                        <button
                          type="button"
                          onClick={() => handleDecision(true)}
                          className="w-full rounded-full bg-rose-600 py-2 text-xs font-extrabold text-white hover:bg-rose-700 cursor-pointer"
                        >
                          Pay SC {Math.abs(pendingEvent.space.amount)}
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => handleDecision(true)}
                            disabled={activePlayer.cash < pendingEvent.space.amount}
                            className="flex-1 rounded-full bg-[#164D38] py-2 text-xs font-extrabold text-white hover:bg-[#1e664b] disabled:opacity-40 dark:bg-[#d2ff3a] dark:text-[#0f172a] cursor-pointer"
                          >
                            {pendingEvent.space.category === "investment" ? "Invest" : "Save"} SC {pendingEvent.space.amount}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDecision(false)}
                            className="rounded-full border border-line bg-panel px-4 py-2 text-xs font-bold text-mut hover:text-[#0f172a] dark:hover:text-white cursor-pointer"
                          >
                            Skip
                          </button>
                        </>
                      )}
                    </div>
                  </>
                )}

                {pendingEvent.type === "quiz" && pendingEvent.quiz && (
                  <div className="space-y-2.5">
                    <p className="text-xs font-bold text-[#0f172a] dark:text-white leading-snug">
                      {pendingEvent.quiz.question}
                    </p>
                    <div className="space-y-1.5">
                      {pendingEvent.quiz.options.map((opt, idx) => {
                        const chosen = pendingEvent.selectedOption === idx;
                        const isRight = idx === pendingEvent.quiz?.correct_index;
                        const hasFeedback = Boolean(pendingEvent.quizFeedback);
                        return (
                          <button
                            key={idx}
                            type="button"
                            disabled={hasFeedback}
                            onClick={() => handleQuizAnswer(idx)}
                            className={`w-full border px-3 py-2 text-left text-xs font-semibold transition cursor-pointer ${
                              hasFeedback
                                ? isRight
                                  ? "border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200"
                                  : chosen
                                  ? "border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/60 dark:text-rose-200"
                                  : "border-line bg-panel opacity-60"
                                : "border-line bg-panel hover:border-[#164D38] text-[#0f172a] dark:text-white"
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {pendingEvent.quizFeedback && (
                      <div className="border border-line bg-panel p-2.5 space-y-2">
                        <p
                          className={`text-xs font-extrabold ${
                            pendingEvent.quizFeedback.isCorrect ? "text-emerald-600" : "text-rose-600"
                          }`}
                        >
                          {pendingEvent.quizFeedback.isCorrect
                            ? `Correct! +SC ${pendingEvent.space.amount} & +${pendingEvent.quiz.points} Knowledge Points`
                            : "Not quite — review the lesson below:"}
                        </p>
                        <p className="text-[11px] text-mut leading-relaxed">
                          {pendingEvent.quizFeedback.explanation}
                        </p>
                        <button
                          type="button"
                          onClick={closeQuizAndContinue}
                          className="w-full rounded-full bg-[#164D38] py-1.5 text-xs font-bold text-white dark:bg-[#d2ff3a] dark:text-[#0f172a] cursor-pointer"
                        >
                          Continue Turn
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {pendingEvent.type === "surprise" && pendingEvent.surprise && (
                  <div className="space-y-2.5">
                    <p className="text-sm font-extrabold text-[#0f172a] dark:text-white">
                      {pendingEvent.surprise.title}{" "}
                      <span
                        className={
                          pendingEvent.surprise.amount >= 0 ? "text-emerald-600" : "text-rose-600"
                        }
                      >
                        ({pendingEvent.surprise.amount >= 0 ? `+SC ${pendingEvent.surprise.amount}` : `-SC ${Math.abs(pendingEvent.surprise.amount)}`})
                      </span>
                    </p>
                    <p className="text-xs text-mut">{pendingEvent.surprise.lesson}</p>
                    <button
                      type="button"
                      onClick={closeSurpriseAndContinue}
                      className="w-full rounded-full bg-[#164D38] py-2 text-xs font-bold text-white dark:bg-[#d2ff3a] dark:text-[#0f172a] cursor-pointer"
                    >
                      Acknowledge &amp; Continue
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Active Player Financial Summary */}
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-mut">
                  Player Financial Summary
                </span>
                <span className="text-xs font-extrabold text-[#164D38] dark:text-[#d2ff3a]">
                  {activePlayer.name}
                </span>
              </div>

              {(() => {
                const { netWorth, savingsRate, totalScore } = calculateScore(activePlayer);
                const goalPct = Math.min(100, Math.round((activePlayer.savings / savingsGoal) * 100));
                return (
                  <>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="border border-line bg-panel-2 p-2">
                        <span className="text-[10px] font-bold uppercase text-mut block">Available</span>
                        <span className="text-sm font-extrabold font-mono text-[#0f172a] dark:text-white">
                          SC {activePlayer.cash.toLocaleString()}
                        </span>
                      </div>
                      <div className="border border-line bg-[#B8E3C7]/30 dark:bg-[#042a27] p-2">
                        <span className="text-[10px] font-bold uppercase text-[#164D38] dark:text-[#B8E3C7] block">
                          Savings
                        </span>
                        <span className="text-sm font-extrabold font-mono text-[#164D38] dark:text-[#d2ff3a]">
                          SC {activePlayer.savings.toLocaleString()}
                        </span>
                      </div>
                      <div className="border border-line bg-panel-2 p-2">
                        <span className="text-[10px] font-bold uppercase text-mut block">Net Worth</span>
                        <span className="text-sm font-extrabold font-mono text-[#0f172a] dark:text-white">
                          SC {netWorth.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-bold">
                        <span className="text-mut">
                          Savings Goal (SC {savingsGoal}) · {savingsRate}% saved
                        </span>
                        <span className="text-[#164D38] dark:text-[#d2ff3a]">{goalPct}%</span>
                      </div>
                      <div className="h-2 w-full bg-panel-2 overflow-hidden">
                        <div
                          className="h-full bg-[#164D38] dark:bg-[#d2ff3a] transition-all"
                          style={{ width: `${goalPct}%` }}
                        />
                      </div>
                    </div>

                    {/* Quick Deposit / Withdraw */}
                    {!activePlayer.isAI && !pendingEvent && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {[50, 100, 200].map((amt) => (
                          <button
                            key={amt}
                            type="button"
                            disabled={activePlayer.cash < amt}
                            onClick={() => manualDepositSavings(amt)}
                            className="border border-[#164D38]/40 bg-[#B8E3C7]/30 px-2.5 py-1 text-[10px] font-extrabold text-[#164D38] hover:bg-[#B8E3C7]/60 disabled:opacity-40 dark:border-[#55A878]/40 dark:bg-[#042a27] dark:text-[#B8E3C7] cursor-pointer"
                          >
                            + Save {amt}
                          </button>
                        ))}
                        <button
                          type="button"
                          disabled={activePlayer.savings < 50}
                          onClick={() => manualWithdrawSavings(50)}
                          className="ml-auto border border-line bg-panel-2 px-2.5 py-1 text-[10px] font-bold text-mut hover:text-[#0f172a] disabled:opacity-40 cursor-pointer"
                        >
                          Withdraw 50
                        </button>
                      </div>
                    )}

                    <div className="flex items-center justify-between text-[11px] text-mut pt-1 border-t border-line">
                      <span>Knowledge: <strong className="text-[#0f172a] dark:text-white">{activePlayer.knowledgePoints} pts</strong></span>
                      <span>Score: <strong className="text-[#164D38] dark:text-[#d2ff3a]">{totalScore} pts</strong></span>
                    </div>
                  </>
                );
              })()}
            </div>

            {/* Standings Table */}
            <div className="p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-mut">
                  Live Standings
                </span>
                <button
                  type="button"
                  onClick={() => setView("results")}
                  className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                >
                  End Game Early
                </button>
              </div>
              <div className="divide-y divide-line border border-line text-xs">
                {rankedPlayers.map((pl) => {
                  const s = calculateScore(pl);
                  return (
                    <div key={pl.id} className="flex items-center justify-between px-3 py-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          style={{ backgroundColor: pl.color }}
                          className="h-5 w-5 shrink-0 rounded-full text-[9px] font-black text-white flex items-center justify-center"
                        >
                          {pl.tokenLabel}
                        </span>
                        <span className="truncate font-bold text-[#0f172a] dark:text-white">{pl.name}</span>
                      </div>
                      <div className="text-right font-mono">
                        <span className="font-extrabold text-[#164D38] dark:text-[#d2ff3a]">{s.totalScore} pts</span>
                        <span className="block text-[10px] text-mut">SC {s.netWorth.toLocaleString()}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Turn Log */}
            <div className="p-4 space-y-2 flex-1">
              <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-mut block">
                Turn History
              </span>
              <div className="max-h-[160px] overflow-y-auto space-y-1.5 text-[11px] text-mut">
                {logs.map((entry, idx) => (
                  <p key={idx} className="border-l-2 border-[#55A878] pl-2 leading-snug">
                    {entry}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 3: LEARNING CENTRE */}
      {view === "learn" && (
        <div className="p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#55A878]">
                Financial Literacy Hub
              </span>
              <h3 className="text-lg font-extrabold text-[#0f172a] dark:text-white">
                Save-opoly Learning Centre
              </h3>
              <p className="text-xs text-mut">
                Practice budgeting, saving, emergency planning, and investment questions with instant explanations.
              </p>
            </div>
            <div className="flex items-center gap-3 border border-line bg-panel-2 px-4 py-2">
              <span className="text-xs font-bold text-mut">Earned Points:</span>
              <span className="text-lg font-extrabold text-[#164D38] dark:text-[#d2ff3a]">{learnPoints} pts</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(["All", "Beginner", "Intermediate", "Advanced"] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLearnDifficulty(lvl)}
                className={`rounded-full px-3.5 py-1 text-xs font-bold border transition cursor-pointer ${
                  learnDifficulty === lvl
                    ? "border-[#164D38] bg-[#164D38] text-white dark:border-[#d2ff3a] dark:bg-[#d2ff3a] dark:text-[#0f172a]"
                    : "border-line bg-panel-2 text-mut"
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredQuestions.map((q) => {
              const selected = learnAnswers[q.id];
              const answered = selected !== undefined;
              const isCorrect = selected === q.correct_index;

              return (
                <div key={q.id} className="border border-line bg-panel-2 p-4 space-y-3">
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                    <span className="text-[#164D38] dark:text-[#B8E3C7]">{q.category}</span>
                    <span className="text-mut">{q.difficulty} · +{q.points} pts</span>
                  </div>
                  <p className="text-sm font-bold text-[#0f172a] dark:text-white">{q.question}</p>
                  <div className="space-y-1.5">
                    {q.options.map((opt, idx) => (
                      <button
                        key={idx}
                        type="button"
                        disabled={answered}
                        onClick={() => {
                          setLearnAnswers((prev) => ({ ...prev, [q.id]: idx }));
                          if (idx === q.correct_index) {
                            sfx.playWin();
                            setLearnPoints((pts) => pts + q.points);
                          } else {
                            sfx.playCrash();
                          }
                        }}
                        className={`w-full border px-3 py-2 text-left text-xs font-semibold transition cursor-pointer ${
                          answered
                            ? idx === q.correct_index
                              ? "border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200"
                              : selected === idx
                              ? "border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/60 dark:text-rose-200"
                              : "border-line bg-panel opacity-60"
                            : "border-line bg-panel hover:border-[#164D38] text-[#0f172a] dark:text-white"
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  {answered && (
                    <div className="border-t border-line pt-2 text-xs">
                      <span className={`font-extrabold ${isCorrect ? "text-emerald-600" : "text-rose-600"}`}>
                        {isCorrect ? "Correct! " : "Incorrect. "}
                      </span>
                      <span className="text-mut">{q.explanation}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 4: RESULTS & RANKINGS */}
      {view === "results" && (
        <div className="p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#E8B95D]">
                Final Financial &amp; Educational Scorecard
              </span>
              <h3 className="text-xl font-extrabold text-[#0f172a] dark:text-white">
                {rankedPlayers.length > 0 ? `${rankedPlayers[0].name} Leads Save-opoly!` : "No Active Game Yet"}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setView("setup")}
              className="rounded-full bg-[#d2ff3a] px-5 py-2 text-xs font-extrabold uppercase tracking-wider text-[#0f172a] cursor-pointer"
            >
              Play New Game
            </button>
          </div>

          {rankedPlayers.length > 0 && (
            <div className="overflow-x-auto border border-line">
              <table className="w-full text-left text-xs">
                <thead className="bg-panel-2 border-b border-line text-[10px] font-bold uppercase tracking-wider text-mut">
                  <tr>
                    <th className="px-4 py-2.5">Rank</th>
                    <th className="px-4 py-2.5">Player</th>
                    <th className="px-4 py-2.5">Net Worth</th>
                    <th className="px-4 py-2.5">Savings (Rate)</th>
                    <th className="px-4 py-2.5">Quiz Accuracy</th>
                    <th className="px-4 py-2.5 text-right">Combined Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rankedPlayers.map((pl, idx) => {
                    const s = calculateScore(pl);
                    return (
                      <tr key={pl.id} className="hover:bg-panel-2">
                        <td className="px-4 py-3 font-extrabold">#{idx + 1}</td>
                        <td className="px-4 py-3 font-bold text-[#0f172a] dark:text-white">{pl.name}</td>
                        <td className="px-4 py-3 font-mono">SC {s.netWorth.toLocaleString()}</td>
                        <td className="px-4 py-3 font-mono text-[#164D38] dark:text-[#d2ff3a]">
                          SC {pl.savings.toLocaleString()} ({s.savingsRate}%)
                        </td>
                        <td className="px-4 py-3">
                          {pl.quizzesCorrect}/{pl.quizzesAttempted} ({pl.knowledgePoints} pts)
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-extrabold text-[#0f172a] dark:text-white">
                          {s.totalScore} pts
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
