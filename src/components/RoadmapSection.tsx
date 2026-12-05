import { Check } from 'lucide-react';
import { ROADMAP_STAGES } from '../data/roadmap';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/Tabs';

export function RoadmapSection() {
  return (
    <section
      id="roadmap"
      aria-labelledby="roadmap-heading"
      className="border-b border-[var(--color-rule)] bg-[var(--color-paper)] py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1200px] px-6 md:px-8">
        <div className="max-w-[58ch]">
          <h2
            id="roadmap-heading"
            className="text-[32px] leading-[1.08] tracking-[-0.03em] text-[var(--color-ink)] sm:text-[36px]"
          >
            Five-stage engineering roadmap
          </h2>
          <p className="mt-3 text-[16px] text-[var(--color-muted)]">
            Select a stage to inspect the core packages, concrete deliverable,
            and production Python pattern
          </p>
        </div>

        <Tabs
          defaultValue={ROADMAP_STAGES[0].id}
          orientation="vertical"
          className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12"
        >
          <TabsList
            aria-label="Learning roadmap stages"
            className="flex-col gap-2 lg:col-span-4"
          >
            {ROADMAP_STAGES.map((stage) => (
              <TabsTrigger
                key={stage.id}
                value={stage.id}
                className="group flex w-full items-start gap-3 rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] px-4 py-4 text-[var(--color-muted)] hover:border-[var(--color-rule-2)] hover:text-[var(--color-ink)] data-[state=active]:border-[var(--color-accent)] data-[state=active]:bg-[var(--color-paper-3)] data-[state=active]:text-[var(--color-ink)]"
              >
                <span className="measured mt-0.5 text-[13px] text-[var(--color-muted)] group-data-[state=active]:text-[var(--color-accent)]">
                  {stage.number}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-medium leading-snug">
                    {stage.shortTitle}
                  </span>
                  <span className="measured mt-1 block truncate text-[12px] text-[var(--color-muted)]">
                    {stage.packages.join(', ')}
                  </span>
                </span>
              </TabsTrigger>
            ))}
          </TabsList>

          <div className="min-w-0 lg:col-span-8">
            {ROADMAP_STAGES.map((stage) => (
              <TabsContent key={stage.id} value={stage.id} className="m-0">
                <div className="hairline-grid">
                  <div className="hairline-cell p-6">
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <h3 className="text-[24px] leading-[1.12] text-[var(--color-ink)]">
                        {stage.title}
                      </h3>
                      <span className="chip-accent">Stage {stage.number}</span>
                    </div>

                    <p className="mt-3 text-[16px] text-[var(--color-ink-2)]">
                      {stage.summary}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {stage.packages.map((pkg) => (
                        <span
                          key={pkg}
                          className="measured rounded-[var(--radius-chip)] border border-[var(--color-rule)] bg-[var(--color-paper-3)] px-2.5 py-1 text-[13px] text-[var(--color-cool)]"
                        >
                          {pkg}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="hairline-cell p-6">
                    <h4 className="text-[14px] font-medium text-[var(--color-muted)]">
                      What you build and verify
                    </h4>
                    <ul className="mt-3 space-y-3">
                      {stage.outcomes.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-3 text-[15px] text-[var(--color-ink-2)]"
                        >
                          <Check
                            className="mt-1 h-4 w-4 shrink-0 text-[var(--color-accent)]"
                            strokeWidth={1.5}
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-5 border-t border-[var(--color-rule)] pt-4">
                      <span className="text-[13px] font-medium text-[var(--color-muted)]">
                        Milestone deliverable
                      </span>
                      <p className="mt-1 text-[15px] text-[var(--color-ink)]">
                        {stage.deliverable}
                      </p>
                    </div>
                  </div>

                  <div className="hairline-well p-5">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="measured text-[13px] text-[var(--color-cool)]">
                        {stage.codeFilename}
                      </span>
                      <span className="text-[13px] font-medium text-[var(--color-muted)]">
                        Reference pattern
                      </span>
                    </div>
                    <pre className="measured overflow-x-auto text-[13px] leading-[1.6] text-[var(--color-ink-2)]">
                      <code>{stage.code}</code>
                    </pre>
                  </div>
                </div>
              </TabsContent>
            ))}
          </div>
        </Tabs>
      </div>
    </section>
  );
}
