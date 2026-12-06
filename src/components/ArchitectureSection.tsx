import { useEffect, useRef, useState } from 'react';
import { Relay } from '@lucasmarkes/hairline/react';
import { ARCHITECTURE_NODES } from '../data/architecture';

export function ArchitectureSection() {
  const [selectedId, setSelectedId] = useState(ARCHITECTURE_NODES[0].id);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [hairlineReadout, setHairlineReadout] = useState(
    'Move cursor across the relay hub to trace hop-by-hop execution',
  );
  const radioRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(media.matches);
    const onChange = (event: MediaQueryListEvent) =>
      setPrefersReducedMotion(event.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const selectedNode =
    ARCHITECTURE_NODES.find((node) => node.id === selectedId) ??
    ARCHITECTURE_NODES[0];

  return (
    <section
      id="architecture"
      aria-labelledby="architecture-heading"
      className="border-b border-[var(--color-rule)] bg-[var(--color-paper-3)] py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1200px] px-6 md:px-8">
        <div className="max-w-[60ch]">
          <h2
            id="architecture-heading"
            className="text-[32px] leading-[1.08] tracking-[-0.03em] text-[var(--color-ink)] sm:text-[36px]"
          >
            How a Python agent loop connects
          </h2>
          <p className="mt-3 text-[16px] text-[var(--color-muted)]">
            Every production agent routes through one central reasoning core
            linked to typed tools, checkpointed memory, and an automated eval
            loop
          </p>
        </div>

        <div className="hairline-grid mt-10 grid-cols-1 lg:grid-cols-12">
          <div className="hairline-well flex flex-col justify-between p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[14px] font-medium text-[var(--color-ink-2)]">
                Interactive relay topology
              </span>
              <span className="chip-cool">Pointer reactive</span>
            </div>

            <div className="my-4 flex min-h-[280px] items-center justify-center sm:min-h-[320px]">
              <Relay
                theme="auto"
                intensity={0.65}
                play={!prefersReducedMotion}
                onRead={setHairlineReadout}
                label="Isometric relay diagram showing an LLM hub branching to tools, memory, state, and evaluation nodes"
                className="h-[280px] w-full max-w-[480px] sm:h-[320px]"
              />
            </div>

            <div className="border-t border-[var(--color-rule)] pt-3">
              <span className="text-[12px] font-medium text-[var(--color-muted)]">
                Instrument readout
              </span>
              <p
                aria-live="polite"
                className="measured mt-1 truncate text-[13px] text-[var(--color-cool)]"
              >
                {hairlineReadout}
              </p>
            </div>
          </div>

          <div className="hairline-cell flex flex-col justify-between p-6 lg:col-span-5">
            <div>
              <span className="text-[14px] font-medium text-[var(--color-muted)]">
                Inspect subsystem
              </span>

              <div
                role="radiogroup"
                aria-label="Agent architecture subsystems"
                className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1"
              >
                {ARCHITECTURE_NODES.map((node, index) => {
                  const isActive = node.id === selectedNode.id;
                  return (
                    <button
                      key={node.id}
                      ref={(el) => {
                        radioRefs.current[index] = el;
                      }}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      onClick={() => setSelectedId(node.id)}
                      onKeyDown={(event) => {
                        if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
                          event.preventDefault();
                          const nextIndex =
                            (index + 1) % ARCHITECTURE_NODES.length;
                          setSelectedId(ARCHITECTURE_NODES[nextIndex].id);
                          radioRefs.current[nextIndex]?.focus();
                        } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
                          event.preventDefault();
                          const prevIndex =
                            (index - 1 + ARCHITECTURE_NODES.length) %
                            ARCHITECTURE_NODES.length;
                          setSelectedId(ARCHITECTURE_NODES[prevIndex].id);
                          radioRefs.current[prevIndex]?.focus();
                        }
                      }}
                      className={`flex cursor-pointer items-center justify-between rounded-[var(--radius-control)] border px-4 py-3 text-left transition-[background-color,border-color,color] duration-150 ${
                        isActive
                          ? 'border-[var(--color-accent)] bg-[var(--color-paper-3)] text-[var(--color-ink)]'
                          : 'border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-muted)] hover:border-[var(--color-rule-2)] hover:text-[var(--color-ink)]'
                      }`}
                    >
                      <span className="text-[14px] font-medium">
                        {node.label}
                      </span>
                      <span
                        className={`measured text-[12px] ${
                          isActive
                            ? 'text-[var(--color-accent)]'
                            : 'text-[var(--color-muted)]'
                        }`}
                      >
                        0{index + 1}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 border-t border-[var(--color-rule)] pt-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[20px] text-[var(--color-ink)]">
                  {selectedNode.label}
                </h3>
                <span
                  className={
                    selectedNode.role === 'operator'
                      ? 'chip-accent'
                      : 'chip-cool'
                  }
                >
                  {selectedNode.role === 'operator' ? 'Operator gate' : 'Runtime'}
                </span>
              </div>

              <p className="mt-3 text-[15px] text-[var(--color-ink-2)]">
                {selectedNode.summary}
              </p>

              <dl className="mt-4 space-y-3">
                <div>
                  <dt className="text-[12px] font-medium text-[var(--color-muted)]">
                    Interface contract
                  </dt>
                  <dd className="measured mt-1 rounded-[var(--radius-control)] border border-[var(--color-rule)] bg-[var(--color-paper-3)] px-3 py-2 text-[13px] text-[var(--color-cool)]">
                    {selectedNode.contract}
                  </dd>
                </div>
                <div>
                  <dt className="text-[12px] font-medium text-[var(--color-muted)]">
                    Primary guardrail
                  </dt>
                  <dd className="mt-1 text-[14px] text-[var(--color-ink-2)]">
                    {selectedNode.guardrail}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
