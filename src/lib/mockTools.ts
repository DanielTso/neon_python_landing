export const TOOL_DECLARATIONS = [
  {
    name: 'search_docs',
    description:
      'Query local Python AI-agent documentation and MCP SDK references for code snippets and API signatures.',
    parameters: {
      type: 'OBJECT',
      properties: {
        query: {
          type: 'STRING',
          description: 'Search query string for documentation lookup.',
        },
        limit: {
          type: 'INTEGER',
          description: 'Maximum number of matching doc chunks to return.',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'run_pytest',
    description:
      'Execute a simulated pytest test target in the local Python workspace and return exit code and assertion output.',
    parameters: {
      type: 'OBJECT',
      properties: {
        target: {
          type: 'STRING',
          description: 'Pytest file path or node ID, e.g. tests/test_retry.py.',
        },
        apply_patch: {
          type: 'BOOLEAN',
          description:
            'Set true to run pytest after applying the proposed backoff clamp patch.',
        },
      },
      required: ['target'],
    },
  },
  {
    name: 'validate_pydantic',
    description:
      'Validate a JSON object against the IncidentReport Pydantic v2 schema (service: str, severity: p1|p2|p3, latency_ms: int).',
    parameters: {
      type: 'OBJECT',
      properties: {
        service: { type: 'STRING', description: 'Normalized service slug.' },
        severity: {
          type: 'STRING',
          description: 'Severity level, must be one of p1, p2, or p3.',
        },
        latency_ms: {
          type: 'INTEGER',
          description: 'Observed p99 latency in milliseconds.',
        },
      },
      required: ['service', 'severity', 'latency_ms'],
    },
  },
];

export function executeLocalMockTool(
  name: string,
  args: Record<string, unknown>,
): { status: 'ok' | 'warn'; result: Record<string, unknown> } {
  if (name === 'search_docs') {
    const query = String(args.query ?? '').toLowerCase();
    if (
      query.includes('mcp') ||
      query.includes('fastmcp') ||
      query.includes('timeout')
    ) {
      return {
        status: 'ok',
        result: {
          ok: true,
          matches: [
            {
              doc: 'fastmcp/tools.md',
              version: '1.6.0',
              snippet:
                '@mcp.tool() async def fetch_spec(url: str) -> dict[str, str]: async with asyncio.timeout(5.0): return await http_client.get_json(url)',
            },
          ],
        },
      };
    }
    return {
      status: 'ok',
      result: {
        ok: true,
        matches: [
          {
            doc: 'pyagent/patterns.md',
            version: '2.0.0',
            snippet:
              'Use uv for Python 3.12+, Pydantic v2 BaseModel for tool args, and a bounded while loop (max_steps=6) with OpenTelemetry spans.',
          },
        ],
      },
    };
  }

  if (name === 'run_pytest') {
    const target = String(args.target ?? 'tests/test_retry.py');
    const applyPatch = Boolean(args.apply_patch);
    if (applyPatch) {
      return {
        status: 'ok',
        result: {
          exit_code: 0,
          target,
          passed: 4,
          failed: 0,
          duration_s: 0.14,
          summary:
            '4 passed in 0.14s after clamping backoff with min(max_delay, base * 2**attempt)',
        },
      };
    }
    return {
      status: 'warn',
      result: {
        exit_code: 1,
        target,
        failed_test: 'test_backoff_cap',
        file: 'src/retry_policy.py',
        line: 14,
        error:
          'AssertionError: assert 32.0 <= 10.0 (missing min(max_delay, ...) cap)',
      },
    };
  }

  if (name === 'validate_pydantic') {
    const service = String(args.service ?? '').trim();
    const severity = String(args.severity ?? '').trim().toLowerCase();
    const latency = Number(args.latency_ms);
    const validSeverities = ['p1', 'p2', 'p3'];

    if (
      !service ||
      !validSeverities.includes(severity) ||
      !Number.isFinite(latency)
    ) {
      return {
        status: 'warn',
        result: {
          ok: false,
          error: 'ValidationError',
          details: !validSeverities.includes(severity)
            ? `severity must be one of "p1", "p2", or "p3" (received "${severity || 'empty'}")`
            : 'service must be non-empty string and latency_ms must be an integer',
        },
      };
    }

    return {
      status: 'ok',
      result: {
        ok: true,
        model: 'IncidentReport',
        validated: {
          service,
          severity,
          latency_ms: Math.round(latency),
        },
      },
    };
  }

  return {
    status: 'warn',
    result: {
      ok: false,
      error: `Unknown tool "${name}". Available tools: search_docs, run_pytest, validate_pydantic.`,
    },
  };
}
