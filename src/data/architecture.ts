export interface ArchitectureNode {
  id: string;
  label: string;
  role: 'operator' | 'instrument';
  summary: string;
  contract: string;
  guardrail: string;
}

export const ARCHITECTURE_NODES: ArchitectureNode[] = [
  {
    id: 'llm-core',
    label: 'LLM Reasoning Core',
    role: 'instrument',
    summary:
      'Receives system instructions, current state, and tool schemas. Emits either a validated tool call or a final structured answer.',
    contract: 'messages + tool_schemas -> ToolCall | FinalAnswer',
    guardrail: 'Strict JSON schema validation and max token cap per turn',
  },
  {
    id: 'tools-mcp',
    label: 'Tools & MCP Servers',
    role: 'instrument',
    summary:
      'Exposes typed capabilities over local Python functions or Model Context Protocol servers (databases, search, code sandboxes).',
    contract: 'ToolCall(name, args) -> ToolObservation(ok, data)',
    guardrail: 'Read/write allowlist and human approval before destructive actions',
  },
  {
    id: 'memory-state',
    label: 'Memory & State Store',
    role: 'instrument',
    summary:
      'Checkpoints every turn in SQLite or Postgres, compacts verbose tool outputs, and retrieves relevant domain chunks via hybrid RAG.',
    contract: 'checkpoint(thread_id, state) -> ContextWindow',
    guardrail: 'Token budget ceiling and provenance IDs on every retrieved chunk',
  },
  {
    id: 'eval-loop',
    label: 'Eval & Trace Loop',
    role: 'operator',
    summary:
      'Records OpenTelemetry spans for latency, token cost, and tool accuracy, feeding failed production runs back into regression tests.',
    contract: 'RunTrace(spans, cost_usd) -> EvalVerdict(pass | fail)',
    guardrail: 'CI blocks prompt or model changes when tool accuracy regresses',
  },
];
