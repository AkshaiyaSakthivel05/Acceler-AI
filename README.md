
# IFAVHUB — Startup Ecosystem Platform

A platform for startup accelerators to manage startups, investors, deals, and events — with AI-powered pitch deck analysis and a natural language assistant.

---

## What We Built

| Module       | Description                                                                        |
| ------------ | ---------------------------------------------------------------------------------- |
| Dashboard    | Live stats from DB — funding raised, active deals, upcoming events, AI task queue |
| Startups     | Register startups, track stage & funding goal, view AI score                       |
| Investors    | Manage investor profiles, firm, ticket size, focus industries                      |
| Deals        | Link startups ↔ investors, track deal status and amount                           |
| Events       | Schedule pitch nights and networking events                                        |
| Fundraising  | Per-startup funding progress vs goal, active campaigns                             |
| Accelerators | Startups grouped by stage (Pre-Seed → Series C) with AI scores                    |
| Documents    | Pitch deck upload hub, linked to AI Analyzer                                       |
| Messages     | In-app messaging between startups and investors                                    |
| AI Analyzer  | Upload PDF pitch deck → AI scores it (0–100) across 5 dimensions                 |
| AI Assistant | Natural language Q&A over live DB data with conversation memory                    |

---

## System Workflow

```
User uploads PDF pitch deck
        │
        ▼
  PyPDF2 extracts text
        │
        ▼
  LangChain splits into chunks
        │
        ▼
  ChromaDB stores vectors (in-memory)
        │
        ▼
  OpenRouter LLM scores pitch (0-100)
  across: Team · Market · Product · Traction · Financials
        │
        ▼
  Score + summary saved to SQLite DB
        │
        ▼
  Dashboard & Accelerators show live AI score
```

```
User asks natural language question
        │
        ▼
  SQLAlchemy fetches relevant DB rows
  (startups, investors, deals, events)
        │
        ▼
  Context injected into LLM system prompt
        │
        ▼
  OpenRouter LLM answers using live data
        │
        ▼
  Last 8 messages kept in frontend state
  for multi-turn conversation
```

---

## Tech Stack

### Backend

- **FastAPI** — REST API framework
- **SQLAlchemy** — ORM + SQLite database
- **Pydantic** — request/response validation
- **PyPDF2** — PDF text extraction
- **LangChain** — text chunking (RecursiveCharacterTextSplitter)
- **ChromaDB** — in-memory vector store for similarity search
- **OpenRouter API** — LLM gateway (default: `arcee-ai/trinity-mini:free`)
- **UV** — Python package manager

### Frontend

- **React 18 + TypeScript + Vite**
- **TailwindCSS v4** — utility-first styling
- **shadcn/ui** — component library
- **TanStack Query** — server state, caching, cache invalidation
- **react-hook-form + zod** — form validation
- **React Router v6** — client-side routing
- **Bun** — JS runtime & package manager

---

## AI Models

| Model                                     | Role                                                                |
| ----------------------------------------- | ------------------------------------------------------------------- |
| `arcee-ai/trinity-mini:free`            | Default — supports system role, used for both analyzer & assistant |
| `google/gemma-3-1b-it:free`             | Fallback — system prompt folded into user message                  |
| `meta-llama/llama-3.2-3b-instruct:free` | Fast fallback option                                                |

---

## Two AI Workflows

**Analyzer** — writes to DB

> PDF → extract → chunk → embed → LLM score → save score + summary

**Assistant** — reads from DB

> Question → fetch DB context → LLM answer → stateless (history in frontend)

---

## Preview

![Acceler-AI Platform](ai-pitch-analyzer.png)
