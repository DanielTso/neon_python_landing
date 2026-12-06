import { useRef, useState } from 'react';
import { Menu, Monitor, Moon, Sun, X } from 'lucide-react';
import { useTheme, type ThemePreference } from '../hooks/useTheme';

const NAV_LINKS = [
  { href: '#roadmap', label: 'Roadmap' },
  { href: '#architecture', label: 'Architecture' },
  { href: '#playground', label: 'Playground' },
  { href: '#resources', label: 'Resources' },
  { href: '#quickstart', label: 'Quickstart' },
];

const THEME_OPTIONS: Array<{
  value: ThemePreference;
  label: string;
  Icon: typeof Sun;
}> = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'system', label: 'System', Icon: Monitor },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { preference, setTheme } = useTheme();
  const themeButtonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  return (
    <header
      className="sticky top-0 z-40 border-b border-[var(--color-rule)] bg-[var(--color-paper)]"
      role="banner"
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-6 md:px-8">
        <a
          href="#"
          className="flex items-center gap-2 text-[16px] font-medium tracking-[-0.02em] text-[var(--color-ink)]"
        >
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 rounded-[2px] bg-[var(--color-accent)]"
          />
          pyagent
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[15px] font-medium text-[var(--color-muted)] transition-colors duration-150 hover:text-[var(--color-ink)]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <div
            role="radiogroup"
            aria-label="Color theme"
            onKeyDown={(event) => {
              const currentIndex = THEME_OPTIONS.findIndex(
                (opt) => opt.value === preference,
              );
              if (event.key === 'ArrowRight') {
                event.preventDefault();
                const nextIndex = (currentIndex + 1) % THEME_OPTIONS.length;
                setTheme(THEME_OPTIONS[nextIndex].value);
                themeButtonRefs.current[nextIndex]?.focus();
              } else if (event.key === 'ArrowLeft') {
                event.preventDefault();
                const prevIndex =
                  (currentIndex - 1 + THEME_OPTIONS.length) %
                  THEME_OPTIONS.length;
                setTheme(THEME_OPTIONS[prevIndex].value);
                themeButtonRefs.current[prevIndex]?.focus();
              }
            }}
            className="inline-flex rounded-[var(--radius-control)] border border-[var(--color-rule-2)] bg-[var(--color-paper-2)] p-1"
          >
            {THEME_OPTIONS.map(({ value, label, Icon }, index) => {
              const isSelected = preference === value;
              return (
                <button
                  key={value}
                  ref={(el) => {
                    themeButtonRefs.current[index] = el;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  aria-label={`${label} theme`}
                  title={`${label} theme`}
                  onClick={() => setTheme(value)}
                  className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[var(--radius-chip)] transition-[background-color,color] duration-150 ${
                    isSelected
                      ? 'bg-[var(--color-accent)] text-[var(--color-accent-ink)]'
                      : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.5} />
                </button>
              );
            })}
          </div>

          <a href="#quickstart" className="btn-secondary text-[14px]">
            Run quickstart
          </a>
        </div>

        <button
          type="button"
          className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] border border-[var(--color-rule-2)] bg-[var(--color-paper-2)] text-[var(--color-ink)] md:hidden"
          aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isOpen}
          onClick={() => setIsOpen((prev) => !prev)}
        >
          {isOpen ? (
            <X className="h-4 w-4" strokeWidth={1.5} />
          ) : (
            <Menu className="h-4 w-4" strokeWidth={1.5} />
          )}
        </button>
      </div>

      {isOpen && (
        <nav
          aria-label="Mobile primary"
          className="border-t border-[var(--color-rule)] bg-[var(--color-paper-2)] px-6 py-4 md:hidden"
        >
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="py-2 text-[15px] font-medium text-[var(--color-ink-2)] transition-colors duration-150 hover:text-[var(--color-accent)]"
              >
                {link.label}
              </a>
            ))}

            <div className="border-t border-[var(--color-rule)] pt-3">
              <span className="block text-[13px] font-medium text-[var(--color-muted)]">
                Theme
              </span>
              <div
                role="radiogroup"
                aria-label="Color theme"
                className="mt-2 grid grid-cols-3 gap-2"
              >
                {THEME_OPTIONS.map(({ value, label, Icon }) => {
                  const isSelected = preference === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => setTheme(value)}
                      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-control)] border py-2 text-[13px] font-medium transition-[background-color,border-color,color] duration-150 ${
                        isSelected
                          ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-accent-ink)]'
                          : 'border-[var(--color-rule)] bg-[var(--color-paper-3)] text-[var(--color-ink-2)]'
                      }`}
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.5} />
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <a
              href="#quickstart"
              onClick={() => setIsOpen(false)}
              className="btn-primary mt-2 w-full"
            >
              Run quickstart
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
