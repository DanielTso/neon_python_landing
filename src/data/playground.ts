export const GEMINI_MODELS = [
  { id: 'gemini-2.5-flash', label: 'gemini-2.5-flash' },
  { id: 'gemini-2.5-pro', label: 'gemini-2.5-pro' },
  { id: 'gemini-2.0-flash', label: 'gemini-2.0-flash' },
] as const;

export type GeminiModelId = (typeof GEMINI_MODELS)[number]['id'];

export function isGeminiModelId(value: string): value is GeminiModelId {
  return GEMINI_MODELS.some((m) => m.id === value);
}

export type TraceTag =
  | 'USER'
  | 'PLAN'
  | 'TOOL_CALL'
  | 'OBSERVATION'
  | 'FINAL'
  | 'ERROR';

export interface PlaygroundStep {
  id: string;
  tag: TraceTag;
  status?: 'ok' | 'warn' | 'error';
  content: string;
  latencyMs: number;
  tokens: number;
  tokenDetail?: {
    prompt: number;
    candidates: number;
  };
  rawPayload: Record<string, unknown>;
}

export interface PlaygroundScenario {
  id: string;
  label: string;
  shortDesc: string;
  model: string;
  steps: PlaygroundStep[];
}

export const PLAYGROUND_SCENARIOS: PlaygroundScenario[] = [
  {
    id: 'mcp-tool-calling',
    label: 'Tool Calling (MCP)',
    shortDesc: 'Query a local docs MCP server, parse JSON, and generate a Python snippet',
    model: 'gemini-2.5-flash',
    steps: [
      {
        id: 'mcp-1',
        tag: 'USER',
        content: 'Show how to register a typed FastMCP tool with a timeout in Python.',
        latencyMs: 0,
        tokens: 18,
        rawPayload: {
          role: 'user',
          content: 'Show how to register a typed FastMCP tool with a timeout in Python.',
        },
      },
      {
        id: 'mcp-2',
        tag: 'PLAN',
        content: 'Query local mcp-python-sdk docs for FastMCP async tool registration and asyncio.timeout usage.',
        latencyMs: 142,
        tokens: 34,
        rawPayload: {
          step: 'plan',
          reasoning: 'Need exact decorator signature from local MCP docs before emitting code.',
          next_tool: 'mcp.search_docs',
        },
      },
      {
        id: 'mcp-3',
        tag: 'TOOL_CALL',
        content: 'mcp.search_docs(server="local-docs", query="FastMCP async tool asyncio.timeout", limit=2)',
        latencyMs: 88,
        tokens: 29,
        rawPayload: {
          type: 'tool_call',
          name: 'mcp.search_docs',
          arguments: {
            server: 'local-docs',
            query: 'FastMCP async tool asyncio.timeout',
            limit: 2,
          },
        },
      },
      {
        id: 'mcp-4',
        tag: 'OBSERVATION',
        status: 'ok',
        content: '{"matches":[{"doc":"fastmcp/tools.md","snippet":"@mcp.tool() async def fetch(url: str) -> dict: ...","version":"1.6.0"}]}',
        latencyMs: 116,
        tokens: 62,
        rawPayload: {
          type: 'tool_result',
          ok: true,
          matches: [
            {
              doc: 'fastmcp/tools.md',
              snippet: '@mcp.tool() async def fetch(url: str) -> dict: ...',
              version: '1.6.0',
            },
          ],
        },
      },
      {
        id: 'mcp-5',
        tag: 'FINAL',
        status: 'ok',
        content: `import asyncio
from mcp.server.fastmcp import FastMCP

mcp = FastMCP("docs-agent")

@mcp.tool()
async def fetch_spec(url: str) -> dict[str, str]:
    async with asyncio.timeout(5.0):
        return await http_client.get_json(url)`,
        latencyMs: 264,
        tokens: 94,
        rawPayload: {
          role: 'assistant',
          finish_reason: 'stop',
          verified_against: 'fastmcp/tools.md@1.6.0',
        },
      },
    ],
  },
  {
    id: 'debug-fix-loop',
    label: 'Debug & Fix Loop',
    shortDesc: 'Read a failing pytest traceback, patch the bug, and re-run the test suite',
    model: 'gemini-2.5-flash',
    steps: [
      {
        id: 'dbg-1',
        tag: 'USER',
        content: 'tests/test_retry.py::test_backoff_cap is failing on CI. Diagnose and fix it.',
        latencyMs: 0,
        tokens: 21,
        rawPayload: {
          role: 'user',
          content: 'tests/test_retry.py::test_backoff_cap is failing on CI. Diagnose and fix it.',
        },
      },
      {
        id: 'dbg-2',
        tag: 'PLAN',
        content: 'Run pytest on the failing node to inspect the assertion diff, then read retry_policy.py.',
        latencyMs: 128,
        tokens: 31,
        rawPayload: {
          step: 'plan',
          reasoning: 'Reproduce failure locally before inspecting source lines.',
          next_tool: 'shell.run_pytest',
        },
      },
      {
        id: 'dbg-3',
        tag: 'TOOL_CALL',
        content: 'shell.run_pytest(target="tests/test_retry.py::test_backoff_cap", args=["-q"])',
        latencyMs: 74,
        tokens: 26,
        rawPayload: {
          type: 'tool_call',
          name: 'shell.run_pytest',
          arguments: { target: 'tests/test_retry.py::test_backoff_cap', args: ['-q'] },
        },
      },
      {
        id: 'dbg-4',
        tag: 'OBSERVATION',
        status: 'warn',
        content: 'FAILED test_backoff_cap — AssertionError: assert 32.0 <= 10.0 (src/retry_policy.py:14 returns base * 2**attempt without min cap)',
        latencyMs: 312,
        tokens: 58,
        rawPayload: {
          type: 'tool_result',
          exit_code: 1,
          file: 'src/retry_policy.py',
          line: 14,
          error: 'AssertionError: assert 32.0 <= 10.0',
        },
      },
      {
        id: 'dbg-5',
        tag: 'TOOL_CALL',
        content: 'fs.apply_patch(path="src/retry_policy.py", diff="- return base * (2 ** attempt)\\n+ return min(max_delay, base * (2 ** attempt))")',
        latencyMs: 105,
        tokens: 44,
        rawPayload: {
          type: 'tool_call',
          name: 'fs.apply_patch',
          arguments: {
            path: 'src/retry_policy.py',
            old: 'return base * (2 ** attempt)',
            new: 'return min(max_delay, base * (2 ** attempt))',
          },
        },
      },
      {
        id: 'dbg-6',
        tag: 'OBSERVATION',
        status: 'ok',
        content: 'pytest tests/test_retry.py -q -> 4 passed in 0.14s',
        latencyMs: 196,
        tokens: 24,
        rawPayload: {
          type: 'tool_result',
          exit_code: 0,
          passed: 4,
          failed: 0,
          duration_s: 0.14,
        },
      },
      {
        id: 'dbg-7',
        tag: 'FINAL',
        status: 'ok',
        content: 'Patched src/retry_policy.py:14 to clamp exponential backoff with min(max_delay, ...). Re-ran tests/test_retry.py: 4/4 passed.',
        latencyMs: 184,
        tokens: 41,
        rawPayload: {
          role: 'assistant',
          finish_reason: 'stop',
          verified: true,
        },
      },
    ],
  },
  {
    id: 'structured-extraction',
    label: 'Structured Extraction',
    shortDesc: 'Extract entities into a Pydantic v2 schema with automatic retry on ValidationError',
    model: 'gemini-2.5-flash',
    steps: [
      {
        id: 'ext-1',
        tag: 'USER',
        content: 'Extract service, severity (p1|p2|p3), and latency_ms from: "Payments gateway hit 2400ms p99, critical outage."',
        latencyMs: 0,
        tokens: 27,
        rawPayload: {
          role: 'user',
          content: 'Extract service, severity (p1|p2|p3), and latency_ms from: "Payments gateway hit 2400ms p99, critical outage."',
        },
      },
      {
        id: 'ext-2',
        tag: 'PLAN',
        content: 'Parse raw text into IncidentReport schema and validate via Pydantic v2 before returning.',
        latencyMs: 118,
        tokens: 28,
        rawPayload: {
          step: 'plan',
          schema: 'IncidentReport(service: str, severity: Literal["p1","p2","p3"], latency_ms: int)',
        },
      },
      {
        id: 'ext-3',
        tag: 'TOOL_CALL',
        content: 'pydantic.validate(model="IncidentReport", data={"service":"payments-gateway","severity":"critical","latency_ms":2400})',
        latencyMs: 64,
        tokens: 39,
        rawPayload: {
          type: 'tool_call',
          name: 'pydantic.validate',
          arguments: {
            model: 'IncidentReport',
            data: { service: 'payments-gateway', severity: 'critical', latency_ms: 2400 },
          },
        },
      },
      {
        id: 'ext-4',
        tag: 'OBSERVATION',
        status: 'warn',
        content: 'ValidationError: severity — Input should be "p1", "p2", or "p3" [received="critical"]. Retrying with schema constraint.',
        latencyMs: 42,
        tokens: 36,
        rawPayload: {
          type: 'tool_result',
          ok: false,
          error: 'ValidationError',
          field: 'severity',
          expected: ['p1', 'p2', 'p3'],
          received: 'critical',
        },
      },
      {
        id: 'ext-5',
        tag: 'TOOL_CALL',
        content: 'pydantic.validate(model="IncidentReport", data={"service":"payments-gateway","severity":"p1","latency_ms":2400})',
        latencyMs: 92,
        tokens: 37,
        rawPayload: {
          type: 'tool_call',
          name: 'pydantic.validate',
          retry: 1,
          arguments: {
            model: 'IncidentReport',
            data: { service: 'payments-gateway', severity: 'p1', latency_ms: 2400 },
          },
        },
      },
      {
        id: 'ext-6',
        tag: 'OBSERVATION',
        status: 'ok',
        content: 'IncidentReport(service="payments-gateway", severity="p1", latency_ms=2400) — valid',
        latencyMs: 19,
        tokens: 25,
        rawPayload: {
          type: 'tool_result',
          ok: true,
          validated: { service: 'payments-gateway', severity: 'p1', latency_ms: 2400 },
        },
      },
      {
        id: 'ext-7',
        tag: 'FINAL',
        status: 'ok',
        content: '{"service": "payments-gateway", "severity": "p1", "latency_ms": 2400}',
        latencyMs: 138,
        tokens: 28,
        rawPayload: {
          role: 'assistant',
          finish_reason: 'stop',
          retries: 1,
        },
      },
    ],
  },
];

export function buildCustomScenario(rawPrompt: string): PlaygroundScenario {
  const prompt = rawPrompt.trim();
  const lower = prompt.toLowerCase();

  let toolName = 'mcp.search_docs';
  let toolArgs: Record<string, unknown> = { query: prompt, top_k: 3 };
  let observation = `{"matches":[{"source":"pyagent-guide","topic":"bounded-react-loop","relevance":0.94}]}`;
  let finalAnswer = `Bound the agent loop to max_steps=6, validate tool arguments with Pydantic v2, and log each turn's latency and token count for "${prompt}".`;

  if (lower.includes('mcp') || lower.includes('rag') || lower.includes('vector')) {
    toolName = 'mcp.query_index';
    toolArgs = { index: 'hybrid-bm25-vector', query: prompt, top_k: 4 };
    observation = `{"chunks":4,"rerank_top":"mcp_server.py","avg_score":0.91}`;
    finalAnswer = `Expose hybrid search over FastMCP (@mcp.tool) with chunk IDs attached so the agent cites exact sources for "${prompt}".`;
  } else if (lower.includes('test') || lower.includes('eval') || lower.includes('debug') || lower.includes('pytest')) {
    toolName = 'eval.run_harness';
    toolArgs = { suite: 'pytest-agent-evals', prompt, max_cost_usd: 0.02 };
    observation = `{"passed":6,"failed":0,"p95_ms":640,"cost_usd":0.004}`;
    finalAnswer = `Verified with deterministic tool mocks: 6/6 assertions passed at p95 640ms and $0.004 per run for "${prompt}".`;
  } else if (lower.includes('async') || lower.includes('fastapi') || lower.includes('uv')) {
    toolName = 'docs.lookup_runtime';
    toolArgs = { package: 'fastapi+uv', query: prompt };
    observation = `{"python":"3.12+","pattern":"asyncio.TaskGroup + StreamingResponse"}`;
    finalAnswer = `Use uv for locked dependencies and asyncio.TaskGroup inside a FastAPI async endpoint to stream tool progress for "${prompt}".`;
  }

  const argString = Object.entries(toolArgs)
    .map(([k, v]) => `${k}=${JSON.stringify(v)}`)
    .join(', ');

  return {
    id: `custom-${Date.now()}`,
    label: 'Custom Run',
    shortDesc: 'Live simulated 3-step tool-calling trace generated from your prompt',
    model: 'gemini-2.5-flash',
    steps: [
      {
        id: 'cust-1',
        tag: 'USER',
        content: prompt,
        latencyMs: 0,
        tokens: Math.max(8, Math.ceil(prompt.length / 4)),
        rawPayload: { role: 'user', content: prompt },
      },
      {
        id: 'cust-2',
        tag: 'PLAN',
        content: `Select ${toolName} to gather grounded context before composing the Python response.`,
        latencyMs: 112,
        tokens: 26,
        rawPayload: { step: 'plan', selected_tool: toolName, input_chars: prompt.length },
      },
      {
        id: 'cust-3',
        tag: 'TOOL_CALL',
        content: `${toolName}(${argString})`,
        latencyMs: 84,
        tokens: 32,
        rawPayload: { type: 'tool_call', name: toolName, arguments: toolArgs },
      },
      {
        id: 'cust-4',
        tag: 'OBSERVATION',
        status: 'ok',
        content: observation,
        latencyMs: 146,
        tokens: 48,
        rawPayload: { type: 'tool_result', ok: true, output: observation },
      },
      {
        id: 'cust-5',
        tag: 'FINAL',
        status: 'ok',
        content: finalAnswer,
        latencyMs: 218,
        tokens: 54,
        rawPayload: { role: 'assistant', finish_reason: 'stop', grounded: true },
      },
    ],
  };
}
