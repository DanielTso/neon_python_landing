import { useState } from 'react';
import { Check, Copy, Square, CheckSquare } from 'lucide-react';
import { useTransientFlag } from '../hooks/useTransientFlag';

const CLI_QUICKSTART = `uv init pyagent-lab --python 3.12
cd pyagent-lab
uv add google-genai pydantic mcp pytest
export GEMINI_API_KEY="your_api_key_here"
uv run python agent_loop.py`;

const CHECKLIST_ITEMS = [
  {
    id: 'uv',
    label: 'Initialize a locked Python 3.12 project with uv init',
  },
  {
    id: 'schema',
    label: 'Define a Pydantic v2 schema for structured model output',
  },
  {
    id: 'tool',
    label: 'Register one read-only tool with explicit argument validation',
  },
  {
    id: 'eval',
    label: 'Add one pytest assertion checking tool selection and step budget',
  },
];

export function QuickstartFooter() {
  const [copied, triggerCopied] = useTransientFlag(1800);
  const [checkedIds, setCheckedIds] = useState<string[]>(['uv']);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(CLI_QUICKSTART);
      triggerCopied();
    } catch {
      // Clipboard unavailable
    }
  };

  const toggleItem = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <>
      <section
        id="quickstart"
        aria-labelledby="quickstart-heading"
        className="border-b border-[var(--color-rule)] bg-[var(--color-paper-2)] py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1200px] px-6 md:px-8">
          <div className="hairline-grid grid-cols-1 lg:grid-cols-12">
            <div className="hairline-cell p-6 lg:col-span-5">
              <h2
                id="quickstart-heading"
                className="text-[28px] leading-[1.1] tracking-[-0.03em] text-[var(--color-ink)] sm:text-[32px]"
              >
                First-hour starter checklist
              </h2>
              <p className="mt-3 text-[15px] text-[var(--color-muted)]">
                Four concrete checks before you wire an agent to live services
              </p>

              <ul className="mt-6 space-y-3">
                {CHECKLIST_ITEMS.map((item) => {
                  const isChecked = checkedIds.includes(item.id);
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={isChecked}
                        onClick={() => toggleItem(item.id)}
                        className="flex w-full cursor-pointer items-start gap-3 rounded-[var(--radius-control)] border border-[var(--color-rule)] bg-[var(--color-paper-3)] px-4 py-3 text-left text-[14px] text-[var(--color-ink-2)] transition-colors duration-150 hover:border-[var(--color-rule-2)] hover:text-[var(--color-ink)]"
                      >
                        {isChecked ? (
                          <CheckSquare
                            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent)]"
                            strokeWidth={1.5}
                          />
                        ) : (
                          <Square
                            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-muted)]"
                            strokeWidth={1.5}
                          />
                        )}
                        <span
                          className={
                            isChecked ? 'text-[var(--color-ink)]' : undefined
                          }
                        >
                          {item.label}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              <p
                aria-live="polite"
                className="measured mt-4 text-[13px] text-[var(--color-cool)]"
              >
                {checkedIds.length} / {CHECKLIST_ITEMS.length} checks complete
              </p>
            </div>

            <div className="hairline-well flex flex-col justify-between p-6 lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[15px] font-medium text-[var(--color-ink)]">
                    CLI quickstart
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    aria-label="Copy CLI quickstart commands"
                    className="btn-primary px-3 py-1.5 text-[14px]"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4" strokeWidth={1.5} />
                        Copied commands
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" strokeWidth={1.5} />
                        Copy quickstart
                      </>
                    )}
                  </button>
                </div>

                <pre className="measured mt-5 overflow-x-auto rounded-[var(--radius-control)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-4 text-[14px] leading-[1.7] text-[var(--color-ink-2)]">
                  <code>{CLI_QUICKSTART}</code>
                </pre>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-rule)] pt-4 text-[14px] text-[var(--color-muted)]">
                <span>Requires Python 3.12+ and uv</span>
                <a
                  href="#roadmap"
                  className="font-medium text-[var(--color-ink)] underline decoration-[var(--color-rule-2)] underline-offset-4 transition-colors duration-150 hover:text-[var(--color-accent)] hover:decoration-[var(--color-accent)]"
                >
                  Review Stage 01
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-[var(--color-paper)] py-10" role="contentinfo">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-4 px-6 text-[14px] text-[var(--color-muted)] sm:flex-row sm:items-center md:px-8">
          <div className="flex items-center gap-2 text-[var(--color-ink)]">
            <span
              aria-hidden="true"
              className="inline-block h-2 w-2 rounded-[2px] bg-[var(--color-accent)]"
            />
            <span className="font-medium">pyagent</span>
            <span className="text-[var(--color-muted)]">
              Python AI-agent engineering guide
            </span>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap gap-6">
            <a
              href="#roadmap"
              className="transition-colors duration-150 hover:text-[var(--color-ink)]"
            >
              Roadmap
            </a>
            <a
              href="#architecture"
              className="transition-colors duration-150 hover:text-[var(--color-ink)]"
            >
              Architecture
            </a>
            <a
              href="#playground"
              className="transition-colors duration-150 hover:text-[var(--color-ink)]"
            >
              Playground
            </a>
            <a
              href="#resources"
              className="transition-colors duration-150 hover:text-[var(--color-ink)]"
            >
              Resources
            </a>
            <a
              href="#quickstart"
              className="transition-colors duration-150 hover:text-[var(--color-ink)]"
            >
              Quickstart
            </a>
          </nav>
        </div>
      </footer>
    </>
  );
}
