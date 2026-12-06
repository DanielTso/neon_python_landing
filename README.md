# pyagent — Python AI-Agent Developer Landing Page

**Live Demo:** https://neon-python-landing.webdeveloperarizona.workers.dev

![pyagent CLI build & live check demo](./demo.gif)

A runnable, client-side landing page and interactive field guide for software engineers transitioning into **Python AI-Agent development**. Built with Vite, React 19, TypeScript, Tailwind CSS v4, and `@lucasmarkes/hairline`, styled with the Hallmark **Console** theme (`graphite` dark and `paper` light colourways).

## Key Features

- **Hero & Live Agent Loop Trace (`src/components/Hero.tsx`):** Value proposition, primary/secondary CTAs, copyable `agent_loop.py` (`google-genai` + `pydantic`), and an interactive step-through execution trace.
- **Interactive 5-Stage Learning Roadmap (`src/components/RoadmapSection.tsx`):** Accessible vertical tabs (`@radix-ui/react-tabs`) covering:
  1. Modern Python & Async (`uv`, `pydantic`, `asyncio`, `fastapi`)
  2. LLM APIs & Structured Outputs (`google-genai`, `anthropic`, `openai`, `pydantic`)
  3. Agent Architectures (`langgraph`, `pydantic-ai`, `sqlite3`)
  4. Context, RAG & MCP (`mcp`, `qdrant-client`, `pgvector`, `bm25s`)
  5. Evals, Guardrails & Production (`promptfoo`, `opentelemetry-sdk`, `pytest`, `docker`)
- **Hairline Architecture Visual (`src/components/ArchitectureSection.tsx`):** Cursor-reactive isometric SVG relay diagram (`Relay` from `@lucasmarkes/hairline/react`) with live instrument readout (`onRead`) and an interactive 4-subsystem inspector (`LLM Reasoning Core`, `Tools & MCP Servers`, `Memory & State Store`, `Eval & Trace Loop`).
- **Python AI-Agent Terminal Playground (`src/components/TerminalPlaygroundSection.tsx`):**
  - **Simulated Mode (default):** 3 preset ReAct scenarios (`Tool Calling (MCP)`, `Debug & Fix Loop`, `Structured Extraction`) plus a custom prompt bar, **Run / Pause / Step / Reset / Speed (1x–2x)** controls, and a **Trace Inspector** with per-step latency, token counts, and expandable raw JSON payloads.
  - **Live Gemini (BYOK) Mode (`src/lib/geminiAgent.ts`):** Direct browser-to-Google Gemini REST API execution with multi-turn client-side function calling (`search_docs`, `run_pytest`, `validate_pydantic`), real `usageMetadata` token counts, latency tracking, and clean `[ERROR]` handling with one-click fallback to Simulated mode.
  - **Copy as Python, View Script & Download `.py` (`src/utils/generatePythonScript.ts`):** Generates standalone Python 3.11+ `google-genai` scripts synced to the active scenario (or escaped custom prompt) and selected model, with one-click clipboard copy, inline preview drawer, and `.py` file export.
- **Filterable Resource Hub (`src/components/ResourceHub.tsx`):** Category filters (`All`, `SDKs & Frameworks`, `Docs & Specs`, `Open-Source Repos`, `Courses & Guides`) and live search across 12 curated Python agent resources.
- **Starter Checklist & CLI Quickstart (`src/components/QuickstartFooter.tsx`):** Interactive first-hour checklist and copyable `uv` setup commands.
- **Light, Dark & System Theme Modes (`src/hooks/useTheme.ts`):** Instant no-flash theme switching across Console's `graphite` (dark) and `paper` (light) colourways, synced with `@lucasmarkes/hairline`.

## Tech Stack

- **Build & UI:** Vite 8, React 19, TypeScript, Tailwind CSS v4 (`@tailwindcss/vite`)
- **Primitives & Icons:** `@radix-ui/react-tabs`, `lucide-react`
- **Isometric SVG Animation:** `@lucasmarkes/hairline` (`Relay` component)
- **Live BYOK Execution:** Direct browser `fetch` to Google's Gemini REST API (`v1beta/models/{model}:generateContent`) in `src/lib/geminiAgent.ts` (zero extra SDK bundle weight; generated Python scripts target the unified `google-genai` Python SDK)

## Project Structure

```text
├── index.html                              # Font imports + no-flash theme bootstrap
├── package.json                            # Scripts and dependencies
├── src/
│   ├── App.tsx                             # Page layout composition
│   ├── main.tsx                            # React root entry
│   ├── index.css                           # Tailwind v4 + token imports
│   ├── styles/tokens.css                   # Hallmark Console (graphite + paper) OKLCH tokens
│   ├── hooks/useTheme.ts                   # Light / Dark / System theme state & OS listener
│   ├── lib/geminiAgent.ts                  # Live Gemini REST client + local mock tools
│   ├── utils/generatePythonScript.ts       # Standalone google-genai script & filename generator
│   ├── data/
│   │   ├── roadmap.ts                      # 5-stage roadmap content and Python snippets
│   │   ├── architecture.ts                 # 4 agent subsystem specs
│   │   ├── playground.ts                   # 3 preset scenarios + custom trace builder
│   │   └── resources.ts                    # 12 curated resources and categories
│   └── components/
│       ├── ui/Tabs.tsx                     # Radix vertical tabs styled with Console tokens
│       ├── Navbar.tsx                      # Sticky nav + Light/Dark/System switcher
│       ├── Hero.tsx                        # Hero + agent_loop.py + step-through trace
│       ├── RoadmapSection.tsx              # Interactive 5-stage roadmap
│       ├── ArchitectureSection.tsx         # Hairline Relay diagram + subsystem inspector
│       ├── TerminalPlaygroundSection.tsx   # Simulated + BYOK playground + Trace Inspector
│       ├── ResourceHub.tsx                 # Filterable and searchable resource directory
│       └── QuickstartFooter.tsx            # Interactive checklist + uv CLI quickstart + footer
```

## Quick Start

```sh
npm install
npm run dev
```

Type-check and build for production:

```sh
npx tsc --noEmit
npm run build
npm run preview
```

## BYOK Privacy Note

In **Live Gemini (BYOK)** mode, your Gemini API key (`AIza...`) is stored strictly in React component state (browser memory only) and sent directly from your browser to `generativelanguage.googleapis.com` via the `x-goog-api-key` header. It is never sent to any backend server, never persisted to `localStorage`, and never embedded into scripts generated by **Copy as Python** or **Download `.py`** (which always read `GEMINI_API_KEY` from the environment via `genai.Client()`).
