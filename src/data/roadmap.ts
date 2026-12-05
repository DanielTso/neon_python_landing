export interface RoadmapStage {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  summary: string;
  packages: string[];
  deliverable: string;
  outcomes: string[];
  codeFilename: string;
  code: string;
}

export const ROADMAP_STAGES: RoadmapStage[] = [
  {
    id: 'stage-1',
    number: '01',
    title: 'Modern Python & Async',
    shortTitle: 'Modern Python & Async',
    summary:
      'Build a fast, typed Python runtime capable of concurrent I/O across model calls, tools, and HTTP endpoints.',
    packages: ['uv', 'pydantic', 'asyncio', 'fastapi'],
    deliverable: 'Typed async FastAPI service managed with uv and strict Ruff + Pyright checks',
    outcomes: [
      'Manage reproducible environments and lockfiles with uv instead of ad-hoc pip installs',
      'Model every request, tool payload, and config object with Pydantic v2 validation',
      'Fan out concurrent LLM and tool calls safely with asyncio.TaskGroup and timeouts',
      'Expose streaming agent endpoints over FastAPI with Server-Sent Events',
    ],
    codeFilename: 'runtime.py',
    code: `import asyncio
from pydantic import BaseModel, Field

class ToolResult(BaseModel):
    source: str
    latency_ms: int = Field(ge=0)
    payload: str

async def fetch_all(calls: list[asyncio.Future[ToolResult]]) -> list[ToolResult]:
    async with asyncio.TaskGroup() as tg:
        tasks = [tg.create_task(call) for call in calls]
    return [task.result() for task in tasks]`,
  },
  {
    id: 'stage-2',
    number: '02',
    title: 'LLM APIs & Structured Outputs',
    shortTitle: 'LLM APIs & Structured Outputs',
    summary:
      'Turn free-form model completions into deterministic JSON schemas, validated tool calls, and low-latency token streams.',
    packages: ['google-genai', 'anthropic', 'openai', 'pydantic'],
    deliverable: 'Provider-agnostic structured extractor with validated tool dispatch and streaming',
    outcomes: [
      'Enforce strict JSON schemas so downstream Python code never parses brittle markdown',
      'Define typed function declarations and handle multi-turn tool call payloads',
      'Stream partial responses to clients while buffering structured tool arguments',
      'Handle rate limits, retries with exponential backoff, and token budgets cleanly',
    ],
    codeFilename: 'structured.py',
    code: `from google import genai
from pydantic import BaseModel

class TriageDecision(BaseModel):
    severity: str
    owner_team: str
    next_action: str

client = genai.Client()
response = client.models.generate_content(
    model="gemini-2.5-flash",
    contents="API p99 latency crossed 1.8s after deploy 4f9a.",
    config={"response_mime_type": "application/json", "response_schema": TriageDecision},
)
decision = TriageDecision.model_validate_json(response.text)`,
  },
  {
    id: 'stage-3',
    number: '03',
    title: 'Agent Architectures',
    shortTitle: 'Agent Architectures',
    summary:
      'Move beyond single-shot prompts to bounded ReAct loops, explicit state machines, checkpointed memory, and human-in-the-loop pauses.',
    packages: ['langgraph', 'pydantic-ai', 'sqlite3'],
    deliverable: 'Resumable stateful agent with explicit step limits, approval gates, and loop recovery',
    outcomes: [
      'Implement a bounded ReAct loop from scratch before adopting any orchestration framework',
      'Represent multi-step workflows as explicit state graphs with typed transitions',
      'Separate working memory (current thread) from episodic memory (cross-session store)',
      'Pause execution before destructive tool calls so an engineer can approve or edit arguments',
    ],
    codeFilename: 'loop.py',
    code: `from dataclasses import dataclass, field

@dataclass
class AgentState:
    goal: str
    steps: int = 0
    max_steps: int = 6
    trace: list[dict[str, str]] = field(default_factory=list)

async def run_bounded(state: AgentState, step_fn) -> AgentState:
    while state.steps < state.max_steps:
        outcome = await step_fn(state)
        state.steps += 1
        state.trace.append(outcome)
        if outcome["status"] == "done":
            return state
    raise RuntimeError("step_budget_exceeded")`,
  },
  {
    id: 'stage-4',
    number: '04',
    title: 'Context, RAG & MCP',
    shortTitle: 'Context, RAG & MCP',
    summary:
      'Ground agents in live systems using hybrid retrieval, context compaction, and standardized Model Context Protocol servers.',
    packages: ['mcp', 'qdrant-client', 'pgvector', 'bm25s'],
    deliverable: 'Custom Python MCP server exposing typed resources and hybrid search tools to any agent client',
    outcomes: [
      'Combine dense embeddings with BM25 lexical search and reranking for high-precision recall',
      'Build stdio and streamable HTTP MCP servers with the official Python mcp SDK',
      'Prune and summarize long tool outputs so context windows stay sharp and inexpensive',
      'Attach source citations and chunk IDs so every grounded claim can be audited',
    ],
    codeFilename: 'mcp_server.py',
    code: `from mcp.server.fastmcp import FastMCP

mcp = FastMCP("runbook-index")

@mcp.tool()
def search_runbooks(query: str, limit: int = 5) -> list[dict[str, str]]:
    """Return top matching incident runbook sections for a query."""
    return index.hybrid_search(query=query, top_k=limit)

if __name__ == "__main__":
    mcp.run()`,
  },
  {
    id: 'stage-5',
    number: '05',
    title: 'Evals, Guardrails & Production',
    shortTitle: 'Evals, Guardrails & Production',
    summary:
      'Ship agents you can measure and debug with regression eval suites, OpenTelemetry traces, cost caps, and sandboxed execution.',
    packages: ['promptfoo', 'opentelemetry-sdk', 'pytest', 'docker'],
    deliverable: 'CI-gated eval suite with trace spans, latency/cost assertions, and deterministic tool mocks',
    outcomes: [
      'Write deterministic unit evals for tool selection and schema compliance in pytest and Promptfoo',
      'Instrument every model turn and tool call with OpenTelemetry spans and token accounting',
      'Enforce input/output guardrails, tool allowlists, and per-run dollar caps at the runtime boundary',
      'Run code-executing tools inside isolated containers with zero host credentials',
    ],
    codeFilename: 'eval_suite.py',
    code: `import pytest
from agent import run_triage

@pytest.mark.asyncio
async def test_selects_metrics_tool_before_answering(mock_tools):
    result = await run_triage("Check checkout error rate over 15m", tools=mock_tools)
    assert "query_metrics" in [call.name for call in result.tool_calls]
    assert result.cost_usd <= 0.02
    assert result.latency_ms < 2500`,
  },
];
