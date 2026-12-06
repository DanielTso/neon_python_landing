import { useMemo } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { PlaygroundStep, TraceTag } from '../../data/playground';
import type { PlaygroundMode } from '../../hooks/usePlaygroundRunner';

export function tagTone(
  tag: TraceTag,
  status?: 'ok' | 'warn' | 'error',
): string {
  if (tag === 'ERROR' || status === 'error' || status === 'warn') {
    return 'text-[var(--color-bad)]';
  }
  if (tag === 'USER') return 'text-[var(--color-accent)]';
  if (tag === 'FINAL') return 'text-[var(--color-ok)]';
  return 'text-[var(--color-cool)]';
}

interface PlaygroundTraceInspectorProps {
  mode: PlaygroundMode;
  model: string;
  executedSteps: PlaygroundStep[];
  totalSteps: number;
  expandedStepId: string | null;
  onToggleStep: (stepId: string | null) => void;
}

export function PlaygroundTraceInspector({
  mode,
  model,
  executedSteps,
  totalSteps,
  expandedStepId,
  onToggleStep,
}: PlaygroundTraceInspectorProps) {
  const metrics = useMemo(
    () =>
      executedSteps.reduce(
        (acc, step) => ({
          latencyMs: acc.latencyMs + step.latencyMs,
          tokens: acc.tokens + step.tokens,
          promptTokens: acc.promptTokens + (step.tokenDetail?.prompt ?? 0),
          candidateTokens:
            acc.candidateTokens + (step.tokenDetail?.candidates ?? 0),
        }),
        { latencyMs: 0, tokens: 0, promptTokens: 0, candidateTokens: 0 },
      ),
    [executedSteps],
  );

  return (
    <aside
      aria-label="Trace inspector"
      className="hairline-cell flex flex-col justify-between p-5 lg:col-span-4"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[17px] text-[var(--color-ink)]">
            Trace inspector
          </h3>
          <span className="measured text-[12px] text-[var(--color-cool)]">
            {model}
          </span>
        </div>

        <dl className="mt-4 grid grid-cols-3 gap-3 border-y border-[var(--color-rule)] py-3">
          <div>
            <dt className="text-[12px] font-medium text-[var(--color-muted)]">
              Steps
            </dt>
            <dd className="measured mt-1 text-[15px] text-[var(--color-ink)]">
              {mode === 'simulated'
                ? `${executedSteps.length}/${totalSteps}`
                : executedSteps.length}
            </dd>
          </div>
          <div>
            <dt className="text-[12px] font-medium text-[var(--color-muted)]">
              Latency
            </dt>
            <dd className="measured mt-1 text-[15px] text-[var(--color-cool)]">
              {metrics.latencyMs} ms
            </dd>
          </div>
          <div>
            <dt className="text-[12px] font-medium text-[var(--color-muted)]">
              Tokens
            </dt>
            <dd className="measured mt-1 text-[15px] text-[var(--color-ink)]">
              {metrics.tokens}
            </dd>
          </div>
        </dl>

        {mode === 'live' &&
          (metrics.promptTokens > 0 || metrics.candidateTokens > 0) && (
            <p className="measured mt-2 text-[12px] text-[var(--color-muted)]">
              prompt {metrics.promptTokens} / candidates{' '}
              {metrics.candidateTokens}
            </p>
          )}

        <div className="mt-4 space-y-2">
          <span className="block text-[13px] font-medium text-[var(--color-muted)]">
            Step payloads
          </span>

          {executedSteps.length === 0 ? (
            <p className="text-[14px] text-[var(--color-muted)]">
              Run or step through a scenario to inspect raw JSON payloads
            </p>
          ) : (
            <ul className="space-y-2">
              {executedSteps.map((step) => {
                const isExpanded = expandedStepId === step.id;
                return (
                  <li
                    key={step.id}
                    className="rounded-[var(--radius-control)] border border-[var(--color-rule)] bg-[var(--color-paper-3)]"
                  >
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => onToggleStep(isExpanded ? null : step.id)}
                      className="flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left transition-colors duration-150 hover:text-[var(--color-ink)]"
                    >
                      <span className="flex items-center gap-2">
                        {isExpanded ? (
                          <ChevronDown
                            className="h-4 w-4 text-[var(--color-muted)]"
                            strokeWidth={1.5}
                          />
                        ) : (
                          <ChevronRight
                            className="h-4 w-4 text-[var(--color-muted)]"
                            strokeWidth={1.5}
                          />
                        )}
                        <span
                          className={`measured text-[12px] ${tagTone(
                            step.tag,
                            step.status,
                          )}`}
                        >
                          {step.tag}
                        </span>
                      </span>
                      <span className="measured text-[12px] text-[var(--color-muted)]">
                        {step.latencyMs} ms
                      </span>
                    </button>

                    {isExpanded && (
                      <div className="border-t border-[var(--color-rule)] px-3 py-2">
                        <pre className="measured overflow-x-auto text-[12px] leading-[1.55] text-[var(--color-ink-2)]">
                          <code>
                            {JSON.stringify(step.rawPayload, null, 2)}
                          </code>
                        </pre>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-5 border-t border-[var(--color-rule)] pt-3 text-[13px] text-[var(--color-muted)]">
        Select any step to inspect its serialized JSON payload
      </div>
    </aside>
  );
}
