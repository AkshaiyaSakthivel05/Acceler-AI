"""AI routes — Pitch Analyzer + Semantic Search + RAG Summariser Bot"""

from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from pydantic import BaseModel
from typing import List, Dict

from ...core.dependencies import (
    AIAnalyzerDep,
    AISummariserDep,
    StartupServiceDep,
    DatabaseDep,
)
from ...models.pitch_analysis import PitchAnalysis
from ...schemas.analysis import AnalysisResponse

router = APIRouter()


# ─────────────────────────────────────────────────────────────────────────────
# Pitch Deck Analyzer
# ─────────────────────────────────────────────────────────────────────────────

@router.post("/analyze-pitch")
async def analyze_pitch(
    file:            UploadFile = File(...),
    startup_id:      int        = Form(...),
    model:           str        = Form("mistralai/mistral-7b-instruct:free"),
    ai_service:      AIAnalyzerDep      = None,
    startup_service: StartupServiceDep  = None,
    db:              DatabaseDep        = None,
):
    """
    Upload a pitch deck PDF and get AI analysis.

    Free models (no API cost):
      - mistralai/mistral-7b-instruct:free   (default, reliable)
      - meta-llama/llama-3.1-8b-instruct:free
      - google/gemma-2-9b-it:free

    Paid models (best quality):
      - anthropic/claude-3.5-sonnet
      - openai/gpt-4-turbo
    """
    if not file.filename.endswith(".pdf"):
        raise HTTPException(400, "Only PDF files are supported")

    startup = startup_service.get_by_id(startup_id)
    if not startup:
        raise HTTPException(404, "Startup not found")

    try:
        pdf_bytes = await file.read()
        if len(pdf_bytes) > 10_000_000:
            raise HTTPException(400, "File size exceeds 10MB limit")

        analysis = await ai_service.analyze_pitch_deck(
            pdf_bytes,
            model=model,
            startup_id=startup_id,
            startup_name=startup.name,
        )

        pitch_analysis = PitchAnalysis(
            startup_id=startup_id,
            score=analysis["score"],
            strengths=analysis["strengths"],
            weaknesses=analysis["weaknesses"],
            suggestions=analysis["suggestions"],
            summary=analysis["summary"],
        )
        db.add(pitch_analysis)

        startup_service.update_ai_analysis(
            startup_id=startup_id,
            score=analysis["score"],
            analysis=analysis,
            pitch_deck_url=f"uploads/{file.filename}",
        )

        db.commit()
        db.refresh(pitch_analysis)

        return {
            "success":    True,
            "analysis_id": pitch_analysis.id,
            "score":       analysis["score"],
            "strengths":   analysis["strengths"],
            "weaknesses":  analysis["weaknesses"],
            "suggestions": analysis["suggestions"],
            "summary":     analysis["summary"],
            "model_used":  model,
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, f"Analysis failed: {str(e)}")


@router.get("/analysis/{startup_id}", response_model=List[AnalysisResponse])
async def get_pitch_analysis(startup_id: int, db: DatabaseDep):
    """Get all pitch analyses for a startup."""
    return (
        db.query(PitchAnalysis)
        .filter(PitchAnalysis.startup_id == startup_id)
        .order_by(PitchAnalysis.created_at.desc())
        .all()
    )


# ─────────────────────────────────────────────────────────────────────────────
# Semantic Similarity Search (ChromaDB)
# ─────────────────────────────────────────────────────────────────────────────

@router.get("/similar/{startup_id}")
async def find_similar_startups(
    startup_id:      int,
    ai_service:      AIAnalyzerDep,
    startup_service: StartupServiceDep,
):
    """
    Find semantically similar startups using ChromaDB vector search.
    Returns ranked results by cosine similarity.
    """
    startup = startup_service.get_by_id(startup_id)
    if not startup:
        raise HTTPException(404, "Startup not found")

    query   = f"{startup.name} {startup.industry} {startup.description}"
    similar = ai_service.find_similar_startups(query, n_results=4)
    # Exclude self
    return [s for s in similar if s["startup_id"] != startup_id]


# ─────────────────────────────────────────────────────────────────────────────
# RAG Summariser Bot
# ─────────────────────────────────────────────────────────────────────────────

class ChatMessage(BaseModel):
    role:    str   # "user" | "assistant"
    content: str


class ChatRequest(BaseModel):
    message: str
    history: List[ChatMessage] = []
    model:   str | None = None   # override default model per-request
    mode:    str | None = None   # "analyst" | "scout" | "advisor"


@router.post("/chat")
async def chat_with_assistant(
    request:    ChatRequest,
    summariser: AISummariserDep,
    db:         DatabaseDep,
):
    """
    RAG-based AI assistant — reads live DB data and answers questions.

    Architecture: retrieve (DB) → augment (inject context + mode) → generate (LLM)

    Modes:
      - analyst  : data-driven metrics and comparisons
      - scout    : investment scouting and startup matching
      - advisor  : strategic guidance and ecosystem insights

    Example questions:
      - "Which startup has the highest AI score?"
      - "Who are the HealthTech investors?"
      - "Recommend a startup for a $500K investment"
      - "Summarize the current deal pipeline"
    """
    try:
        history = [{"role": m.role, "content": m.content} for m in request.history]
        return await summariser.chat(
            message=request.message,
            history=history,
            db=db,
            model=request.model,
            mode=request.mode,
        )
    except Exception as e:
        raise HTTPException(500, f"Chat failed: {str(e)}")
