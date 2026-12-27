import { readLessons } from "../js/kit";

const S = (label: string, url: string) => ({ label, url });

const SOURCES = {
  "ai-owasp": S("OWASP: Top 10 for LLM applications", "https://genai.owasp.org/llm-top-10/"),
  "ag-agen": S("Anthropic: Building effective agents", "https://www.anthropic.com/research/building-effective-agents"),
  "ag-mcp": S("MCP: Introduction", "https://modelcontextprotocol.io/docs/2026-07-28/getting-started/intro"),
  "ve-agents": S("AGENTS.md", "https://agents.md/"),
};

const files = import.meta.glob<string>("./*.md", { query: "?raw", import: "default", eager: true });
export const agenticAiLessons = Object.keys(files).sort().flatMap((name) => readLessons(files[name], { track: "ai", lang: "javascript", level: "beginner", category: "agentic-ai" }, SOURCES));
