import { useMemo, useState } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
import {
  RESOURCE_CATEGORIES,
  RESOURCES,
  type ResourceCategory,
} from '../data/resources';

export function ResourceHub() {
  const [activeCategory, setActiveCategory] = useState<ResourceCategory>('All');
  const [query, setQuery] = useState('');

  const filteredResources = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return RESOURCES.filter((item) => {
      const matchesCategory =
        activeCategory === 'All' || item.category === activeCategory;
      const matchesQuery =
        normalized.length === 0 ||
        item.name.toLowerCase().includes(normalized) ||
        item.summary.toLowerCase().includes(normalized) ||
        item.stage.toLowerCase().includes(normalized);
      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, query]);

  return (
    <section
      id="resources"
      aria-labelledby="resources-heading"
      className="border-b border-[var(--color-rule)] bg-[var(--color-paper)] py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1200px] px-6 md:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-[56ch]">
            <h2
              id="resources-heading"
              className="text-[32px] leading-[1.08] tracking-[-0.03em] text-[var(--color-ink)] sm:text-[36px]"
            >
              Curated resource hub
            </h2>
            <p className="mt-3 text-[16px] text-[var(--color-muted)]">
              Primary documentation, maintained SDKs, and open-source harnesses
              mapped to each roadmap stage
            </p>
          </div>

          <div className="relative w-full lg:w-72">
            <label htmlFor="resource-search" className="sr-only">
              Filter resources
            </label>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]"
              strokeWidth={1.5}
            />
            <input
              id="resource-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search resources"
              className="w-full rounded-[var(--radius-control)] border border-[var(--color-rule-2)] bg-[var(--color-paper-3)] py-2 pl-9 pr-3 text-[14px] text-[var(--color-ink)] placeholder:text-[var(--color-muted)] transition-colors duration-150 hover:border-[var(--color-ink-2)]"
            />
          </div>
        </div>

        <div
          role="group"
          aria-label="Filter resources by category"
          className="mt-8 flex flex-wrap items-center gap-2"
        >
          {RESOURCE_CATEGORIES.map((category) => {
            const isSelected = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setActiveCategory(category)}
                className={`cursor-pointer rounded-[var(--radius-control)] border px-3 py-2 text-[14px] font-medium transition-[background-color,border-color,color] duration-150 ${
                  isSelected
                    ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-accent-ink)]'
                    : 'border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-ink-2)] hover:border-[var(--color-rule-2)] hover:text-[var(--color-ink)]'
                }`}
              >
                {category}
              </button>
            );
          })}
          <span className="measured ml-auto text-[13px] text-[var(--color-muted)]">
            {filteredResources.length} of {RESOURCES.length} shown
          </span>
        </div>

        {filteredResources.length > 0 ? (
          <div className="hairline-grid mt-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {filteredResources.map((item) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hairline-cell group flex flex-col justify-between p-5 transition-colors duration-150 hover:bg-[var(--color-paper-3)]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-[17px] leading-snug text-[var(--color-ink)] transition-colors duration-150 group-hover:text-[var(--color-accent)]">
                      {item.name}
                    </h3>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-muted)] transition-[color,transform] duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--color-accent)]"
                      strokeWidth={1.5}
                    />
                  </div>

                  <p className="mt-2 text-[14px] leading-[1.55] text-[var(--color-muted)]">
                    {item.summary}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-[var(--color-rule)] pt-3">
                  <span className="chip-neutral">{item.category}</span>
                  <span className="measured truncate text-[12px] text-[var(--color-cool)]">
                    {item.stage}
                  </span>
                </div>
              </a>
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-8 text-center">
            <p className="text-[15px] text-[var(--color-ink-2)]">
              No resources match that filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('All');
                setQuery('');
              }}
              className="btn-secondary mt-4 text-[14px]"
            >
              Reset filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
