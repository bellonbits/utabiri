export type SpaceCategory =
  | "go"
  | "income"
  | "savings"
  | "expense"
  | "challenge"
  | "surprise"
  | "investment"
  | "tax"
  | "emergency";

export interface BoardSpace {
  pos: number;
  name: string;
  category: SpaceCategory;
  amount: number;
  desc: string;
}

export interface QuizQuestion {
  id: string;
  category: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  question: string;
  options: string[];
  correct_index: number;
  points: number;
  explanation: string;
}

export interface SurpriseCard {
  id: string;
  title: string;
  amount: number;
  lesson: string;
}

export type AIPersonality = "saver" | "entrepreneur" | "spender";

export interface Player {
  id: string;
  name: string;
  isAI: boolean;
  personality?: AIPersonality;
  position: number;
  cash: number;
  savings: number;
  investments: number;
  totalEarned: number;
  totalExpenses: number;
  knowledgePoints: number;
  decisionPoints: number;
  quizzesCorrect: number;
  quizzesAttempted: number;
  goalCompleted: boolean;
  color: string;
  tokenLabel: string;
}

export const BOARD_SPACES: BoardSpace[] = [
  { pos: 0, name: "START / GO", category: "go", amount: 200, desc: "Collect SC 200 salary every time you pass or land on GO." },
  { pos: 1, name: "Salary Day", category: "income", amount: 200, desc: "Monthly paycheck! Collect SC 200 into your available balance." },
  { pos: 2, name: "Save Consistently", category: "savings", amount: 100, desc: "Transfer SC 100 from cash to your high-interest savings vault." },
  { pos: 3, name: "Money Challenge", category: "challenge", amount: 75, desc: "Answer a budgeting or needs-vs-wants quiz to earn SC 75." },
  { pos: 4, name: "Utility Bill", category: "expense", amount: -80, desc: "Electricity and water bill due. Pay SC 80." },
  { pos: 5, name: "Surprise Event", category: "surprise", amount: 0, desc: "Unexpected financial event card." },
  { pos: 6, name: "Treasury Bill", category: "investment", amount: 150, desc: "Invest SC 150 in a government T-Bill for steady returns." },
  { pos: 7, name: "Auto-Save Vault", category: "savings", amount: 150, desc: "Automate your savings by moving SC 150 into savings." },

  { pos: 8, name: "EMERGENCY FUND", category: "emergency", amount: 150, desc: "Emergency planning corner: fortify your SC 150 reserve." },
  { pos: 9, name: "Freelance Gig", category: "income", amount: 150, desc: "Completed a weekend project. Earn SC 150." },
  { pos: 10, name: "Impulse Shop", category: "expense", amount: -120, desc: "Tempted by a flash sale. Practice restraint or spend SC 120." },
  { pos: 11, name: "Financial Quiz", category: "challenge", amount: 75, desc: "Test your emergency fund knowledge for SC 75." },
  { pos: 12, name: "Rainy Day Jar", category: "savings", amount: 80, desc: "Deposit SC 80 into your rainy day savings jar." },
  { pos: 13, name: "Income Tax", category: "tax", amount: -120, desc: "Pay SC 120 in civic income obligations." },
  { pos: 14, name: "Surprise Event", category: "surprise", amount: 0, desc: "Draw an unexpected financial situation card." },
  { pos: 15, name: "Index Fund", category: "investment", amount: 200, desc: "Invest SC 200 in a diversified market index fund." },

  { pos: 16, name: "SAVINGS GOAL", category: "savings", amount: 120, desc: "Savings Milestone corner! Deposit SC 120 to boost your 2% round interest." },
  { pos: 17, name: "Side Hustle", category: "income", amount: 120, desc: "Extra tutoring and craft sales earn SC 120." },
  { pos: 18, name: "Vehicle Repair", category: "expense", amount: -150, desc: "Unexpected car maintenance costs SC 150." },
  { pos: 19, name: "Smart Saver Quiz", category: "challenge", amount: 100, desc: "Answer an intermediate savings question for SC 100." },
  { pos: 20, name: "Savings Match", category: "savings", amount: 100, desc: "Deposit SC 100 and receive a +SC 50 match bonus." },
  { pos: 21, name: "Surprise Event", category: "surprise", amount: 0, desc: "Draw an unexpected financial event card." },
  { pos: 22, name: "Medical Checkup", category: "expense", amount: -100, desc: "Preventive healthcare visit costs SC 100." },
  { pos: 23, name: "Dividend Bonus", category: "income", amount: 100, desc: "Quarterly dividend payout! Collect SC 100." },

  { pos: 24, name: "TAX & AUDIT", category: "tax", amount: -60, desc: "Annual service and filing fee of SC 60. Review your budget." },
  { pos: 25, name: "High-Yield Tier", category: "savings", amount: 150, desc: "Lock SC 150 in a high-yield savings tier." },
  { pos: 26, name: "Investment Quiz", category: "challenge", amount: 100, desc: "Answer an investment risk-vs-return question for SC 100." },
  { pos: 27, name: "Small Business", category: "investment", amount: 250, desc: "Invest SC 250 in a local community enterprise." },
  { pos: 28, name: "Dining Out", category: "expense", amount: -70, desc: "Restaurant outing with friends costs SC 70." },
  { pos: 29, name: "Surprise Event", category: "surprise", amount: 0, desc: "Draw an unexpected financial event card." },
  { pos: 30, name: "Overtime Pay", category: "income", amount: 180, desc: "Extra hours paid off! Collect SC 180." },
  { pos: 31, name: "Debt Quiz", category: "challenge", amount: 100, desc: "Answer a credit and interest question for SC 100." },
];

export const SURPRISE_CARDS: SurpriseCard[] = [
  { id: "s1", title: "Phone Screen Cracked", amount: -90, lesson: "Emergency funds protect your budget when gadgets break unexpectedly." },
  { id: "s2", title: "Tax Refund Approved", amount: 130, lesson: "Saving windfalls instead of spending them accelerates wealth building." },
  { id: "s3", title: "Family Gift", amount: 100, lesson: "Allocating at least 50% of gifts to savings builds long-term security." },
  { id: "s4", title: "Lost Transit Pass", amount: -60, lesson: "Small unexpected fees add up; track miscellaneous expenses weekly." },
  { id: "s5", title: "Cashback Rebate", amount: 85, lesson: "Using fee-free accounts and cashback rewards stretches your income." },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "q1",
    category: "Budgeting",
    difficulty: "Beginner",
    question: "You receive 1,000 Save Coins. Your essential expenses are 600 coins. How much remains for saving and discretionary goals?",
    options: ["200 coins", "400 coins", "600 coins", "800 coins"],
    correct_index: 1,
    points: 50,
    explanation: "1,000 income minus 600 expenses leaves 400 coins. A balanced budget allocates part of that remainder to savings first.",
  },
  {
    id: "q2",
    category: "Emergency Planning",
    difficulty: "Beginner",
    question: "Why should you maintain an emergency fund?",
    options: [
      "To purchase luxury products on impulse",
      "To prepare for unexpected expenses without going into debt",
      "To avoid working altogether",
      "To spend more money on entertainment",
    ],
    correct_index: 1,
    points: 50,
    explanation: "An emergency fund covers sudden repairs, medical bills, or income dips so you never have to borrow at high interest.",
  },
  {
    id: "q3",
    category: "Spending Decisions",
    difficulty: "Beginner",
    question: "Which of these is generally a basic need rather than a want?",
    options: ["Luxury watch", "Gaming console", "Nutritious food", "Designer shoes"],
    correct_index: 2,
    points: 50,
    explanation: "Basic needs include food, water, shelter, and healthcare. Wants are non-essential upgrades you buy after needs and savings.",
  },
  {
    id: "q4",
    category: "Saving",
    difficulty: "Intermediate",
    question: "What does 'paying yourself first' mean in personal finance?",
    options: [
      "Buying entertainment before paying bills",
      "Transferring a set percentage into savings as soon as you get paid",
      "Borrowing from friends before using your own cash",
      "Spending your entire paycheck in the first week",
    ],
    correct_index: 1,
    points: 50,
    explanation: "Paying yourself first means automating savings immediately upon receiving income, before discretionary spending eats it up.",
  },
  {
    id: "q5",
    category: "Investments",
    difficulty: "Intermediate",
    question: "Why is diversification important when investing?",
    options: [
      "It guarantees you will never lose money in any market",
      "It spreads risk across different assets so one loss does not wipe you out",
      "It doubles your returns every single week",
      "It eliminates all taxes on investment gains",
    ],
    correct_index: 1,
    points: 50,
    explanation: "Diversification reduces portfolio risk by spreading investments across multiple sectors, asset classes, or instruments.",
  },
  {
    id: "q6",
    category: "Debt and Credit",
    difficulty: "Advanced",
    question: "If you only pay the minimum balance on a high-interest loan each month, what happens?",
    options: [
      "The interest rate drops to zero",
      "You pay significantly more total interest and stay in debt much longer",
      "The principal balance disappears after 3 months",
      "Your savings automatically increase",
    ],
    correct_index: 1,
    points: 50,
    explanation: "Minimum payments mostly cover accrued interest, leaving the principal high and compounding total borrowing costs over time.",
  },
  {
    id: "q7",
    category: "Banking",
    difficulty: "Intermediate",
    question: "How does compound interest help savers?",
    options: [
      "You earn interest only on your original deposit",
      "You earn interest on both your original deposit and previously earned interest",
      "Banks charge you less for overdrafts",
      "It converts savings into debt automatically",
    ],
    correct_index: 1,
    points: 50,
    explanation: "Compound interest grows wealth exponentially because each round's interest is added to the principal for the next round.",
  },
  {
    id: "q8",
    category: "Financial Goals",
    difficulty: "Advanced",
    question: "Which savings goal is SMART (Specific, Measurable, Achievable, Relevant, Time-bound)?",
    options: [
      "I want to be rich someday",
      "Save SC 600 for an emergency fund by depositing SC 100 every round for 6 rounds",
      "Spend less money next year",
      "Win the lottery before December",
    ],
    correct_index: 1,
    points: 50,
    explanation: "SMART goals define an exact target amount, a concrete action plan, and a clear timeline so you can track progress.",
  },
];

export const CATEGORY_STYLES: Record<SpaceCategory, { strip: string; badge: string; label: string }> = {
  go: { strip: "bg-[#164D38]", badge: "text-[#164D38] dark:text-[#B8E3C7]", label: "START" },
  income: { strip: "bg-[#55A878]", badge: "text-[#164D38] dark:text-[#B8E3C7]", label: "INCOME" },
  savings: { strip: "bg-[#164D38]", badge: "text-[#164D38] dark:text-[#B8E3C7]", label: "SAVE" },
  expense: { strip: "bg-rose-600", badge: "text-rose-600 dark:text-rose-400", label: "EXPENSE" },
  challenge: { strip: "bg-[#E8B95D]", badge: "text-amber-700 dark:text-[#E8B95D]", label: "QUIZ" },
  surprise: { strip: "bg-purple-600", badge: "text-purple-700 dark:text-purple-400", label: "EVENT" },
  investment: { strip: "bg-[#0a74cc]", badge: "text-[#0a74cc] dark:text-sky-400", label: "INVEST" },
  tax: { strip: "bg-slate-700", badge: "text-slate-700 dark:text-slate-300", label: "TAX" },
  emergency: { strip: "bg-amber-600", badge: "text-amber-700 dark:text-amber-400", label: "RESERVE" },
};

/**
 * Maps board position 0..31 onto a 9x9 CSS Grid perimeter (clockwise from bottom-right GO).
 */
export function getGridPosition(pos: number): { row: number; col: number } {
  const p = ((pos % 32) + 32) % 32;
  if (p <= 8) return { row: 9, col: 9 - p }; // Bottom row right->left
  if (p <= 16) return { row: 9 - (p - 8), col: 1 }; // Left col bottom->top
  if (p <= 24) return { row: 1, col: 1 + (p - 16) }; // Top row left->right
  return { row: 1 + (p - 24), col: 9 }; // Right col top->bottom
}

export function calculateScore(p: Player): {
  netWorth: number;
  savingsRate: number;
  totalScore: number;
} {
  const netWorth = p.cash + p.savings + p.investments;
  const savingsRate = netWorth > 0 ? Math.round((p.savings / netWorth) * 100) : 0;
  const netWorthPts = Math.floor(netWorth / 100) * 10;
  const savingsPts = Math.floor(p.savings / 100) * 5;
  const goalPts = p.goalCompleted ? 100 : 0;
  const totalScore = netWorthPts + savingsPts + p.knowledgePoints + p.decisionPoints + goalPts;
  return { netWorth, savingsRate, totalScore };
}
