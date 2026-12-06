import { useEffect, useMemo, useRef, useState } from 'react';
import {
  buildCustomScenario,
  PLAYGROUND_SCENARIOS,
  type GeminiModelId,
  type PlaygroundScenario,
  type PlaygroundStep,
} from '../data/playground';

export type PlaygroundMode = 'simulated' | 'live';

export type ActiveSource =
  | { kind: 'preset'; scenario: PlaygroundScenario }
  | { kind: 'custom'; prompt: string; scenario: PlaygroundScenario };

type RunState =
  | { mode: 'simulated'; visibleCount: number; speed: 1 | 2; isRunning: boolean }
  | { mode: 'live'; steps: PlaygroundStep[]; isRunning: boolean };

export function usePlaygroundRunner() {
  const [source, setSource] = useState<ActiveSource>({
    kind: 'preset',
    scenario: PLAYGROUND_SCENARIOS[0],
  });
  const [runState, setRunState] = useState<RunState>({
    mode: 'simulated',
    visibleCount: 2,
    speed: 1,
    isRunning: false,
  });
  const [expandedStepId, setExpandedStepId] = useState<string | null>(
    PLAYGROUND_SCENARIOS[0].steps[1].id,
  );
  const [apiKey, setApiKey] = useState('');
  const [selectedModel, setSelectedModel] =
    useState<GeminiModelId>('gemini-2.5-flash');

  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (runState.mode !== 'simulated' || !runState.isRunning) return;
    if (runState.visibleCount >= source.scenario.steps.length) {
      setRunState((prev) =>
        prev.mode === 'simulated' ? { ...prev, isRunning: false } : prev,
      );
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const delay = prefersReduced ? 60 : runState.speed === 2 ? 320 : 680;

    const timer = window.setTimeout(() => {
      setRunState((prev) => {
        if (prev.mode !== 'simulated') return prev;
        const next = Math.min(prev.visibleCount + 1, source.scenario.steps.length);
        const nextStep = source.scenario.steps[next - 1];
        if (nextStep) setExpandedStepId(nextStep.id);
        return { ...prev, visibleCount: next };
      });
    }, delay);

    return () => window.clearTimeout(timer);
  }, [runState, source.scenario]);

  const executedSteps = useMemo(
    () =>
      runState.mode === 'simulated'
        ? source.scenario.steps.slice(0, runState.visibleCount)
        : runState.steps,
    [runState, source.scenario],
  );

  const totalSteps =
    runState.mode === 'simulated'
      ? source.scenario.steps.length
      : runState.steps.length;

  const isComplete =
    runState.mode === 'simulated'
      ? runState.visibleCount >= source.scenario.steps.length
      : !runState.isRunning && runState.steps.length > 0;

  const abortLive = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
  };

  const startLive = async (promptText: string) => {
    abortLive();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    setExpandedStepId(null);
    setRunState({ mode: 'live', steps: [], isRunning: true });

    try {
      const { runLiveGeminiAgent } = await import('../lib/geminiAgent');
      await runLiveGeminiAgent({
        apiKey,
        model: selectedModel,
        userPrompt: promptText,
        signal: controller.signal,
        onStep: (step) => {
          setRunState((prev) =>
            prev.mode === 'live'
              ? { ...prev, steps: [...prev.steps, step] }
              : prev,
          );
          setExpandedStepId(step.id);
        },
      });
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        setRunState((prev) =>
          prev.mode === 'live' ? { ...prev, isRunning: false } : prev,
        );
      }
    }
  };

  const setMode = (nextMode: PlaygroundMode) => {
    if (nextMode === runState.mode) return;
    abortLive();
    if (nextMode === 'simulated') {
      setRunState({ mode: 'simulated', visibleCount: 2, speed: 1, isRunning: false });
      setExpandedStepId(
        source.scenario.steps[1]?.id ?? source.scenario.steps[0]?.id ?? null,
      );
    } else {
      setRunState({ mode: 'live', steps: [], isRunning: false });
      setExpandedStepId(null);
    }
  };

  const selectPreset = (scenario: PlaygroundScenario) => {
    abortLive();
    setSource({ kind: 'preset', scenario });
    if (runState.mode === 'simulated') {
      setRunState((prev) =>
        prev.mode === 'simulated'
          ? { ...prev, visibleCount: 2, isRunning: false }
          : prev,
      );
      setExpandedStepId(scenario.steps[1]?.id ?? scenario.steps[0]?.id ?? null);
    } else {
      setRunState({ mode: 'live', steps: [], isRunning: false });
      setExpandedStepId(null);
    }
  };

  const toggleRun = () => {
    if (runState.mode === 'live') {
      if (runState.isRunning) {
        abortLive();
        setRunState((prev) =>
          prev.mode === 'live' ? { ...prev, isRunning: false } : prev,
        );
        return;
      }
      const prompt =
        source.kind === 'custom'
          ? source.prompt
          : (source.scenario.steps[0]?.content ?? '');
      if (prompt) void startLive(prompt);
      return;
    }

    if (runState.isRunning) {
      setRunState((prev) =>
        prev.mode === 'simulated' ? { ...prev, isRunning: false } : prev,
      );
      return;
    }

    if (isComplete) {
      setExpandedStepId(source.scenario.steps[0]?.id ?? null);
      setRunState((prev) =>
        prev.mode === 'simulated'
          ? { ...prev, visibleCount: 1, isRunning: true }
          : prev,
      );
      return;
    }

    setRunState((prev) =>
      prev.mode === 'simulated' ? { ...prev, isRunning: true } : prev,
    );
  };

  const stepOnce = () => {
    if (runState.mode !== 'simulated') return;
    const next =
      runState.visibleCount >= source.scenario.steps.length
        ? 1
        : runState.visibleCount + 1;
    const step = source.scenario.steps[next - 1];
    if (step) setExpandedStepId(step.id);
    setRunState((prev) =>
      prev.mode === 'simulated'
        ? { ...prev, visibleCount: next, isRunning: false }
        : prev,
    );
  };

  const toggleSpeed = () => {
    setRunState((prev) =>
      prev.mode === 'simulated'
        ? { ...prev, speed: prev.speed === 1 ? 2 : 1 }
        : prev,
    );
  };

  const reset = () => {
    abortLive();
    setExpandedStepId(null);
    setRunState((prev) =>
      prev.mode === 'simulated'
        ? { ...prev, visibleCount: 0, isRunning: false }
        : { mode: 'live', steps: [], isRunning: false },
    );
  };

  const submitCustomPrompt = (rawPrompt: string) => {
    const trimmed = rawPrompt.trim();
    if (!trimmed) return;
    const generated = buildCustomScenario(trimmed);
    setSource({ kind: 'custom', prompt: trimmed, scenario: generated });

    if (runState.mode === 'live') {
      void startLive(trimmed);
      return;
    }

    setExpandedStepId(generated.steps[0].id);
    setRunState((prev) =>
      prev.mode === 'simulated'
        ? { ...prev, visibleCount: 1, isRunning: true }
        : prev,
    );
  };

  return {
    source,
    runState,
    executedSteps,
    totalSteps,
    isComplete,
    expandedStepId,
    setExpandedStepId,
    apiKey,
    setApiKey,
    selectedModel,
    setSelectedModel,
    setMode,
    selectPreset,
    toggleRun,
    stepOnce,
    toggleSpeed,
    reset,
    submitCustomPrompt,
  };
}
