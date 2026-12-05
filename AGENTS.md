# Repository Guidelines (`AGENTS.md`)

Shared engineering and design rules for both **Codex CLI (`codex`)** and **Antigravity CLI (`agy`)**. Follow this file as the single source of truth on every change.

---

## 1. Project Structure & Key Files

- **Entry & Config:** `index.html`, `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`
- **Styles & Tokens:** `src/styles/tokens.css`, `src/index.css`
- **State & Logic:**
  - `src/hooks/useTheme.ts` — `light` / `dark` / `system` theme preference (`localStorage` key `pyagent-theme`, synced to `<html data-theme="..." class="dark">`)
  - `src/lib/geminiAgent.ts` — Live BYOK Gemini REST API client (`v1beta/models/{model}:generateContent`) and client-side mock tools (`search_docs`, `run_pytest`, `validate_pydantic`)
  - `src/utils/generatePythonScript.ts` — Standalone `google-genai` Python script and filename generator (`getPythonScriptFilename`)
- **Data Modules:** `src/data/roadmap.ts`, `src/data/architecture.ts`, `src/data/playground.ts`, `src/data/resources.ts`
- **Components:** `src/App.tsx`, `src/components/Navbar.tsx`, `src/components/Hero.tsx`, `src/components/RoadmapSection.tsx`, `src/components/ArchitectureSection.tsx`, `src/components/TerminalPlaygroundSection.tsx`, `src/components/ResourceHub.tsx`, `src/components/QuickstartFooter.tsx`, `src/components/ui/Tabs.tsx`

Do not edit `node_modules/` or `dist/`. Keep dependency changes synced in `package.json` and `package-lock.json` via `npm`.

---

## 2. Design System & Theme (Hallmark `Console`)

- **Active Theme:** Hallmark **Console** (`modern-minimal`) with both official colourways defined in `src/styles/tokens.css`:
  - **Dark (`graphite`, `:root[data-theme="dark"]`):** `--color-paper` `oklch(17% 0.008 250)`, `--color-paper-2` `oklch(21% 0.009 250)`, `--color-paper-3` `oklch(13.5% 0.007 250)`, `--color-ink` `oklch(95% 0.005 250)`, `--color-accent` `oklch(82% 0.15 80)`, `--color-cool` `oklch(77% 0.12 245)`.
  - **Light (`paper`, `:root[data-theme="light"]`):** `--color-paper` `oklch(98% 0.006 85)`, `--color-paper-2` `oklch(95% 0.007 85)`, `--color-paper-3` `oklch(91.5% 0.009 85)`, `--color-ink` `oklch(19% 0.01 60)`, `--color-accent` `oklch(54% 0.14 70)`, `--color-cool` `oklch(48% 0.14 250)`.
- **Semantic Signal Discipline:**
  - **Amber (`--color-accent`)** = human/operator actions, primary CTA, active selection.
  - **Cool Blue (`--color-cool`)** = instrument/agent output, tool calls, timings, versions.
  - **Ok / Bad (`--color-ok`, `--color-bad`)** = pass/fail, validation errors, and status only.
  - Never route raw hex/rgb colors or literal font families outside `src/styles/tokens.css`.
- **Typography:**
  - Display & UI prose: `Host Grotesk`, weights `400` and `500` only (never `700+`, never italic, sentence case everywhere, no uppercase tracked labels).
  - Measured & Code (`.measured`): `Atkinson Hyperlegible Mono` with `font-variant-numeric: tabular-nums slashed-zero` strictly for code, CLI commands, latencies, token counts, model IDs, and stage numbers — never for headings, labels, or buttons.
- **Spacing & Surfaces:**
  - Strict 4px spacing grid (`gap-2`, `gap-3`, `p-4`, `p-5`, `p-6`, etc.; 2px nudge only inside small controls).
  - Flat 1px hairline-divided panels (`.hairline-grid` / `.hairline-cell` / `.hairline-well`) with nested radii (`10px` card, `6px` control, `4px` chip) and `--shadow-card: none`.
  - Container capped at `1200px` centered; `overflow-x: clip` on `html` and `body`.
- **Forbidden AI Clichés:** Never add neon purple/blue glow gradients, gradient text, drop shadows on cards, emoji icons, nested cards-inside-cards, decorative status dots, or `transition: all`.

---

## 3. Skills & MCP Workflow

- **Hallmark:** Maintain Console theme fidelity and Floor invariants on every new section or redesign.
- **21st-dev MCP & Astryx MCP:** Reference `21st-dev` for structural layout/interaction patterns (e.g., Radix vertical tabs in `src/components/ui/Tabs.tsx`) and `astryx` for accessible button, tab, card, and restrained non-clickable badge conventions. Always restyle pulled patterns to `src/styles/tokens.css`.
- **`@lucasmarkes/hairline`:** Keep isometric SVG figures (`Relay` in `src/components/ArchitectureSection.tsx`) on `theme="auto"` so they follow `data-theme`, and always respect `prefers-reduced-motion`.
- **Unslop 9-Step Audit:** After any UI change, run a focused check across **Spacing, Color, Icons, Copy, Type, Layout, Details, Visuals, and Motion**:
  - Uniform `16px` (`h-4 w-4`) `lucide-react` icons at `strokeWidth={1.5}` in text-role colors.
  - Plain, concrete copy with no trailing periods on single-sentence subheads and no invented metrics/testimonials.
  - Transition only `color`, `background-color`, `border-color`, `opacity`, and `transform` (`140ms–150ms`).

---

## 4. Code & Architecture Guardrails

- **Lean Bundle for BYOK:** Keep Live Gemini execution lightweight via direct `fetch` in `src/lib/geminiAgent.ts` (if `@google/genai` is ever added to the frontend, load it via dynamic `import()` so it stays out of the initial bundle).
- **API Key Safety:** Never hardcode API keys, never persist user BYOK keys to `localStorage`, and **never** inject the browser BYOK key into generated or downloaded Python scripts. `src/utils/generatePythonScript.ts` must always initialize `genai.Client()` reading `GEMINI_API_KEY` from the environment and safely escape custom prompts.
- **Accessibility & Responsiveness:** Maintain WCAG AA contrast in both `graphite` and `paper` modes, instant `:focus-visible` outlines, semantic ARIA roles (`tablist`, `radiogroup`, `checkbox`, `aria-expanded`, `aria-live`), full keyboard navigation, and clean layouts at `375px`, `768px`, and `1280px+` with zero horizontal overflow.

---

## 5. Verification Gate

Before declaring any task complete, every agent **must** run and confirm zero errors from:

```sh
npx tsc --noEmit
npm run build
```

When Playwright system libraries (`libnspr4`, `libnss3`, `libgbm1`, `libasound2t64`) are available on the host, also verify the live `npm run dev` page for zero console/page errors and zero horizontal overflow.
