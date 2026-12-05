export type ResourceCategory =
  | 'All'
  | 'SDKs & Frameworks'
  | 'Docs & Specs'
  | 'Open-Source Repos'
  | 'Courses & Guides';

export interface ResourceItem {
  id: string;
  name: string;
  category: Exclude<ResourceCategory, 'All'>;
  stage: string;
  summary: string;
  url: string;
  host: string;
}

export const RESOURCE_CATEGORIES: ResourceCategory[] = [
  'All',
  'SDKs & Frameworks',
  'Docs & Specs',
  'Open-Source Repos',
  'Courses & Guides',
];

export const RESOURCES: ResourceItem[] = [
  {
    id: 'pydantic',
    name: 'Pydantic v2',
    category: 'SDKs & Frameworks',
    stage: 'Stage 01',
    summary: 'Rust-backed data validation and JSON schema generation used across Python agent stacks.',
    url: 'https://docs.pydantic.dev/latest/',
    host: 'docs.pydantic.dev',
  },
  {
    id: 'google-genai',
    name: 'google-genai Python SDK',
    category: 'SDKs & Frameworks',
    stage: 'Stage 02',
    summary: 'Official Python client for Gemini models, structured outputs, function calling, and streaming.',
    url: 'https://github.com/googleapis/python-genai',
    host: 'github.com/googleapis',
  },
  {
    id: 'anthropic-sdk',
    name: 'Anthropic Python SDK',
    category: 'SDKs & Frameworks',
    stage: 'Stage 02',
    summary: 'Typed async client for Claude tool use, prompt caching, and extended thinking loops.',
    url: 'https://github.com/anthropics/anthropic-sdk-python',
    host: 'github.com/anthropics',
  },
  {
    id: 'openai-sdk',
    name: 'OpenAI Python SDK',
    category: 'SDKs & Frameworks',
    stage: 'Stage 02',
    summary: 'Official async Python library for Responses API, structured parsing, and realtime streams.',
    url: 'https://github.com/openai/openai-python',
    host: 'github.com/openai',
  },
  {
    id: 'mcp-spec',
    name: 'Model Context Protocol Specification',
    category: 'Docs & Specs',
    stage: 'Stage 04',
    summary: 'Open standard defining how agents discover and invoke external tools, prompts, and resources.',
    url: 'https://modelcontextprotocol.io/specification',
    host: 'modelcontextprotocol.io',
  },
  {
    id: 'uv-docs',
    name: 'uv Package & Project Manager',
    category: 'Docs & Specs',
    stage: 'Stage 01',
    summary: 'Fast Python version, virtual environment, and lockfile manager written in Rust by Astral.',
    url: 'https://docs.astral.sh/uv/',
    host: 'docs.astral.sh',
  },
  {
    id: 'langgraph',
    name: 'LangGraph',
    category: 'Open-Source Repos',
    stage: 'Stage 03',
    summary: 'Stateful graph runtime for cyclical agent loops, durable checkpoints, and human interrupts.',
    url: 'https://github.com/langchain-ai/langgraph',
    host: 'github.com/langchain-ai',
  },
  {
    id: 'crewai',
    name: 'CrewAI',
    category: 'Open-Source Repos',
    stage: 'Stage 03',
    summary: 'Python framework for coordinating role-specialized multi-agent workflows and event-driven flows.',
    url: 'https://github.com/crewAIInc/crewAI',
    host: 'github.com/crewAIInc',
  },
  {
    id: 'promptfoo',
    name: 'Promptfoo',
    category: 'Open-Source Repos',
    stage: 'Stage 05',
    summary: 'CLI and CI harness for testing prompts, tool-calling accuracy, red-teaming, and model regressions.',
    url: 'https://github.com/promptfoo/promptfoo',
    host: 'github.com/promptfoo',
  },
  {
    id: 'mcp-python-sdk',
    name: 'MCP Python SDK',
    category: 'Open-Source Repos',
    stage: 'Stage 04',
    summary: 'Reference Python implementation for building FastMCP servers and typed MCP clients.',
    url: 'https://github.com/modelcontextprotocol/python-sdk',
    host: 'github.com/modelcontextprotocol',
  },
  {
    id: 'anthropic-agents-guide',
    name: 'Building Effective Agents',
    category: 'Courses & Guides',
    stage: 'Stage 03',
    summary: 'Architectural field guide on when to use simple composable workflows versus autonomous agent loops.',
    url: 'https://www.anthropic.com/engineering/building-effective-agents',
    host: 'anthropic.com/engineering',
  },
  {
    id: 'fastapi-async-guide',
    name: 'FastAPI Async & Concurrency Guide',
    category: 'Courses & Guides',
    stage: 'Stage 01',
    summary: 'Practical reference on async def endpoints, background tasks, and streaming responses in Python.',
    url: 'https://fastapi.tiangolo.com/async/',
    host: 'fastapi.tiangolo.com',
  },
];
