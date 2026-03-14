"""
AI Summariser Bot — RAG (Retrieval-Augmented Generation) over live DB data

Architecture:
  1. User asks a natural-language question
  2. Fetch ALL relevant DB context (startups, investors, deals)
  3. Build a structured context string → inject into system prompt
  4. Call OpenRouter LLM — answer grounded in real data
  5. Return reply + sources used

This demonstrates: RAG pattern, AI Agent concept, LLM orchestration
"""

import httpx
from typing import Any, Dict, List
from sqlalchemy.orm import Session

from ..core.config import Settings
from ..models.startup import Startup
from ..models.investor import Investor
from ..models.deal import Deal
from ..models.event import Event


class AISummariserService:
    """
    RAG-based ecosystem assistant.

    Reads live DB data on every request → grounds the LLM in facts →
    eliminates hallucinations about startups/investors/deals.
    """

    def __init__(self, settings: Settings):
        self.settings = settings
        self.api_key  = settings.api_key
        self.base_url = settings.openrouter_base_url
        self.model    = settings.default_ai_model

    # ─────────────────────────────────────────────────────────────────────
    # Context Builder (RAG retrieval step)
    # ─────────────────────────────────────────────────────────────────────

    def _build_context(self, db: Session) -> str:
        """Fetch and format all ecosystem data as structured context."""
        startups  = db.query(Startup).order_by(Startup.ai_score.desc().nullslast()).all()
        investors = db.query(Investor).all()
        deals     = db.query(Deal).all()
        events    = db.query(Event).order_by(Event.date).limit(5).all()

        lines: List[str] = []

        # ── Startups ──────────────────────────────────────────────────
        lines.append("=== STARTUPS ===")
        for s in startups:
            score = f" | AI Score: {s.ai_score:.0f}/100" if s.ai_score else " | Not analyzed"
            lines.append(
                f"  [{s.id}] {s.name} | {s.industry} | {s.stage}"
                f" | Goal: ${s.funding_goal:,.0f}{score}"
            )

        # ── Investors ─────────────────────────────────────────────────
        lines.append("\n=== INVESTORS ===")
        for inv in investors:
            lines.append(
                f"  [{inv.id}] {inv.name} @ {inv.firm}"
                f" | Focus: {inv.industries}"
                f" | Ticket: {inv.investment_range}"
                f" | Deployed: ${inv.total_invested:,.0f}"
            )

        # ── Deal Pipeline ─────────────────────────────────────────────
        lines.append("\n=== DEAL PIPELINE ===")
        status_groups: Dict[str, List] = {}
        total_value = 0.0
        for d in deals:
            status_groups.setdefault(d.status, []).append(d)
            total_value += d.amount

        lines.append(f"  Total deal value: ${total_value:,.0f}")
        for status, group in status_groups.items():
            value = sum(d.amount for d in group)
            lines.append(f"  {status}: {len(group)} deals | ${value:,.0f}")

        # ── Events ────────────────────────────────────────────────────
        if events:
            lines.append("\n=== UPCOMING EVENTS ===")
            for ev in events:
                lines.append(
                    f"  {ev.title} | {ev.date.strftime('%b %d, %Y')}"
                    f" | {ev.attendee_count} attending"
                )

        return "\n".join(lines)

    def _system_prompt(self, context: str) -> str:
        return f"""You are an AI assistant for IFAVHUB, a startup ecosystem platform in Abu Dhabi, UAE.
You have real-time access to the platform's live data and help founders, investors, and ecosystem managers make better decisions.

LIVE ECOSYSTEM DATA:
{context}

INSTRUCTIONS:
- Answer based ONLY on the data above — never hallucinate numbers or names
- Be concise, specific, and data-driven
- Format amounts clearly ($1.5M, not 1500000)
- For investment recommendations, cite AI scores and traction data
- If something isn't in the data, say so clearly
- You may use markdown formatting (bold, lists) for clarity"""

    # ─────────────────────────────────────────────────────────────────────
    # Chat (RAG generation step)
    # ─────────────────────────────────────────────────────────────────────

    # Mode-specific system prompt additions
    _MODE_INSTRUCTIONS: Dict[str, str] = {
        "analyst": (
            "\nYour role: DATA ANALYST. Prioritize quantitative insights — scores, amounts, counts, comparisons, trends. "
            "Use tables and bullet lists. Lead with numbers."
        ),
        "scout": (
            "\nYour role: INVESTMENT SCOUT. Identify high-potential startups for investors. "
            "Match investor criteria to startup profiles. Highlight traction metrics and AI scores. "
            "Always suggest top 3 candidates when asked for recommendations."
        ),
        "advisor": (
            "\nYour role: STRATEGIC ADVISOR. Give high-level strategic guidance, market insights, "
            "and ecosystem-level perspective. Think long-term. Suggest next actions for founders and investors."
        ),
    }

    async def chat(
        self,
        message: str,
        history: List[Dict[str, str]],
        db:      Session,
        model:   str | None = None,
        mode:    str | None = None,
    ) -> Dict[str, Any]:
        """
        RAG pipeline:
          retrieve (DB fetch) → augment (inject context + mode) → generate (LLM)
        """
        context     = self._build_context(db)
        active_model = model or self.model

        # Build system prompt with optional mode instruction
        system_content = self._system_prompt(context)
        if mode and mode in self._MODE_INSTRUCTIONS:
            system_content += self._MODE_INSTRUCTIONS[mode]

        # Some providers (Google AI Studio — Gemma models) reject the system role.
        # For those, fold the system content into the first user message.
        NO_SYSTEM_ROLE = ("google/gemma", "gemma-3", "gemma-2")
        supports_system = not any(k in active_model.lower() for k in NO_SYSTEM_ROLE)

        if supports_system:
            messages = [{"role": "system", "content": system_content}]
            messages.extend(history[-8:])
            messages.append({"role": "user", "content": message})
        else:
            # Fold system context into the user turn
            messages = list(history[-8:])
            messages.append({
                "role": "user",
                "content": f"{system_content}\n\n---\n\nUser question: {message}",
            })

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type":  "application/json",
            "HTTP-Referer":  "http://localhost:8000",
            "X-Title":       "IFAVHUB AI Assistant",
        }
        payload = {
            "model":       active_model,
            "messages":    messages,
            "temperature": 0.4,   # lower temp = more factual
            "max_tokens":  800,
        }

        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(self.base_url, headers=headers, json=payload)
            if response.status_code != 200:
                raise Exception(
                    f"OpenRouter error {response.status_code}: {response.text[:300]}"
                )

        reply = response.json()["choices"][0]["message"]["content"]

        return {
            "reply":   reply,
            "model":   self.model,
            "sources": ["startups", "investors", "deals", "events"],
        }
