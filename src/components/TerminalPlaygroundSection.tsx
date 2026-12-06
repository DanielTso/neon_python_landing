import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  Check,
  Code2,
  Copy,
  CornerDownLeft,
  Download,
  KeyRound,
  Pause,
  Play,
  RotateCcw,
  StepForward,
} from 'lucide-react';
import { isGeminiModelId, PLAYGROUND_SCENARIOS } from '../data/playground';
import { usePlaygroundRunner } from '../hooks/usePlaygroundRunner';
import { useRovingFocus } from '../hooks/useRovingFocus';
import { useTransientFlag } from '../hooks/useTransientFlag';
import {
  generatePythonScript,
  getPythonScriptFilename,
} from '../utils/generatePythonScript';
import { PlaygroundByokBar } from './playground/PlaygroundByokBar';
import { PlaygroundScriptDrawer } from './playground/PlaygroundScriptDrawer';
import {
  PlaygroundTraceInspector,
  tagTone,
} from './playground/PlaygroundTraceInspector';

export function TerminalPlaygroundSection() {
  const runner = usePlaygroundRunner();
  const [customPrompt, setCustomPrompt] = useState('');
  const [showScriptDrawer, setShowScriptDrawer] = useState(false);
  const [scriptCopied, triggerCopied] = useTransientFlag(2000);
  const [scriptDownloaded, triggerDownloaded] = useTransientFlag(2000);

  const streamContainerRef = useRef<HTMLDivElement | null>(null);
  const modeRoving = useRovingFocus(2, 'horizontal');
  const scenarioRoving = useRovingFocus(
    PLAYGROUND_SCENARIOS.length,
    'horizontal',
  );

  const { mode, isRunning } = runner.runState;
  const hasErrorStep = runner.executedSteps.some((step) => step.tag === 'ERROR');

  useEffect(() => {
    const el = streamContainerRef.current;
    if (el && isRunning) {
      el.scrollTop = el.scrollHeight;
    }
  }, [runner.executedSteps.length, isRunning]);

  const activeModelForScript =
    mode === 'live'
      ? runner.selectedModel
      : isGeminiModelId(runner.source.scenario.model)
        ? runner.source.scenario.model
        : 'gemini-2.5-flash';

  const activeScenarioKey =
    runner.source.kind === 'custom' ? 'custom' : runner.source.scenario.id;
  const activeScriptFilename = getPythonScriptFilename(activeScenarioKey);

  const generatedPythonScript = useMemo(
    () =>
      generatePythonScript({
        scenarioId: activeScenarioKey,
        model: activeModelForScript,
        customPrompt:
          runner.source.kind === 'custom' ? runner.source.prompt : undefined,
      }),
    [activeScenarioKey, activeModelForScript, runner.source],
  );

  const handleCopyPython = async () => {
    try {
      await navigator.clipboard.writeText(generatedPythonScript);
      triggerCopied();
    } catch {
      // Clipboard unavailable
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
    triggerDownloaded();
  };

  const handleCustomSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!customPrompt.trim()) return;
    runner.submitCustomPrompt(customPrompt);
    setCustomPrompt('');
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
              modeRoving.handleKeyDown(
                event,
                mode === 'simulated' ? 0 : 1,
                (nextIndex) =>
                  runner.setMode(nextIndex === 0 ? 'simulated' : 'live'),
              );
            }}
            className="inline-flex self-start rounded-[var(--radius-control)] border border-[var(--color-rule-2)] bg-[var(--color-paper-2)] p-1 lg:self-auto"
          >
            <button
              ref={modeRoving.setRef(0)}
              type="button"
              role="radio"
              aria-checked={mode === 'simulated'}
              onClick={() => runner.setMode('simulated')}
              className={`cursor-pointer rounded-[var(--radius-chip)] px-3 py-1.5 text-[13px] font-medium transition-[background-color,color] duration-150 ${
                mode === 'simulated'
                  ? 'bg-[var(--color-paper-3)] text-[var(--color-ink)]'
                  : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              Simulated
            </button>
            <button
              ref={modeRoving.setRef(1)}
              type="button"
              role="radio"
              aria-checked={mode === 'live'}
              onClick={() => runner.setMode('live')}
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
          <PlaygroundByokBar
            apiKey={runner.apiKey}
            onApiKeyChange={runner.setApiKey}
            selectedModel={runner.selectedModel}
            onModelChange={runner.setSelectedModel}
          />
        )}

        <div
          role="tablist"
          aria-label="Agent preset scenarios"
          className="mt-6 flex flex-wrap items-center gap-2"
        >
          {PLAYGROUND_SCENARIOS.map((scenario, index) => {
            const isActive =
              runner.source.kind === 'preset' &&
              runner.source.scenario.id === scenario.id;
            return (
              <button
                key={scenario.id}
                ref={scenarioRoving.setRef(index)}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => runner.selectPreset(scenario)}
                onKeyDown={(event) => {
                  scenarioRoving.handleKeyDown(event, index, (nextIndex) => {
                    runner.selectPreset(PLAYGROUND_SCENARIOS[nextIndex]);
                  });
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
          {runner.source.kind === 'custom' && (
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
                  {runner.source.scenario.shortDesc}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={runner.toggleRun}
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
                      {runner.isComplete ? 'Replay' : 'Run Agent'}
                    </>
                  )}
                </button>

                {runner.runState.mode === 'simulated' && (
                  <>
                    <button
                      type="button"
                      onClick={runner.stepOnce}
                      className="btn-secondary px-3 py-1.5 text-[13px]"
                    >
                      <StepForward className="h-4 w-4" strokeWidth={1.5} />
                      Step
                    </button>

                    <button
                      type="button"
                      aria-pressed={runner.runState.speed === 2}
                      onClick={runner.toggleSpeed}
                      className={`cursor-pointer rounded-[var(--radius-control)] border px-3 py-1.5 text-[13px] font-medium transition-colors duration-150 ${
                        runner.runState.speed === 2
                          ? 'border-[var(--color-cool)] bg-[var(--color-cool-soft)] text-[var(--color-cool)]'
                          : 'border-[var(--color-rule-2)] bg-[var(--color-paper-3)] text-[var(--color-ink-2)] hover:text-[var(--color-ink)]'
                      }`}
                    >
                      {runner.runState.speed}x
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={runner.reset}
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
              <PlaygroundScriptDrawer
                filename={activeScriptFilename}
                model={activeModelForScript}
                script={generatedPythonScript}
                copied={scriptCopied}
                onCopy={handleCopyPython}
              />
            )}

            <div
              ref={streamContainerRef}
              aria-live="polite"
              className="min-h-[340px] max-h-[420px] space-y-3 overflow-y-auto px-4 py-4"
            >
              {runner.executedSteps.length === 0 ? (
                <p className="measured text-[13px] text-[var(--color-muted)]">
                  {mode === 'live'
                    ? 'Enter your Gemini API key above, then press Run Agent or send a custom prompt below'
                    : 'Press Run Agent or Step to stream the ReAct loop'}
                </p>
              ) : (
                runner.executedSteps.map((step) => {
                  const isSelected = runner.expandedStepId === step.id;
                  const isError = step.tag === 'ERROR';
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => runner.setExpandedStepId(step.id)}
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
                  Waiting for {runner.selectedModel} response...
                </p>
              )}

              {hasErrorStep && mode === 'live' && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-control)] border border-[var(--color-rule-2)] bg-[var(--color-paper-2)] px-3 py-3">
                  <span className="text-[13px] text-[var(--color-ink-2)]">
                    Want to explore without an API key?
                  </span>
                  <button
                    type="button"
                    onClick={() => runner.setMode('simulated')}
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
                disabled={
                  customPrompt.trim().length === 0 ||
                  (mode === 'live' && isRunning)
                }
                className="btn-secondary shrink-0 px-3 py-2 text-[14px] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <CornerDownLeft className="h-4 w-4" strokeWidth={1.5} />
                Send
              </button>
            </form>
          </div>

          <PlaygroundTraceInspector
            mode={mode}
            model={activeModelForScript}
            executedSteps={runner.executedSteps}
            totalSteps={runner.totalSteps}
            expandedStepId={runner.expandedStepId}
            onToggleStep={runner.setExpandedStepId}
          />
        </div>
      </div>
    </section>
  );
}
