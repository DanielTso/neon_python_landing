import type { GeminiModelId, PlaygroundStep } from '../data/playground';
import { executeLocalMockTool, TOOL_DECLARATIONS } from './mockTools';

interface GeminiPart {
  text?: string;
  functionCall?: {
    name: string;
    args?: Record<string, unknown>;
  };
  functionResponse?: {
    name: string;
    response: Record<string, unknown>;
  };
}

interface GeminiContent {
  role: 'user' | 'model' | 'function';
  parts: GeminiPart[];
}

interface GeminiUsageMetadata {
  promptTokenCount?: number;
  candidatesTokenCount?: number;
  totalTokenCount?: number;
}

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      role?: string;
      parts?: GeminiPart[];
    };
    finishReason?: string;
  }>;
  usageMetadata?: GeminiUsageMetadata;
  error?: {
    code?: number;
    message?: string;
    status?: string;
  };
}

function classifyHttpError(status: number, message?: string): string {
  if (status === 400) {
    return `HTTP 400 Bad Request — ${message ?? 'Check that your Gemini API key is valid and properly formatted.'}`;
  }
  if (status === 401 || status === 403) {
    return `HTTP ${status} Unauthorized — Invalid or restricted Gemini API key. Verify key permissions in Google AI Studio.`;
  }
  if (status === 429) {
    return `HTTP 429 Rate Limited — Quota or requests-per-minute limit reached. Wait a moment or switch back to Simulated Mode.`;
  }
  return `HTTP ${status} — ${message ?? 'Unexpected error returned by the Gemini API.'}`;
}

export interface LiveRunOptions {
  apiKey: string;
  model: GeminiModelId;
  userPrompt: string;
  signal: AbortSignal;
  onStep: (step: PlaygroundStep) => void;
}

const MAX_TOOL_TURNS = 3;

export async function runLiveGeminiAgent({
  apiKey,
  model,
  userPrompt,
  signal,
  onStep,
}: LiveRunOptions): Promise<void> {
  const trimmedKey = apiKey.trim();
  const prompt = userPrompt.trim();

  onStep({
    id: `live-user-${Date.now()}`,
    tag: 'USER',
    content: prompt,
    latencyMs: 0,
    tokens: Math.max(4, Math.ceil(prompt.length / 4)),
    rawPayload: { role: 'user', content: prompt },
  });

  if (!trimmedKey) {
    onStep({
      id: `live-err-key-${Date.now()}`,
      tag: 'ERROR',
      status: 'error',
      content:
        'Missing Gemini API key. Paste a valid AIza... key above or switch back to Simulated Mode.',
      latencyMs: 0,
      tokens: 0,
      rawPayload: { error: 'missing_api_key' },
    });
    return;
  }

  const contents: GeminiContent[] = [
    { role: 'user', parts: [{ text: prompt }] },
  ];

  const systemInstruction = {
    parts: [
      {
        text: 'You are a concise Python AI-agent engineering assistant running in a terminal playground. Prefer calling one of the provided tools (search_docs, run_pytest, validate_pydantic) when relevant before answering. Keep final answers concise, technical, and grounded in tool output.',
      },
    ],
  };

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model,
  )}:generateContent`;

  for (let turn = 0; turn <= MAX_TOOL_TURNS; turn += 1) {
    const requestBody = {
      systemInstruction,
      contents,
      tools: [{ functionDeclarations: TOOL_DECLARATIONS }],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 512,
      },
    };

    const startedAt = performance.now();
    let response: Response;

    try {
      response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': trimmedKey,
        },
        body: JSON.stringify(requestBody),
        signal,
      });
    } catch (err) {
      if (signal.aborted) return;
      const message =
        err instanceof Error ? err.message : 'Network request failed';
      onStep({
        id: `live-net-err-${Date.now()}`,
        tag: 'ERROR',
        status: 'error',
        content: `Network error calling Gemini API: ${message}`,
        latencyMs: Math.round(performance.now() - startedAt),
        tokens: 0,
        rawPayload: { error: 'network_error', message },
      });
      return;
    }

    const rawText = await response.text();
    let payload: GeminiResponse = {};
    if (rawText) {
      try {
        payload = JSON.parse(rawText) as GeminiResponse;
      } catch {
        payload = {
          error: {
            code: response.status,
            message: rawText.slice(0, 240),
          },
        };
      }
    }

    const latencyMs = Math.round(performance.now() - startedAt);
    const promptTokens = payload.usageMetadata?.promptTokenCount ?? 0;
    const candidateTokens = payload.usageMetadata?.candidatesTokenCount ?? 0;
    const totalTokens =
      payload.usageMetadata?.totalTokenCount ?? promptTokens + candidateTokens;

    if (!response.ok) {
      onStep({
        id: `live-http-err-${turn}-${Date.now()}`,
        tag: 'ERROR',
        status: 'error',
        content: classifyHttpError(response.status, payload.error?.message),
        latencyMs,
        tokens: totalTokens,
        tokenDetail: { prompt: promptTokens, candidates: candidateTokens },
        rawPayload: {
          http_status: response.status,
          error: payload.error ?? payload,
        },
      });
      return;
    }

    const parts = payload.candidates?.[0]?.content?.parts ?? [];
    const functionCalls = parts.filter((part) => part.functionCall);
    const textParts = parts
      .map((part) => part.text?.trim())
      .filter((text): text is string => Boolean(text));

    if (functionCalls.length > 0 && turn < MAX_TOOL_TURNS) {
      if (textParts.length > 0) {
        onStep({
          id: `live-plan-${turn}-${Date.now()}`,
          tag: 'PLAN',
          content: textParts.join('\n'),
          latencyMs,
          tokens: totalTokens,
          tokenDetail: { prompt: promptTokens, candidates: candidateTokens },
          rawPayload: {
            turn: turn + 1,
            request: { model, turns: contents.length },
            usageMetadata: payload.usageMetadata ?? null,
          },
        });
      }

      contents.push({ role: 'model', parts });
      const responseParts: GeminiPart[] = [];

      for (let i = 0; i < functionCalls.length; i += 1) {
        const call = functionCalls[i].functionCall!;
        const args = call.args ?? {};
        const formattedArgs = Object.entries(args)
          .map(([k, v]) => `${k}=${JSON.stringify(v)}`)
          .join(', ');
        const attachTurnMetrics = i === 0 && textParts.length === 0;

        onStep({
          id: `live-call-${turn}-${i}-${Date.now()}`,
          tag: 'TOOL_CALL',
          content: `${call.name}(${formattedArgs})`,
          latencyMs: attachTurnMetrics ? latencyMs : 0,
          tokens: attachTurnMetrics ? totalTokens : 0,
          tokenDetail: attachTurnMetrics
            ? { prompt: promptTokens, candidates: candidateTokens }
            : undefined,
          rawPayload: {
            turn: turn + 1,
            functionCall: call,
            usageMetadata: attachTurnMetrics
              ? (payload.usageMetadata ?? null)
              : null,
          },
        });

        const toolStart = performance.now();
        const toolOutcome = executeLocalMockTool(call.name, args);
        const toolLatency = Math.max(
          1,
          Math.round(performance.now() - toolStart),
        );

        onStep({
          id: `live-obs-${turn}-${i}-${Date.now()}`,
          tag: 'OBSERVATION',
          status: toolOutcome.status,
          content: JSON.stringify(toolOutcome.result),
          latencyMs: toolLatency,
          tokens: 0,
          rawPayload: {
            tool: call.name,
            functionResponse: toolOutcome.result,
          },
        });

        responseParts.push({
          functionResponse: {
            name: call.name,
            response: toolOutcome.result,
          },
        });
      }

      contents.push({ role: 'function', parts: responseParts });
      continue;
    }

    onStep({
      id: `live-final-${turn}-${Date.now()}`,
      tag: 'FINAL',
      status: 'ok',
      content:
        textParts.join('\n\n') || 'Model completed with no text output.',
      latencyMs,
      tokens: totalTokens,
      tokenDetail: { prompt: promptTokens, candidates: candidateTokens },
      rawPayload: {
        turn: turn + 1,
        finishReason: payload.candidates?.[0]?.finishReason ?? 'STOP',
        usageMetadata: payload.usageMetadata ?? null,
        response: payload,
      },
    });
    return;
  }

  onStep({
    id: `live-budget-${Date.now()}`,
    tag: 'ERROR',
    status: 'error',
    content: `Step budget exceeded (${MAX_TOOL_TURNS} tool turns). Switch back to Simulated Mode or simplify the prompt.`,
    latencyMs: 0,
    tokens: 0,
    rawPayload: { error: 'step_budget_exceeded', max_turns: MAX_TOOL_TURNS },
  });
}
