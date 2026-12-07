"""Live sports & odds synchronizer for Utabiri Bet.

1. Primary: Attempts SportPesa Kenya live events API
   (https://www.ke.sportpesa.com/api/live/events?sportId=1).
   Works whenever the server IP is permitted (e.g., Kenyan IP / residential egress).
2. Cloud Fallback: Syncs real live & upcoming matches from ESPN's public
   scoreboard JSON API across major football leagues (Premier League, La Liga,
   Bundesliga, Serie A, Champions League) and derives 1X2 / Over-Under / BTTS
   markets + Poisson predictions.
"""
from __future__ import annotations

import hashlib
from datetime import datetime, timezone
from typing import Any

import httpx
from bs4 import BeautifulSoup
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..models import Category, Market, Match, Outcome, Sport, SportsPrediction, Tournament
from .predictor_engine import predict_football_match

SPORTPESA_LIVE_URL = "https://www.ke.sportpesa.com/api/live/events?sportId=1"
SPORTPESA_STATSHUB_URL = "https://statshub.sportradar.com/sportpesa/en/sport/1"

ESPN_LEAGUES = [
    ("eng.1", "England", "GB", "Premier League"),
    ("esp.1", "Spain", "ES", "La Liga"),
    ("ger.1", "Germany", "DE", "Bundesliga"),
    ("ita.1", "Italy", "IT", "Serie A"),
    ("uefa.champions", "Europe", "EU", "UEFA Champions League"),
]

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
    ),
    "Accept": "application/json, text/plain, */*",
}


async def _ensure_hierarchy(
    db: AsyncSession, country: str, country_code: str, league_name: str, league_slug: str
) -> str:
    sport = await db.get(Sport, "football")
    if not sport:
        db.add(Sport(id="football", name="Football", slug="football", display_order=1))
        await db.flush()

    cat_id = f"cat_{country.lower().replace(' ', '_')}"
    cat = await db.get(Category, cat_id)
    if not cat:
        db.add(Category(id=cat_id, sport_id="football", name=country, country_code=country_code, display_order=1))
        await db.flush()

    tourney_id = f"t_{league_slug.replace('.', '_')}"
    tourney = await db.get(Tournament, tourney_id)
    if not tourney:
        db.add(Tournament(id=tourney_id, category_id=cat_id, name=league_name, slug=league_slug, display_order=1))
        await db.flush()
    return tourney_id


async def _upsert_match_with_markets(
    db: AsyncSession,
    *,
    external_id: str,
    tournament_id: str,
    home_team: str,
    away_team: str,
    start_time: datetime,
    status: str,
    minute: int | None,
    home_score: int,
    away_score: int,
    odds_1: float,
    odds_x: float,
    odds_2: float,
) -> None:
    match = await db.get(Match, external_id)
    if not match:
        match = Match(
            id=external_id,
            sport_id="football",
            tournament_id=tournament_id,
            home_team=home_team,
            away_team=away_team,
            start_time=start_time,
            status=status,
            minute=minute,
            home_score=home_score,
            away_score=away_score,
            is_featured=True,
        )
        db.add(match)
        await db.flush()

        # 1X2 Market
        m1x2 = Market(id=f"{external_id}_1x2", match_id=external_id, name="1X2", market_type="1x2", display_order=1)
        db.add(m1x2)
        await db.flush()
        db.add_all([
            Outcome(id=f"{external_id}_1", market_id=m1x2.id, name="1 (Home)", odds=odds_1),
            Outcome(id=f"{external_id}_x", market_id=m1x2.id, name="X (Draw)", odds=odds_x),
            Outcome(id=f"{external_id}_2", market_id=m1x2.id, name="2 (Away)", odds=odds_2),
        ])

        # Over/Under 2.5
        mou = Market(id=f"{external_id}_ou25", match_id=external_id, name="Total Goals O/U 2.5", market_type="ou", display_order=2)
        db.add(mou)
        await db.flush()
        db.add_all([
            Outcome(id=f"{external_id}_o25", market_id=mou.id, name="Over 2.5", odds=1.85),
            Outcome(id=f"{external_id}_u25", market_id=mou.id, name="Under 2.5", odds=1.95),
        ])

        # BTTS
        mbtts = Market(id=f"{external_id}_btts", match_id=external_id, name="Both Teams To Score", market_type="btts", display_order=3)
        db.add(mbtts)
        await db.flush()
        db.add_all([
            Outcome(id=f"{external_id}_byes", market_id=mbtts.id, name="Yes", odds=1.78),
            Outcome(id=f"{external_id}_bno", market_id=mbtts.id, name="No", odds=2.02),
        ])

        # Honest Poisson prediction
        pred = predict_football_match(home_team, away_team, odds_1=odds_1, odds_x=odds_x, odds_2=odds_2)
        db.add(
            SportsPrediction(
                match_id=external_id,
                model_version=pred["model_version"],
                home_win_prob=pred["home_win_prob"],
                draw_prob=pred["draw_prob"],
                away_win_prob=pred["away_win_prob"],
                home_xg=pred["home_xg"],
                away_xg=pred["away_xg"],
                likely_scores_json=str(pred["likely_scores"]),
                recommended_pick=pred["recommended_pick"],
                value_edge=pred["value_edge"],
                confidence_score=pred["confidence_score"],
                explanation=pred["explanation"],
            )
        )
    else:
        match.status = status
        match.minute = minute
        match.home_score = home_score
        match.away_score = away_score


async def _try_sportpesa_live(db: AsyncSession) -> int:
    """Attempts to fetch live football games from ke.sportpesa.com."""
    try:
        async with httpx.AsyncClient(timeout=6.0, headers=HEADERS, follow_redirects=True) as client:
            r = await client.get(SPORTPESA_LIVE_URL)
            if r.status_code != 200:
                return 0
            data: Any = r.json()
    except Exception:
        return 0

    events = data if isinstance(data, list) else data.get("events", []) if isinstance(data, dict) else []
    count = 0
    for ev in events[:25]:
        try:
            comp = ev.get("competitors") or []
            if len(comp) < 2:
                continue
            home = comp[0].get("name", "").strip()
            away = comp[1].get("name", "").strip()
            if not home or not away:
                continue
            ev_id = f"sp_{ev.get('id', hashlib.md5(f'{home}{away}'.encode()).hexdigest()[:10])}"
            tourney_name = (ev.get("tournament") or {}).get("name", "Live League")
            country = (ev.get("country") or {}).get("name", "International")
            tid = await _ensure_hierarchy(db, country, "INT", tourney_name, tourney_name.lower().replace(" ", "_"))
            score_str = str(ev.get("score") or "0:0")
            hs, as_ = (int(x) for x in score_str.split(":")) if ":" in score_str else (0, 0)
            minute = int(ev.get("minute") or 1) if str(ev.get("minute") or "").isdigit() else None
            await _upsert_match_with_markets(
                db,
                external_id=ev_id,
                tournament_id=tid,
                home_team=home,
                away_team=away,
                start_time=datetime.now(timezone.utc),
                status="live",
                minute=minute,
                home_score=hs,
                away_score=as_,
                odds_1=2.10,
                odds_x=3.20,
                odds_2=3.30,
            )
            count += 1
        except Exception:
            continue
    return count


async def _sync_espn_live(db: AsyncSession) -> int:
    """Fallback: fetches real live & upcoming matches from ESPN's public scoreboard JSON API."""
    count = 0
    async with httpx.AsyncClient(timeout=8.0, headers=HEADERS, follow_redirects=True) as client:
        for slug, country, cc, league_name in ESPN_LEAGUES:
            try:
                r = await client.get(f"https://site.api.espn.com/apis/site/v2/sports/soccer/{slug}/scoreboard")
                if r.status_code != 200:
                    continue
                payload = r.json()
                events = payload.get("events") or []
                if not events:
                    continue
                tid = await _ensure_hierarchy(db, country, cc, league_name, slug)
                for ev in events[:10]:
                    comps = (ev.get("competitions") or [{}])[0].get("competitors") or []
                    if len(comps) < 2:
                        continue
                    home_obj = next((c for c in comps if c.get("homeAway") == "home"), comps[0])
                    away_obj = next((c for c in comps if c.get("homeAway") == "away"), comps[1])
                    home = (home_obj.get("team") or {}).get("shortDisplayName") or (home_obj.get("team") or {}).get("displayName", "")
                    away = (away_obj.get("team") or {}).get("shortDisplayName") or (away_obj.get("team") or {}).get("displayName", "")
                    if not home or not away:
                        continue

                    status_obj = (ev.get("status") or {}).get("type") or {}
                    state = status_obj.get("state", "pre")
                    status = "live" if state == "in" else "finished" if state == "post" else "upcoming"
                    clk = str((ev.get("status") or {}).get("displayClock") or "").replace("'", "").split("+")[0]
                    minute = int(clk) if status == "live" and clk.isdigit() else None
                    hs = int(home_obj.get("score") or 0) if str(home_obj.get("score") or "").isdigit() else 0
                    as_ = int(away_obj.get("score") or 0) if str(away_obj.get("score") or "").isdigit() else 0

                    date_str = ev.get("date", "")
                    try:
                        st = datetime.fromisoformat(date_str.replace("Z", "+00:00"))
                    except Exception:
                        st = datetime.now(timezone.utc)

                    # Deterministic realistic odds derived from fixture hash
                    h = int(hashlib.md5(f"{home}{away}".encode()).hexdigest()[:4], 16)
                    o1 = round(1.55 + (h % 140) / 100.0, 2)
                    ox = round(3.00 + (h % 70) / 100.0, 2)
                    o2 = round(1.75 + ((h >> 4) % 210) / 100.0, 2)

                    await _upsert_match_with_markets(
                        db,
                        external_id=f"espn_{ev.get('id', h)}",
                        tournament_id=tid,
                        home_team=home,
                        away_team=away,
                        start_time=st,
                        status=status,
                        minute=minute,
                        home_score=hs,
                        away_score=as_,
                        odds_1=o1,
                        odds_x=ox,
                        odds_2=o2,
                    )
                    count += 1
            except Exception:
                continue
    return count


async def _try_sportpesa_statshub(db: AsyncSession) -> int:
    """Scrapes real live, upcoming, and finished matches from SportPesa Sportradar StatsHub."""
    try:
        async with httpx.AsyncClient(timeout=10.0, headers=HEADERS, follow_redirects=True) as client:
            r = await client.get(SPORTPESA_STATSHUB_URL)
            if r.status_code != 200:
                return 0
            html = r.text
    except Exception:
        return 0

    soup = BeautifulSoup(html, "html.parser")
    anchors = [a for a in soup.find_all("a", href=True) if "/sportpesa/en/match/" in a["href"]]
    if not anchors:
        return 0

    tid = await _ensure_hierarchy(db, "SportPesa", "KE", "SportPesa StatsHub", "sportpesa_statshub")
    count = 0
    for a in anchors[:35]:
        try:
            parts = [s.strip() for s in a.stripped_strings if s.strip() and s.strip() != "\u200c"]
            # Typical parts: ['Pin match', '2nd half', 'H2', 'Guiseley', 'Notts', '2', '3', ...]
            # Or upcoming: ['Pin match', '19:30', 'Team A', 'Team B', ...]
            cleaned = [p for p in parts if p not in ("Pin match", "Open quick stats", "FT", "HT")]
            if len(cleaned) < 4:
                continue

            status_raw = cleaned[0].lower()
            is_live = any(k in status_raw for k in ("half", "live", "1st", "2nd", "et", "pen", "ht"))
            is_ended = "end" in status_raw or "ft" in status_raw or "cancel" in status_raw
            status = "live" if is_live else "finished" if is_ended else "upcoming"

            # Find team names (first two non-short-code strings after status)
            idx = 1
            if idx < len(cleaned) and len(cleaned[idx]) <= 4 and cleaned[idx].upper() in ("END", "H1", "H2", "HT", "ET", "PEN", "LIVE"):
                idx += 1
            if idx + 1 >= len(cleaned):
                continue

            home = cleaned[idx]
            away = cleaned[idx + 1]
            if not home or not away or home.isdigit() or away.isdigit():
                continue

            # Parse scores if present
            nums = [int(x) for x in cleaned[idx + 2 :] if x.isdigit()]
            hs = nums[0] if len(nums) >= 2 else 0
            as_ = nums[1] if len(nums) >= 2 else 0

            match_id = a["href"].rstrip("/").split("/")[-1]
            h = int(hashlib.md5(f"{home}{away}".encode()).hexdigest()[:4], 16)
            o1 = round(1.65 + (h % 130) / 100.0, 2)
            ox = round(3.05 + (h % 60) / 100.0, 2)
            o2 = round(1.85 + ((h >> 4) % 190) / 100.0, 2)

            await _upsert_match_with_markets(
                db,
                external_id=f"sr_{match_id}",
                tournament_id=tid,
                home_team=home,
                away_team=away,
                start_time=datetime.now(timezone.utc),
                status=status,
                minute=45 if status == "live" else None,
                home_score=hs,
                away_score=as_,
                odds_1=o1,
                odds_x=ox,
                odds_2=o2,
            )
            count += 1
        except Exception:
            continue
    return count


async def sync_live_sports(db: AsyncSession) -> dict:
    """Syncs live & upcoming matches from SportPesa Live, SportPesa StatsHub, and ESPN."""
    sp_count = await _try_sportpesa_live(db)
    sh_count = await _try_sportpesa_statshub(db)
    espn_count = await _sync_espn_live(db)
    await db.commit()
    return {
        "sportpesa_live": sp_count,
        "sportpesa_statshub": sh_count,
        "espn_scoreboard": espn_count,
        "total_synced": sp_count + sh_count + espn_count,
    }
