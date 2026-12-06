import { useState } from 'react';
import { Eye, EyeOff, X } from 'lucide-react';
import {
  GEMINI_MODELS,
  isGeminiModelId,
  type GeminiModelId,
} from '../../data/playground';

interface PlaygroundByokBarProps {
  apiKey: string;
  onApiKeyChange: (value: string) => void;
  selectedModel: GeminiModelId;
  onModelChange: (model: GeminiModelId) => void;
}

export function PlaygroundByokBar({
  apiKey,
  onApiKeyChange,
  selectedModel,
  onModelChange,
}: PlaygroundByokBarProps) {
  const [showKey, setShowKey] = useState(false);

  return (
    <div className="mt-6 rounded-[var(--radius-card)] border border-[var(--color-rule-2)] bg-[var(--color-paper-2)] p-4">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center">
        <div className="relative md:col-span-6">
          <label htmlFor="gemini-api-key" className="sr-only">
            Gemini API key
          </label>
          <input
            id="gemini-api-key"
            type={showKey ? 'text' : 'password'}
            value={apiKey}
            onChange={(event) => onApiKeyChange(event.target.value)}
            autoComplete="off"
            spellCheck={false}
            placeholder="AIza..."
            className="measured w-full rounded-[var(--radius-control)] border border-[var(--color-rule-2)] bg-[var(--color-paper-3)] py-2 pl-3 pr-10 text-[14px] text-[var(--color-ink)] placeholder:text-[var(--color-muted)] transition-colors duration-150 hover:border-[var(--color-ink-2)]"
          />
          <button
            type="button"
            onClick={() => setShowKey((prev) => !prev)}
            aria-label={showKey ? 'Hide API key' : 'Show API key'}
            className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded-[var(--radius-chip)] p-1 text-[var(--color-muted)] transition-colors duration-150 hover:text-[var(--color-ink)]"
          >
            {showKey ? (
              <EyeOff className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <Eye className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>
        </div>

        <div className="md:col-span-3">
          <label htmlFor="gemini-model-select" className="sr-only">
            Gemini model
          </label>
          <select
            id="gemini-model-select"
            value={selectedModel}
            onChange={(event) => {
              if (isGeminiModelId(event.target.value)) {
                onModelChange(event.target.value);
              }
            }}
            className="measured w-full cursor-pointer rounded-[var(--radius-control)] border border-[var(--color-rule-2)] bg-[var(--color-paper-3)] px-3 py-2 text-[14px] text-[var(--color-ink)] transition-colors duration-150 hover:border-[var(--color-ink-2)]"
          >
            {GEMINI_MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-end gap-2 md:col-span-3">
          <button
            type="button"
            onClick={() => onApiKeyChange('')}
            disabled={apiKey.length === 0}
            className="btn-secondary w-full px-3 py-2 text-[13px] disabled:cursor-not-allowed disabled:opacity-50 md:w-auto"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
            Clear Key
          </button>
        </div>
      </div>

      <p className="mt-3 text-[13px] text-[var(--color-muted)]">
        Key stays in browser memory only and calls Google&apos;s API
        directly—never sent to any backend.
      </p>
    </div>
  );
}
