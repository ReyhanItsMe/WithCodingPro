import { readLessons } from "../js/kit";

const S = (label: string, url: string) => ({ label, url });

const SOURCES = {
  "ai-openai": S("OpenAI: Text generation", "https://developers.openai.com/api/docs/guides/text"),
  "ai-claude": S("Claude: Messages API", "https://platform.claude.com/docs/en/api/messages"),
  "ai-owasp": S("OWASP: Top 10 for LLM applications", "https://genai.owasp.org/llm-top-10/"),
};

const files = import.meta.glob<string>("./*.md", { query: "?raw", import: "default", eager: true });
export const aiChatbotLessons = Object.keys(files).sort().flatMap((name) => readLessons(files[name], { track: "ai", lang: "javascript", level: "beginner", category: "ai-chatbot" }, SOURCES));
