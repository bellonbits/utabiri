"""Save-opoly server-authoritative financial literacy board game API.

Supports:
- 32-space canonical board configuration
- Structured learning quiz questions with explanations (answers hidden until submission)
- Server-authoritative multiplayer room creation, joining, dice rolls, and financial actions
"""
from __future__ import annotations

import secrets
import string
from datetime import datetime, timezone
from typing import Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

router = APIRouter(prefix="/saveopoly", tags=["saveopoly"])

# 32-space board (8 per side including 4 corners: 0, 8, 16, 24)
BOARD_SPACES = [
    {"pos": 0, "name": "START / GO", "category": "go", "amount": 200, "desc": "Collect SC 200 salary every time you pass or land on GO."},
    {"pos": 1, "name": "Salary Day", "category": "income", "amount": 200, "desc": "Monthly paycheck! Collect SC 200 into your available balance."},
    {"pos": 2, "name": "Save Consistently", "category": "savings", "amount": 100, "desc": "Transfer SC 100 from cash to your high-interest savings vault."},
    {"pos": 3, "name": "Money Challenge", "category": "challenge", "amount": 75, "desc": "Answer a budgeting or needs-vs-wants quiz to earn SC 75."},
    {"pos": 4, "name": "Utility Bill", "category": "expense", "amount": -80, "desc": "Electricity & water bill due. Pay SC 80."},
    {"pos": 5, "name": "Surprise Event", "category": "surprise", "amount": 0, "desc": "Unexpected financial event card!"},
    {"pos": 6, "name": "Treasury Bill", "category": "investment", "amount": 150, "desc": "Invest SC 150 in a government T-Bill for steady returns."},
    {"pos": 7, "name": "Auto-Save Vault", "category": "savings", "amount": 150, "desc": "Automate your savings! Move SC 150 into savings."},

    {"pos": 8, "name": "EMERGENCY FUND", "category": "emergency", "amount": 150, "desc": "Emergency planning corner: fortify your SC 150 reserve or cover a crisis."},
    {"pos": 9, "name": "Freelance Gig", "category": "income", "amount": 150, "desc": "Completed a weekend project! Earn SC 150."},
    {"pos": 10, "name": "Impulse Shopping", "category": "expense", "amount": -120, "desc": "Tempted by flash sale. Spend SC 120 or practice restraint."},
    {"pos": 11, "name": "Financial Quiz", "category": "challenge", "amount": 75, "desc": "Test your emergency fund knowledge for SC 75."},
    {"pos": 12, "name": "Rainy Day Jar", "category": "savings", "amount": 80, "desc": "Deposit SC 80 into your rainy day savings jar."},
    {"pos": 13, "name": "Income Tax", "category": "tax", "amount": -120, "desc": "Pay SC 120 in civic income obligations."},
    {"pos": 14, "name": "Surprise Event", "category": "surprise", "amount": 0, "desc": "Draw an unexpected financial situation card."},
    {"pos": 15, "name": "Index Fund", "category": "investment", "amount": 200, "desc": "Invest SC 200 in a diversified market index fund."},

    {"pos": 16, "name": "SAVINGS GOAL", "category": "savings", "amount": 120, "desc": "Savings Milestone corner! Deposit SC 120 to boost your 2% round interest."},
    {"pos": 17, "name": "Side Hustle", "category": "income", "amount": 120, "desc": "Extra tutoring & craft sales earn SC 120."},
    {"pos": 18, "name": "Vehicle Repair", "category": "expense", "amount": -150, "desc": "Unexpected car maintenance costs SC 150."},
    {"pos": 19, "name": "Smart Saver Quiz", "category": "challenge", "amount": 100, "desc": "Answer an intermediate savings question for SC 100."},
    {"pos": 20, "name": "Savings Match", "category": "savings", "amount": 100, "desc": "Employer matches your SC 100 deposit with +SC 50 bonus!"},
    {"pos": 21, "name": "Surprise Event", "category": "surprise", "amount": 0, "desc": "Draw an unexpected financial event card."},
    {"pos": 22, "name": "Medical Checkup", "category": "expense", "amount": -100, "desc": "Preventive healthcare visit costs SC 100."},
    {"pos": 23, "name": "Dividend Bonus", "category": "income", "amount": 100, "desc": "Quarterly dividend payout! Collect SC 100."},

    {"pos": 24, "name": "TAX & AUDIT", "category": "tax", "amount": -60, "desc": "Annual service & filing fee of SC 60. Review your budget."},
    {"pos": 25, "name": "High-Yield Deposit", "category": "savings", "amount": 150, "desc": "Lock SC 150 in a high-yield savings tier."},
    {"pos": 26, "name": "Investment Quiz", "category": "challenge", "amount": 100, "desc": "Answer an investment risk-vs-return question for SC 100."},
    {"pos": 27, "name": "Small Business", "category": "investment", "amount": 250, "desc": "Invest SC 250 in a local community enterprise."},
    {"pos": 28, "name": "Dining Out", "category": "expense", "amount": -70, "desc": "Restaurant outing with friends costs SC 70."},
    {"pos": 29, "name": "Surprise Event", "category": "surprise", "amount": 0, "desc": "Draw an unexpected financial event card."},
    {"pos": 30, "name": "Overtime Pay", "category": "income", "amount": 180, "desc": "Extra hours paid off! Collect SC 180."},
    {"pos": 31, "name": "Debt & Credit Quiz", "category": "challenge", "amount": 100, "desc": "Answer a credit & interest question for SC 100."},
]

SURPRISE_CARDS = [
    {"id": "s1", "title": "Phone Screen Cracked", "amount": -90, "lesson": "Emergency funds protect your budget when gadgets break unexpectedly."},
    {"id": "s2", "title": "Tax Refund Approved", "amount": 130, "lesson": "Saving windfalls instead of spending them accelerates wealth building."},
    {"id": "s3", "title": "Family Gift", "amount": 100, "lesson": "Allocating at least 50% of gifts to savings builds long-term security."},
    {"id": "s4", "title": "Lost Transit Pass", "amount": -60, "lesson": "Small unexpected fees add up; track miscellaneous expenses weekly."},
    {"id": "s5", "title": "Cashback Rebate", "amount": 85, "lesson": "Using fee-free accounts and cashback rewards stretches your income."},
]

QUIZ_QUESTIONS = [
    {
        "id": "q1",
        "category": "Budgeting",
        "difficulty": "Beginner",
        "question": "You receive 1,000 Save Coins. Your essential expenses are 600 coins. How much remains for saving and discretionary goals?",
        "options": ["200 coins", "400 coins", "600 coins", "800 coins"],
        "correct_index": 1,
        "points": 50,
        "explanation": "1,000 income minus 600 expenses leaves 400 coins. A balanced budget allocates part of that remainder to savings first.",
    },
    {
        "id": "q2",
        "category": "Emergency Planning",
        "difficulty": "Beginner",
        "question": "Why should you maintain an emergency fund?",
        "options": [
            "To purchase luxury products on impulse",
            "To prepare for unexpected expenses without going into debt",
            "To avoid working altogether",
            "To spend more money on entertainment",
        ],
        "correct_index": 1,
        "points": 50,
        "explanation": "An emergency fund covers sudden repairs, medical bills, or income dips so you never have to borrow at high interest.",
    },
    {
        "id": "q3",
        "category": "Spending Decisions",
        "difficulty": "Beginner",
        "question": "Which of these is generally a basic need rather than a want?",
        "options": ["Luxury watch", "Gaming console", "Nutritious food", "Designer shoes"],
        "correct_index": 2,
        "points": 50,
        "explanation": "Basic needs include food, water, shelter, and healthcare. Wants are non-essential upgrades you buy after needs and savings.",
    },
    {
        "id": "q4",
        "category": "Saving",
        "difficulty": "Intermediate",
        "question": "What does 'paying yourself first' mean in personal finance?",
        "options": [
            "Buying entertainment before paying bills",
            "Transferring a set percentage into savings as soon as you get paid",
            "Borrowing from friends before using your own cash",
            "Spending your entire paycheck in the first week",
        ],
        "correct_index": 1,
        "points": 50,
        "explanation": "Paying yourself first means automating savings immediately upon receiving income, before discretionary spending eats it up.",
    },
    {
        "id": "q5",
        "category": "Investments",
        "difficulty": "Intermediate",
        "question": "Why is diversification important when investing?",
        "options": [
            "It guarantees you will never lose money in any market",
            "It spreads risk across different assets so one loss does not wipe you out",
            "It doubles your returns every single week",
            "It eliminates all taxes on investment gains",
        ],
        "correct_index": 1,
        "points": 50,
        "explanation": "Diversification reduces portfolio risk by spreading investments across multiple sectors, asset classes, or instruments.",
    },
    {
        "id": "q6",
        "category": "Debt and Credit",
        "difficulty": "Advanced",
        "question": "If you only pay the minimum balance on a high-interest loan each month, what happens?",
        "options": [
            "The interest rate drops to zero",
            "You pay significantly more total interest and stay in debt much longer",
            "The principal balance disappears after 3 months",
            "Your savings automatically increase",
        ],
        "correct_index": 1,
        "points": 50,
        "explanation": "Minimum payments mostly cover accrued interest, leaving the principal high and compounding total borrowing costs over time.",
    },
    {
        "id": "q7",
        "category": "Banking",
        "difficulty": "Intermediate",
        "question": "How does compound interest help savers?",
        "options": [
            "You earn interest only on your original deposit",
            "You earn interest on both your original deposit and previously earned interest",
            "Banks charge you less for overdrafts",
            "It converts savings into debt automatically",
        ],
        "correct_index": 1,
        "points": 50,
        "explanation": "Compound interest grows wealth exponentially because each round's interest is added to the principal for the next round.",
    },
    {
        "id": "q8",
        "category": "Financial Goals",
        "difficulty": "Advanced",
        "question": "Which savings goal is SMART (Specific, Measurable, Achievable, Relevant, Time-bound)?",
        "options": [
            "I want to be rich someday",
            "Save SC 600 for an emergency fund by depositing SC 100 every round for 6 rounds",
            "Spend less money next year",
            "Win the lottery before December",
        ],
        "correct_index": 1,
        "points": 50,
        "explanation": "SMART goals define an exact target amount, a concrete action plan, and a clear timeline so you can track progress.",
    },
]

# In-memory multiplayer rooms (Redis-compatible structure)
_ROOMS: dict[str, dict] = {}


def _gen_room_code() -> str:
    chars = string.ascii_uppercase + string.digits
    return "SAV-" + "".join(secrets.choice(chars) for _ in range(4))


@router.get("/board")
async def get_board():
    """Returns the canonical 32-space Save-opoly board and surprise cards."""
    return {"spaces": BOARD_SPACES, "surprise_cards": SURPRISE_CARDS}


@router.get("/questions")
async def get_questions(category: str | None = None, difficulty: str | None = None):
    """Returns quiz questions WITHOUT exposing correct_index."""
    items = QUIZ_QUESTIONS
    if category:
        items = [q for q in items if q["category"].lower() == category.lower()]
    if difficulty:
        items = [q for q in items if q["difficulty"].lower() == difficulty.lower()]

    return {
        "items": [
            {
                "id": q["id"],
                "category": q["category"],
                "difficulty": q["difficulty"],
                "question": q["question"],
                "options": q["options"],
                "points": q["points"],
            }
            for q in items
        ]
    }


class AnswerIn(BaseModel):
    question_id: str
    selected_index: int = Field(ge=0, le=3)


@router.post("/answer")
async def submit_answer(body: AnswerIn):
    """Evaluates a quiz answer server-side and returns the explanation."""
    q = next((x for x in QUIZ_QUESTIONS if x["id"] == body.question_id), None)
    if not q:
        raise HTTPException(404, "QUESTION_NOT_FOUND")
    is_correct = body.selected_index == q["correct_index"]
    return {
        "question_id": q["id"],
        "is_correct": is_correct,
        "correct_index": q["correct_index"],
        "points_earned": q["points"] if is_correct else 0,
        "explanation": q["explanation"],
    }


class CreateRoomIn(BaseModel):
    host_name: str = Field(min_length=1, max_length=32)
    max_rounds: int = Field(default=8, ge=3, le=20)
    savings_goal: int = Field(default=600, ge=200, le=5000)


@router.post("/rooms")
async def create_room(body: CreateRoomIn):
    """Creates a private multiplayer Save-opoly room."""
    code = _gen_room_code()
    room = {
        "code": code,
        "status": "waiting",
        "round": 1,
        "max_rounds": body.max_rounds,
        "savings_goal": body.savings_goal,
        "turn_index": 0,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "players": [
            {
                "id": "p1",
                "name": body.host_name.strip(),
                "position": 0,
                "cash": 1000,
                "savings": 0,
                "investments": 0,
                "knowledge_points": 0,
                "decision_points": 0,
                "color": "#164D38",
            }
        ],
        "logs": [f"Room {code} created by {body.host_name.strip()}"],
    }
    _ROOMS[code] = room
    return room


class JoinRoomIn(BaseModel):
    code: str
    player_name: str = Field(min_length=1, max_length=32)


@router.post("/rooms/join")
async def join_room(body: JoinRoomIn):
    """Joins an existing private multiplayer room by code."""
    code = body.code.strip().upper()
    room = _ROOMS.get(code)
    if not room:
        raise HTTPException(404, "ROOM_NOT_FOUND")
    if len(room["players"]) >= 4:
        raise HTTPException(400, "ROOM_FULL")

    palette = ["#164D38", "#0a74cc", "#d97706", "#7c3aed"]
    pid = f"p{len(room['players']) + 1}"
    room["players"].append(
        {
            "id": pid,
            "name": body.player_name.strip(),
            "position": 0,
            "cash": 1000,
            "savings": 0,
            "investments": 0,
            "knowledge_points": 0,
            "decision_points": 0,
            "color": palette[len(room["players"]) % len(palette)],
        }
    )
    room["logs"].insert(0, f"{body.player_name.strip()} joined the room.")
    return room


@router.get("/rooms/{code}")
async def get_room(code: str):
    """Retrieves synchronized room state."""
    room = _ROOMS.get(code.strip().upper())
    if not room:
        raise HTTPException(404, "ROOM_NOT_FOUND")
    return room


@router.post("/rooms/{code}/roll")
async def roll_dice_in_room(code: str):
    """Server-authoritative 2d6 dice roll and movement for multiplayer rooms."""
    room = _ROOMS.get(code.strip().upper())
    if not room:
        raise HTTPException(404, "ROOM_NOT_FOUND")
    if room["status"] == "finished":
        raise HTTPException(400, "GAME_FINISHED")

    room["status"] = "playing"
    p = room["players"][room["turn_index"]]
    d1 = secrets.randbelow(6) + 1
    d2 = secrets.randbelow(6) + 1
    total = d1 + d2

    old_pos = p["position"]
    new_pos = (old_pos + total) % 32
    passed_go = (old_pos + total) >= 32
    if passed_go:
        p["cash"] += 200
        room["logs"].insert(0, f"{p['name']} passed GO and collected SC 200.")

    p["position"] = new_pos
    space = BOARD_SPACES[new_pos]

    # Advance turn
    room["turn_index"] = (room["turn_index"] + 1) % len(room["players"])
    if room["turn_index"] == 0:
        room["round"] += 1
        # 2% simulated round interest on savings
        for pl in room["players"]:
            if pl["savings"] > 0:
                interest = max(1, round(pl["savings"] * 0.02))
                pl["savings"] += interest
        if room["round"] > room["max_rounds"]:
            room["status"] = "finished"

    room["logs"].insert(0, f"{p['name']} rolled {d1}+{d2}={total} and landed on {space['name']}.")
    room["logs"] = room["logs"][:30]

    return {
        "dice": [d1, d2],
        "total": total,
        "player_id": p["id"],
        "space": space,
        "room": room,
    }
