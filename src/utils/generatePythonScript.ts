import type { GeminiModelId } from '../data/playground';

export interface ScriptGeneratorInput {
  scenarioId: string;
  model: GeminiModelId | string;
  customPrompt?: string;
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

export function generatePythonScript({
  scenarioId,
  model,
  customPrompt,
}: ScriptGeneratorInput): string {
  const activeModel = model || 'gemini-2.5-flash';

  if (scenarioId === 'mcp-tool-calling') {
    return `# uv run --with google-genai agent.py
# Or: pip install google-genai
# Requires GEMINI_API_KEY in your environment (never hardcode keys).

from google import genai
from google.genai import types


def search_docs(query: str, limit: int = 2) -> dict[str, object]:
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
    }


def main() -> None:
    client = genai.Client()
    tool_map = {"search_docs": search_docs}
    contents: list[object] = [
        "Show how to register a typed FastMCP tool with a timeout in Python."
    ]
    config = types.GenerateContentConfig(
        tools=[search_docs],
        automatic_function_calling=types.AutomaticFunctionCallingConfig(disable=True),
    )

    for _ in range(3):
        response = client.models.generate_content(
            model="${escapePythonString(activeModel)}",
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

  if (scenarioId === 'debug-fix-loop') {
    return `# uv run --with google-genai agent.py
# Or: pip install google-genai
# Requires GEMINI_API_KEY in your environment (never hardcode keys).

from google import genai
from google.genai import types


def run_pytest(target: str, patched: bool = False) -> dict[str, object]:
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
    }


def main() -> None:
    client = genai.Client()
    tool_map = {"run_pytest": run_pytest, "read_file": read_file}
    contents: list[object] = [
        "tests/test_retry.py::test_backoff_cap is failing on CI. Diagnose and propose a minimal patch."
    ]
    config = types.GenerateContentConfig(
        tools=[run_pytest, read_file],
        automatic_function_calling=types.AutomaticFunctionCallingConfig(disable=True),
    )

    for _ in range(3):
        response = client.models.generate_content(
            model="${escapePythonString(activeModel)}",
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
        model="${escapePythonString(activeModel)}",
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

  const safePrompt = escapePythonString(
    customPrompt?.trim() ||
      'Explain how to build a bounded Python AI agent loop with tool calling.',
  );

  return `# uv run --with google-genai --with pydantic agent.py
# Or: pip install google-genai pydantic
# Requires GEMINI_API_KEY in your environment (never hardcode keys).

from google import genai
from google.genai import types


def lookup_reference(query: str) -> dict[str, object]:
    """Return grounded local reference notes for a Python AI-agent query."""
    return {
        "query": query,
        "guidance": "Use uv for Python 3.12+, Pydantic v2 schemas, and bounded tool loops.",
    }


def main() -> None:
    client = genai.Client()
    tool_map = {"lookup_reference": lookup_reference}
    contents: list[object] = ["${safePrompt}"]
    config = types.GenerateContentConfig(
        tools=[lookup_reference],
        automatic_function_calling=types.AutomaticFunctionCallingConfig(disable=True),
    )

    for _ in range(3):
        response = client.models.generate_content(
            model="${escapePythonString(activeModel)}",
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
