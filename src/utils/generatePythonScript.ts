import type { GeminiModelId } from '../data/playground';

export interface ScriptGeneratorInput {
  scenarioId: string;
  model: GeminiModelId;
  customPrompt?: string;
}

interface ToolLoopSpec {
  deps: string[];
  toolsSource: string;
  toolNames: string[];
  prompt: string;
  model: GeminiModelId;
}

export function getPythonScriptFilename(scenarioId: string): string {
  if (scenarioId === 'mcp-tool-calling') return 'mcp_tool_calling_agent.py';
  if (scenarioId === 'debug-fix-loop') return 'debug_fix_loop_agent.py';
  if (scenarioId === 'structured-extraction') {
    return 'structured_extraction_agent.py';
  }
  return 'custom_python_agent.py';
}

function escapePythonString(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n');
}

function renderToolLoopScript({
  deps,
  toolsSource,
  toolNames,
  prompt,
  model,
}: ToolLoopSpec): string {
  const uvFlags = deps.map((d) => `--with ${d}`).join(' ');
  const toolMapEntries = toolNames.map((n) => `"${n}": ${n}`).join(', ');

  return `# uv run ${uvFlags} agent.py
# Or: pip install ${deps.join(' ')}
# Requires GEMINI_API_KEY in your environment (never hardcode keys).

from google import genai
from google.genai import types


${toolsSource.trim()}


def main() -> None:
    client = genai.Client()
    tool_map = {${toolMapEntries}}
    contents: list[object] = ["${escapePythonString(prompt)}"]
    config = types.GenerateContentConfig(
        tools=[${toolNames.join(', ')}],
        automatic_function_calling=types.AutomaticFunctionCallingConfig(disable=True),
    )

    for _ in range(3):
        response = client.models.generate_content(
            model="${escapePythonString(model)}",
            contents=contents,
            config=config,
        )
        if not response.function_calls:
            print(response.text)
            return

        if response.candidates and response.candidates[0].content:
            contents.append(response.candidates[0].content)
        for call in response.function_calls:
            tool_fn = tool_map.get(call.name)
            result = (
                tool_fn(**dict(call.args or {}))
                if tool_fn is not None
                else {"error": f"Unknown tool: {call.name}"}
            )
            contents.append(
                types.Part.from_function_response(name=call.name, response=result)
            )


if __name__ == "__main__":
    main()
`;
}

const MCP_TOOLS_SOURCE = `def search_docs(query: str, limit: int = 2) -> dict[str, object]:
    """Query local MCP documentation index for matching Python snippets."""
    return {
        "matches": [
            {
                "doc": "fastmcp/tools.md",
                "version": "1.6.0",
                "snippet": "@mcp.tool() async def fetch_spec(url: str) -> dict[str, str]: ...",
            }
        ][:limit],
        "query": query,
    }`;

const DEBUG_TOOLS_SOURCE = `def run_pytest(target: str, patched: bool = False) -> dict[str, object]:
    """Run a pytest target and return exit code and traceback details."""
    if patched:
        return {"exit_code": 0, "target": target, "summary": "4 passed in 0.14s"}
    return {
        "exit_code": 1,
        "target": target,
        "file": "src/retry_policy.py",
        "line": 14,
        "error": "AssertionError: assert 32.0 <= 10.0",
    }


def read_file(path: str) -> dict[str, str]:
    """Read a Python source file from the repository."""
    return {
        "path": path,
        "content": (
            "def backoff_delay(attempt: int, base: float = 1.0, max_delay: float = 10.0) -> float:\\n"
            "    return base * (2 ** attempt)\\n"
        ),
    }`;

const CUSTOM_TOOLS_SOURCE = `def lookup_reference(query: str) -> dict[str, object]:
    """Return grounded local reference notes for a Python AI-agent query."""
    return {
        "query": query,
        "guidance": "Use uv for Python 3.12+, Pydantic v2 schemas, and bounded tool loops.",
    }`;

export function generatePythonScript({
  scenarioId,
  model,
  customPrompt,
}: ScriptGeneratorInput): string {
  if (scenarioId === 'mcp-tool-calling') {
    return renderToolLoopScript({
      deps: ['google-genai'],
      toolsSource: MCP_TOOLS_SOURCE,
      toolNames: ['search_docs'],
      prompt: 'Show how to register a typed FastMCP tool with a timeout in Python.',
      model,
    });
  }

  if (scenarioId === 'debug-fix-loop') {
    return renderToolLoopScript({
      deps: ['google-genai'],
      toolsSource: DEBUG_TOOLS_SOURCE,
      toolNames: ['run_pytest', 'read_file'],
      prompt:
        'tests/test_retry.py::test_backoff_cap is failing on CI. Diagnose and propose a minimal patch.',
      model,
    });
  }

  if (scenarioId === 'structured-extraction') {
    return `# uv run --with google-genai --with pydantic agent.py
# Or: pip install google-genai pydantic
# Requires GEMINI_API_KEY in your environment (never hardcode keys).

from typing import Literal
from google import genai
from google.genai import types
from pydantic import BaseModel, Field


class IncidentReport(BaseModel):
    service: str
    severity: Literal["p1", "p2", "p3"]
    latency_ms: int = Field(ge=0)


def main() -> None:
    client = genai.Client()
    raw_text = "Payments gateway hit 2400ms p99, critical outage."

    response = client.models.generate_content(
        model="${escapePythonString(model)}",
        contents=f"Extract an IncidentReport from: {raw_text}",
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=IncidentReport,
        ),
    )

    report = IncidentReport.model_validate_json(response.text)
    print(report.model_dump_json(indent=2))


if __name__ == "__main__":
    main()
`;
  }

  return renderToolLoopScript({
    deps: ['google-genai', 'pydantic'],
    toolsSource: CUSTOM_TOOLS_SOURCE,
    toolNames: ['lookup_reference'],
    prompt:
      customPrompt?.trim() ||
      'Explain how to build a bounded Python AI agent loop with tool calling.',
    model,
  });
}
