import { Check, Copy } from 'lucide-react';
import type { GeminiModelId } from '../../data/playground';

interface PlaygroundScriptDrawerProps {
  filename: string;
  model: GeminiModelId;
  script: string;
  copied: boolean;
  onCopy: () => void;
}

export function PlaygroundScriptDrawer({
  filename,
  model,
  script,
  copied,
  onCopy,
}: PlaygroundScriptDrawerProps) {
  return (
    <div
      id="generated-python-drawer"
      className="border-b border-[var(--color-rule)] bg-[var(--color-paper)] px-4 py-4"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="measured text-[13px] text-[var(--color-ink)]">
            {filename}
          </span>
          <span className="chip-cool">{model}</span>
        </div>
        <button
          type="button"
          onClick={onCopy}
          aria-label="Copy generated Python script from preview"
          className="btn-secondary px-3 py-1 text-[13px]"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-[var(--color-ok)]" strokeWidth={1.5} />
              Copied!
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" strokeWidth={1.5} />
              Copy
            </>
          )}
        </button>
      </div>

      <pre className="measured max-h-[280px] overflow-auto rounded-[var(--radius-control)] border border-[var(--color-rule)] bg-[var(--color-paper-3)] p-4 text-[12px] leading-[1.6] text-[var(--color-ink-2)]">
        <code>{script}</code>
      </pre>
    </div>
  );
}
