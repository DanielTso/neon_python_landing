import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Code2,
  Copy,
  CornerDownLeft,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Pause,
  Play,
  RotateCcw,
  StepForward,
  X,
} from 'lucide-react';
import {
  buildCustomScenario,
  GEMINI_MODELS,
  PLAYGROUND_SCENARIOS,
  type GeminiModelId,
  type PlaygroundScenario,
  type PlaygroundStep,
  type TraceTag,
} from '../data/playground';
import {
  generatePythonScript,
  getPythonScriptFilename,
} from '../utils/generatePythonScript';

type PlaygroundMode = 'simulated' | 'live';

function tagTone(tag: TraceTag, status?: 'ok' | 'warn' | 'error'): string {
  if (tag === 'ERROR' || status === 'error' || status === 'warn') {
    return 'text-[var(--color-bad)]';
  }
  if (tag === 'USER') return 'text-[var(--color-accent)]';
  if (tag === 'FINAL') return 'text-[var(--color-ok)]';
  return 'text-[var(--color-cool)]';
}

export function TerminalPlaygroundSection() {
  const [mode, setMode] = useState<PlaygroundMode>('simulated');
  const [apiKey, setApiKey] = useState<string>('');
  const [showKey, setShowKey] = useState<boolean>(false);
  const [selectedModel, setSelectedModel] =
    useState<GeminiModelId>('gemini-2.5-flash');

  const [activeScenario, setActiveScenario] = useState<PlaygroundScenario>(
    PLAYGROUND_SCENARIOS[0],
  );
  const [visibleCount, setVisibleCount] = useState<number>(2);
  const [liveSteps, setLiveSteps] = useState<PlaygroundStep[]>([]);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [speed, setSpeed] = useState<1 | 2>(1);
  const [expandedStepId, setExpandedStepId] = useState<string | null>(
    PLAYGROUND_SCENARIOS[0].steps[1].id,
  );
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [activeCustomPrompt, setActiveCustomPrompt] = useState<string | null>(
    null,
  );
  const [scriptCopied, setScriptCopied] = useState<boolean>(false);
  const [scriptDownloaded, setScriptDownloaded] = useState<boolean>(false);
  const [showScriptDrawer, setShowScriptDrawer] = useState<boolean>(false);

  const streamContainerRef = useRef<HTMLDivElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const downloadTimerRef = useRef<number | null>(null);
  const modeButtonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const scenarioTabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const totalSteps =
    mode === 'simulated' ? activeScenario.steps.length : liveSteps.length;
  const isComplete =
    mode === 'simulated' ? visibleCount >= activeScenario.steps.length : !isRunning && liveSteps.length > 0;

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      if (downloadTimerRef.current !== null) {
        window.clearTimeout(downloadTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (mode !== 'simulated' || !isRunning) return;
    if (visibleCount >= activeScenario.steps.length) {
      setIsRunning(false);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const baseDelay = prefersReduced ? 60 : speed === 2 ? 320 : 680;
    const timer = window.setTimeout(() => {
      setVisibleCount((prev) => {
        const next = Math.min(prev + 1, activeScenario.steps.length);
        const nextStep = activeScenario.steps[next - 1];
        if (nextStep) setExpandedStepId(nextStep.id);
        return next;
      });
    }, baseDelay);

    return () => window.clearTimeout(timer);
  }, [mode, isRunning, visibleCount, speed, activeScenario]);

  const executedSteps = useMemo(
    () =>
      mode === 'simulated'
        ? activeScenario.steps.slice(0, visibleCount)
        : liveSteps,
    [mode, activeScenario, visibleCount, liveSteps],
  );

  useEffect(() => {
    const el = streamContainerRef.current;
    if (el && isRunning) {
      el.scrollTop = el.scrollHeight;
    }
  }, [executedSteps.length, isRunning]);

  const metrics = useMemo(() => {
    return executedSteps.reduce(
      (acc, step) => ({
        latencyMs: acc.latencyMs + step.latencyMs,
        tokens: acc.tokens + step.tokens,
        promptTokens: acc.promptTokens + (step.tokenDetail?.prompt ?? 0),
        candidateTokens:
          acc.candidateTokens + (step.tokenDetail?.candidates ?? 0),
      }),
      { latencyMs: 0, tokens: 0, promptTokens: 0, candidateTokens: 0 },
    );
  }, [executedSteps]);

  const hasErrorStep = executedSteps.some((step) => step.tag === 'ERROR');

  const activeModelForScript =
    mode === 'live' ? selectedModel : activeScenario.model;

  const activeScenarioKey = activeCustomPrompt ? 'custom' : activeScenario.id;
  const activeScriptFilename = getPythonScriptFilename(activeScenarioKey);

  const generatedPythonScript = useMemo(
    () =>
      generatePythonScript({
        scenarioId: activeScenarioKey,
        model: activeModelForScript,
        customPrompt: activeCustomPrompt ?? undefined,
      }),
    [activeScenarioKey, activeModelForScript, activeCustomPrompt],
  );

  const handleCopyPython = async () => {
    try {
      await navigator.clipboard.writeText(generatedPythonScript);
      setScriptCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setScriptCopied(false);
        copyTimerRef.current = null;
      }, 2000);
    } catch {
      setScriptCopied(false);
    }
  };

  const handleDownloadPython = () => {
    const blob = new Blob([generatedPythonScript], {
      type: 'text/x-python;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = activeScriptFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setScriptDownloaded(true);
    if (downloadTimerRef.current !== null) {
      window.clearTimeout(downloadTimerRef.current);
    }
    downloadTimerRef.current = window.setTimeout(() => {
      setScriptDownloaded(false);
      downloadTimerRef.current = null;
    }, 2000);
  };

  const stopLiveRun = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsRunning(false);
  };

  const startLiveExecution = async (promptText: string) => {
    stopLiveRun();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    setLiveSteps([]);
    setExpandedStepId(null);
    setIsRunning(true);

    try {
      const { runLiveGeminiAgent } = await import('../lib/geminiAgent');
      await runLiveGeminiAgent({
        apiKey,
        model: selectedModel,
        userPrompt: promptText,
        signal: controller.signal,
        onStep: (step) => {
          setLiveSteps((prev) => [...prev, step]);
          setExpandedStepId(step.id);
        },
      });
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        setIsRunning(false);
      }
    }
  };

  const handleModeChange = (nextMode: PlaygroundMode) => {
    if (nextMode === mode) return;
    stopLiveRun();
    setMode(nextMode);
    if (nextMode === 'simulated') {
      setVisibleCount(2);
      setExpandedStepId(
        activeScenario.steps[1]?.id ?? activeScenario.steps[0]?.id ?? null,
      );
    } else {
      setLiveSteps([]);
      setExpandedStepId(null);
    }
  };

  const handleSelectScenario = (scenario: PlaygroundScenario) => {
    stopLiveRun();
    setActiveCustomPrompt(null);
    setActiveScenario(scenario);
    if (mode === 'simulated') {
      setVisibleCount(2);
      setExpandedStepId(scenario.steps[1]?.id ?? scenario.steps[0]?.id ?? null);
    } else {
      setLiveSteps([]);
      setExpandedStepId(null);
    }
  };

  const handleRunOrPause = () => {
    if (mode === 'live') {
      if (isRunning) {
        stopLiveRun();
        return;
      }
      const promptToRun = activeScenario.steps[0]?.content ?? '';
      if (promptToRun) {
        void startLiveExecution(promptToRun);
      }
      return;
    }

    if (isRunning) {
      setIsRunning(false);
      return;
    }
    if (isComplete) {
      setVisibleCount(1);
      setExpandedStepId(activeScenario.steps[0]?.id ?? null);
    }
    setIsRunning(true);
  };

  const handleStep = () => {
    if (mode !== 'simulated') return;
    setIsRunning(false);
    setVisibleCount((prev) => {
      const next = prev >= activeScenario.steps.length ? 1 : prev + 1;
      const step = activeScenario.steps[next - 1];
      if (step) setExpandedStepId(step.id);
      return next;
    });
  };

  const handleReset = () => {
    stopLiveRun();
    if (mode === 'simulated') {
      setVisibleCount(0);
    } else {
      setLiveSteps([]);
    }
    setExpandedStepId(null);
  };

  const handleCustomSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = customPrompt.trim();
    if (!trimmed) return;
    setCustomPrompt('');
    setActiveCustomPrompt(trimmed);

    if (mode === 'live') {
      void startLiveExecution(trimmed);
      return;
    }

    const generated = buildCustomScenario(trimmed);
    setActiveScenario(generated);
    setVisibleCount(1);
    setExpandedStepId(generated.steps[0].id);
    setIsRunning(true);
  };

  return (
    <section
      id="playground"
      aria-labelledby="playground-heading"
      className="border-b border-[var(--color-rule)] bg-[var(--color-paper)] py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1200px] px-6 md:px-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-[60ch]">
            <h2
              id="playground-heading"
              className="text-[32px] leading-[1.08] tracking-[-0.03em] text-[var(--color-ink)] sm:text-[36px]"
            >
              Python AI-agent terminal playground
            </h2>
            <p className="mt-3 text-[16px] text-[var(--color-muted)]">
              Step through simulated ReAct loops, inspect structured tool
              payloads, or switch to live Gemini API calls with your own key
            </p>
          </div>

          <div
            role="radiogroup"
            aria-label="Playground execution mode"
            onKeyDown={(event) => {
              if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                event.preventDefault();
                const nextMode = mode === 'simulated' ? 'live' : 'simulated';
                handleModeChange(nextMode);
                modeButtonRefs.current[nextMode === 'simulated' ? 0 : 1]?.focus();
              }
            }}
            className="inline-flex self-start rounded-[var(--radius-control)] border border-[var(--color-rule-2)] bg-[var(--color-paper-2)] p-1 lg:self-auto"
          >
            <button
              ref={(el) => {
                modeButtonRefs.current[0] = el;
              }}
              type="button"
              role="radio"
              aria-checked={mode === 'simulated'}
              onClick={() => handleModeChange('simulated')}
              className={`cursor-pointer rounded-[var(--radius-chip)] px-3 py-1.5 text-[13px] font-medium transition-[background-color,color] duration-150 ${
                mode === 'simulated'
                  ? 'bg-[var(--color-paper-3)] text-[var(--color-ink)]'
                  : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              Simulated
            </button>
            <button
              ref={(el) => {
                modeButtonRefs.current[1] = el;
              }}
              type="button"
              role="radio"
              aria-checked={mode === 'live'}
              onClick={() => handleModeChange('live')}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-[var(--radius-chip)] px-3 py-1.5 text-[13px] font-medium transition-[background-color,color] duration-150 ${
                mode === 'live'
                  ? 'bg-[var(--color-accent)] text-[var(--color-accent-ink)]'
                  : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              <KeyRound className="h-4 w-4" strokeWidth={1.5} />
              Live Gemini (BYOK)
            </button>
          </div>
        </div>

        {mode === 'live' && (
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
                  onChange={(event) => setApiKey(event.target.value)}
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
                  onChange={(event) =>
                    setSelectedModel(event.target.value as GeminiModelId)
                  }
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
                  onClick={() => setApiKey('')}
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
        )}

        <div
          role="tablist"
          aria-label="Agent preset scenarios"
          className="mt-6 flex flex-wrap items-center gap-2"
        >
          {PLAYGROUND_SCENARIOS.map((scenario, index) => {
            const isActive = activeScenario.id === scenario.id;
            return (
              <button
                key={scenario.id}
                ref={(el) => {
                  scenarioTabRefs.current[index] = el;
                }}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectScenario(scenario)}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowRight') {
                    event.preventDefault();
                    const nextIndex = (index + 1) % PLAYGROUND_SCENARIOS.length;
                    handleSelectScenario(PLAYGROUND_SCENARIOS[nextIndex]);
                    scenarioTabRefs.current[nextIndex]?.focus();
                  } else if (event.key === 'ArrowLeft') {
                    event.preventDefault();
                    const prevIndex =
                      (index - 1 + PLAYGROUND_SCENARIOS.length) %
                      PLAYGROUND_SCENARIOS.length;
                    handleSelectScenario(PLAYGROUND_SCENARIOS[prevIndex]);
                    scenarioTabRefs.current[prevIndex]?.focus();
                  }
                }}
                className={`cursor-pointer rounded-[var(--radius-control)] border px-3 py-2 text-[14px] font-medium transition-[background-color,border-color,color] duration-150 ${
                  isActive
                    ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-accent-ink)]'
                    : 'border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-ink-2)] hover:border-[var(--color-rule-2)] hover:text-[var(--color-ink)]'
                }`}
              >
                {scenario.label}
              </button>
            );
          })}
          {mode === 'simulated' &&
            !PLAYGROUND_SCENARIOS.some((s) => s.id === activeScenario.id) && (
              <span className="chip-accent">Custom prompt</span>
            )}
          {mode === 'live' && <span className="chip-cool">Live tool loop</span>}
        </div>

        <div className="hairline-grid mt-6 grid-cols-1 lg:grid-cols-12">
          <div className="hairline-well flex flex-col justify-between lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-rule)] bg-[var(--color-paper-2)] px-4 py-3">
              <div className="min-w-0 flex-1">
                <span className="measured text-[13px] text-[var(--color-ink)]">
                  {mode === 'live' ? 'pyagent-live' : 'pyagent-repl'}
                </span>
                <span className="mt-0.5 block text-[13px] text-[var(--color-muted)] sm:mt-0 sm:ml-3 sm:inline">
                  {activeScenario.shortDesc}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleRunOrPause}
                  className="btn-primary px-3 py-1.5 text-[13px]"
                >
                  {isRunning ? (
                    <>
                      <Pause className="h-4 w-4" strokeWidth={1.5} />
                      {mode === 'live' ? 'Stop' : 'Pause'}
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" strokeWidth={1.5} />
                      {isComplete ? 'Replay' : 'Run Agent'}
                    </>
                  )}
                </button>

                {mode === 'simulated' && (
                  <>
                    <button
                      type="button"
                      onClick={handleStep}
                      className="btn-secondary px-3 py-1.5 text-[13px]"
                    >
                      <StepForward className="h-4 w-4" strokeWidth={1.5} />
                      Step
                    </button>

                    <button
                      type="button"
                      aria-pressed={speed === 2}
                      onClick={() => setSpeed((prev) => (prev === 1 ? 2 : 1))}
                      className={`cursor-pointer rounded-[var(--radius-control)] border px-3 py-1.5 text-[13px] font-medium transition-colors duration-150 ${
                        speed === 2
                          ? 'border-[var(--color-cool)] bg-[var(--color-cool-soft)] text-[var(--color-cool)]'
                          : 'border-[var(--color-rule-2)] bg-[var(--color-paper-3)] text-[var(--color-ink-2)] hover:text-[var(--color-ink)]'
                      }`}
                    >
                      {speed}x
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={handleReset}
                  className="btn-secondary px-3 py-1.5 text-[13px]"
                >
                  <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
                  Reset
                </button>

                <button
                  type="button"
                  onClick={handleCopyPython}
                  aria-label="Copy runnable google-genai Python script"
                  className="btn-secondary px-3 py-1.5 text-[13px]"
                >
                  {scriptCopied ? (
                    <>
                      <Check
                        className="h-4 w-4 text-[var(--color-ok)]"
                        strokeWidth={1.5}
                      />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" strokeWidth={1.5} />
                      Copy as Python
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleDownloadPython}
                  aria-label="Download active scenario as a Python script"
                  className="btn-secondary px-3 py-1.5 text-[13px]"
                >
                  {scriptDownloaded ? (
                    <>
                      <Check
                        className="h-4 w-4 text-[var(--color-ok)]"
                        strokeWidth={1.5}
                      />
                      Downloaded!
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4" strokeWidth={1.5} />
                      Download .py
                    </>
                  )}
                </button>

                <button
                  type="button"
                  aria-expanded={showScriptDrawer}
                  aria-controls="generated-python-drawer"
                  onClick={() => setShowScriptDrawer((prev) => !prev)}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-[var(--radius-control)] border px-3 py-1.5 text-[13px] font-medium transition-[background-color,border-color,color] duration-150 ${
                    showScriptDrawer
                      ? 'border-[var(--color-cool)] bg-[var(--color-cool-soft)] text-[var(--color-cool)]'
                      : 'border-[var(--color-rule-2)] bg-[var(--color-paper-3)] text-[var(--color-ink-2)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  <Code2 className="h-4 w-4" strokeWidth={1.5} />
                  View Script
                </button>
              </div>
            </div>

            {showScriptDrawer && (
              <div
                id="generated-python-drawer"
                className="border-b border-[var(--color-rule)] bg-[var(--color-paper)] px-4 py-4"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="measured text-[13px] text-[var(--color-ink)]">
                      {activeScriptFilename}
                    </span>
                    <span className="chip-cool">{activeModelForScript}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyPython}
                    aria-label="Copy generated Python script from preview"
                    className="btn-secondary px-3 py-1 text-[13px]"
                  >
                    {scriptCopied ? (
                      <>
                        <Check
                          className="h-4 w-4 text-[var(--color-ok)]"
                          strokeWidth={1.5}
                        />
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
                  <code>{generatedPythonScript}</code>
                </pre>
              </div>
            )}

            <div
              ref={streamContainerRef}
              aria-live="polite"
              className="min-h-[340px] max-h-[420px] space-y-3 overflow-y-auto px-4 py-4"
            >
              {executedSteps.length === 0 ? (
                <p className="measured text-[13px] text-[var(--color-muted)]">
                  {mode === 'live'
                    ? 'Enter your Gemini API key above, then press Run Agent or send a custom prompt below'
                    : 'Press Run Agent or Step to stream the ReAct loop'}
                </p>
              ) : (
                executedSteps.map((step) => {
                  const isSelected = expandedStepId === step.id;
                  const isError = step.tag === 'ERROR';
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => setExpandedStepId(step.id)}
                      aria-pressed={isSelected}
                      className={`block w-full cursor-pointer rounded-[var(--radius-control)] border px-3 py-3 text-left transition-colors duration-150 ${
                        isError
                          ? 'border-[var(--color-bad)] bg-[var(--color-bad-soft)]'
                          : isSelected
                            ? 'border-[var(--color-rule-2)] bg-[var(--color-paper-2)]'
                            : 'border-[var(--color-rule)] bg-[var(--color-paper)] hover:border-[var(--color-rule-2)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`measured text-[12px] font-medium ${tagTone(
                            step.tag,
                            step.status,
                          )}`}
                        >
                          [{step.tag}]
                        </span>
                        <span className="measured text-[12px] text-[var(--color-muted)]">
                          {step.latencyMs} ms / {step.tokens} tok
                        </span>
                      </div>
                      <pre className="measured mt-2 whitespace-pre-wrap break-words text-[13px] leading-[1.6] text-[var(--color-ink-2)]">
                        <code>{step.content}</code>
                      </pre>
                    </button>
                  );
                })
              )}

              {isRunning && mode === 'live' && (
                <p className="measured text-[13px] text-[var(--color-cool)]">
                  Waiting for {selectedModel} response...
                </p>
              )}

              {hasErrorStep && mode === 'live' && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-control)] border border-[var(--color-rule-2)] bg-[var(--color-paper-2)] px-3 py-3">
                  <span className="text-[13px] text-[var(--color-ink-2)]">
                    Want to explore without an API key?
                  </span>
                  <button
                    type="button"
                    onClick={() => handleModeChange('simulated')}
                    className="btn-secondary px-3 py-1.5 text-[13px]"
                  >
                    Switch back to Simulated Mode
                  </button>
                </div>
              )}
            </div>

            <form
              onSubmit={handleCustomSubmit}
              className="flex items-center gap-2 border-t border-[var(--color-rule)] bg-[var(--color-paper-2)] p-3"
            >
              <label htmlFor="playground-prompt" className="sr-only">
                Ask the Python agent a custom question
              </label>
              <input
                id="playground-prompt"
                type="text"
                value={customPrompt}
                onChange={(event) => setCustomPrompt(event.target.value)}
                placeholder={
                  mode === 'live'
                    ? 'Send a live prompt to Gemini with local mock tools'
                    : 'Ask a Python agent question (e.g. build a FastAPI MCP server)'
                }
                className="min-w-0 flex-1 rounded-[var(--radius-control)] border border-[var(--color-rule-2)] bg-[var(--color-paper-3)] px-3 py-2 text-[14px] text-[var(--color-ink)] placeholder:text-[var(--color-muted)] transition-colors duration-150 hover:border-[var(--color-ink-2)]"
              />
              <button
                type="submit"
                disabled={customPrompt.trim().length === 0 || (mode === 'live' && isRunning)}
                className="btn-secondary shrink-0 px-3 py-2 text-[14px] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <CornerDownLeft className="h-4 w-4" strokeWidth={1.5} />
                Send
              </button>
            </form>
          </div>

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
                  {mode === 'live' ? selectedModel : activeScenario.model}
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
                            onClick={() =>
                              setExpandedStepId(isExpanded ? null : step.id)
                            }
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
        </div>
      </div>
    </section>
  );
}
