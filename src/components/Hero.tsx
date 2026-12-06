import { useState } from 'react';
import { Check, Copy, Play, RotateCcw } from 'lucide-react';
import { useTransientFlag } from '../hooks/useTransientFlag';

interface TraceStep {
  id: string;
  step: string;
  actor: 'operator' | 'instrument';
  event: string;
  detail: string;
  latency: string;
}

const AGENT_LOOP_CODE = `from google import genai
from pydantic import BaseModel

class ToolCall(BaseModel):
    name: str
    query: str

def run_agent(goal: str, max_steps: int = 4) -> str:
    client = genai.Client()
    messages = [{"role": "user", "parts": [goal]}]

    for step in range(max_steps):
        reply = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=messages,
            config={"tools": [search_runbooks, query_metrics]},
        )
        if not reply.function_calls:
            return reply.text

        for call in reply.function_calls:
            result = dispatch_tool(call.name, call.args)
            messages.append({"role": "tool", "parts": [result]})

    raise RuntimeError("step_budget_exceeded")`;

const TRACE_STEPS: TraceStep[] = [
  {
    id: 't1',
    step: '01',
    actor: 'operator',
    event: 'user.goal',
    detail: 'Investigate checkout 502 spike since 14:10 UTC',
    latency: '0 ms',
  },
  {
    id: 't2',
    step: '02',
    actor: 'instrument',
    event: 'tool.call',
    detail: 'query_metrics(service="checkout", window="15m") -> 502_rate=4.8%',
    latency: '184 ms',
  },
  {
    id: 't3',
    step: '03',
    actor: 'instrument',
    event: 'tool.call',
    detail: 'search_runbooks(query="checkout upstream timeout") -> rb-042',
    latency: '92 ms',
  },
  {
    id: 't4',
    step: '04',
    actor: 'instrument',
    event: 'agent.final',
    detail: 'Root cause: pool exhaustion after deploy 4f9a. Runbook rb-042 attached.',
    latency: '412 ms',
  },
];

export function Hero() {
  const [copied, triggerCopied] = useTransientFlag(1800);
  const [activeStepCount, setActiveStepCount] = useState(2);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(AGENT_LOOP_CODE);
      triggerCopied();
    } catch {
      // Clipboard unavailable
    }
  };

  const handleStep = () => {
    setActiveStepCount((prev) => (prev >= TRACE_STEPS.length ? 1 : prev + 1));
  };

  return (
    <section
      aria-labelledby="hero-heading"
      className="border-b border-[var(--color-rule)] bg-[var(--color-paper)]"
    >
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-10 px-6 py-12 md:px-8 lg:grid-cols-12 lg:gap-12 lg:py-16">
        <div className="min-w-0 lg:col-span-5">
          <h1
            id="hero-heading"
            className="text-[40px] leading-[1.04] tracking-[-0.03em] text-[var(--color-ink)] sm:text-[48px] lg:text-[52px]"
          >
            Build Python AI agents that hold up in production
          </h1>

          <p className="mt-4 max-w-[46ch] text-[17px] leading-[1.55] text-[var(--color-ink-2)]">
            A five-stage engineering track from async Python and structured
            outputs to MCP tools, stateful loops, and automated evals
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#roadmap" className="btn-primary">
              Start the Roadmap
            </a>
            <a href="#resources" className="btn-secondary">
              Browse Resources
            </a>
          </div>

          <dl className="mt-10 grid grid-cols-3 gap-3 border-t border-[var(--color-rule)] pt-6 sm:gap-4">
            <div className="min-w-0">
              <dt className="text-[13px] font-medium text-[var(--color-muted)]">
                Progression
              </dt>
              <dd className="measured mt-1 text-[14px] text-[var(--color-ink)] sm:text-[16px]">
                5 stages
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-[13px] font-medium text-[var(--color-muted)]">
                Runtime
              </dt>
              <dd className="measured mt-1 text-[14px] text-[var(--color-cool)] sm:text-[16px]">
                Python 3.12+
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-[13px] font-medium text-[var(--color-muted)]">
                Protocol
              </dt>
              <dd className="measured mt-1 text-[14px] text-[var(--color-ink)] sm:text-[16px]">
                MCP + JSON
              </dd>
            </div>
          </dl>
        </div>

        <div className="min-w-0 lg:col-span-7">
          <div className="hairline-grid">
            <div className="hairline-cell flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="measured text-[13px] text-[var(--color-ink)]">
                  agent_loop.py
                </span>
                <span className="chip-cool">Minimal loop</span>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copy minimal Python agent loop code"
                className="inline-flex cursor-pointer items-center gap-2 rounded-[var(--radius-control)] border border-[var(--color-rule-2)] bg-[var(--color-paper-3)] px-3 py-1 text-[13px] font-medium text-[var(--color-ink-2)] transition-colors duration-150 hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4" strokeWidth={1.5} />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" strokeWidth={1.5} />
                    Copy
                  </>
                )}
              </button>
            </div>

            <div className="hairline-well overflow-x-auto px-4 py-4">
              <pre className="measured text-[13px] leading-[1.6] text-[var(--color-ink-2)]">
                <code>{AGENT_LOOP_CODE}</code>
              </pre>
            </div>

            <div className="hairline-cell px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
                <span className="text-[13px] font-medium text-[var(--color-muted)]">
                  Execution trace
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleStep}
                    aria-label="Advance execution trace step"
                    className="inline-flex cursor-pointer items-center gap-2 rounded-[var(--radius-control)] border border-[var(--color-rule-2)] bg-[var(--color-paper-3)] px-3 py-1 text-[13px] font-medium text-[var(--color-ink)] transition-colors duration-150 hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
                  >
                    {activeStepCount >= TRACE_STEPS.length ? (
                      <>
                        <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
                        Replay trace
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4" strokeWidth={1.5} />
                        Step ({activeStepCount}/{TRACE_STEPS.length})
                      </>
                    )}
                  </button>
                </div>
              </div>

              <ol
                aria-live="polite"
                className="min-w-0 space-y-2 border-l border-[var(--color-rule-2)] pl-3"
              >
                {TRACE_STEPS.slice(0, activeStepCount).map((entry) => (
                  <li
                    key={entry.id}
                    className="grid grid-cols-[24px_minmax(0,1fr)_auto] items-baseline gap-2 text-[13px]"
                  >
                    <span
                      className={`measured ${
                        entry.actor === 'operator'
                          ? 'text-[var(--color-accent)]'
                          : 'text-[var(--color-cool)]'
                      }`}
                    >
                      {entry.step}
                    </span>
                    <span className="measured truncate text-[var(--color-ink-2)]" title={entry.detail}>
                      <span
                        className={
                          entry.actor === 'operator'
                            ? 'text-[var(--color-accent)]'
                            : 'text-[var(--color-cool)]'
                        }
                      >
                        {entry.event}
                      </span>{' '}
                      {entry.detail}
                    </span>
                    <span className="measured text-[12px] text-[var(--color-muted)]">
                      {entry.latency}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
