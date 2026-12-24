import type { Lang, Track } from "../../../src/lib/types";
import { readLessons } from "../js/kit";

const S = (label: string, url: string) => ({ label, url });
const mdn = (label: string, path: string) => S(`MDN: ${label}`, `https://developer.mozilla.org/en-US/docs/${path}`);
const php = (label: string, page: string) => S(`PHP: ${label}`, `https://www.php.net/manual/en/${page}.php`);
const mysql = (label: string, page: string) => S(`MySQL 8.4: ${label}`, `https://dev.mysql.com/doc/refman/8.4/en/${page}.html`);
const laravel = (label: string, page: string) => S(`Laravel 13: ${label}`, `https://laravel.com/docs/13.x/${page}`);
const node = (label: string, page: string) => S(`Node.js: ${label}`, `https://nodejs.org/api/${page}.html`);
const express = (label: string, path: string) => S(`Express: ${label}`, `https://expressjs.com/en/${path}`);
const book = (label: string, page: string) => S(`The Rust Book: ${label}`, `https://doc.rust-lang.org/book/${page}.html`);
const owasp = (label: string, page: string) => S(`OWASP: ${label}`, `https://cheatsheetseries.owasp.org/cheatsheets/${page}_Cheat_Sheet.html`);

const SOURCES = {
  "mdn-dom": mdn("Document Object Model", "Web/API/Document_Object_Model"), "mdn-text": mdn("textContent", "Web/API/Node/textContent"), "mdn-fetch": mdn("Using the Fetch API", "Web/API/Fetch_API/Using_Fetch"), "mdn-replace": mdn("replaceChildren()", "Web/API/Element/replaceChildren"), "mdn-status": mdn("HTTP response status codes", "Web/HTTP/Reference/Status"), "webdev-inp": S("web.dev: Web Vitals", "https://web.dev/articles/vitals"),
  "nd-learn": S("Node.js: Introduction", "https://nodejs.org/en/learn/getting-started/introduction-to-nodejs"), "nd-esm": node("ECMAScript modules", "esm"), "nd-fs": node("File system", "fs"), "nd-http": node("HTTP", "http"), "nd-cli": node("Command-line API", "cli"), "nd-test": node("Test runner", "test"), "nd-npm": S("npm: package.json", "https://docs.npmjs.com/cli/configuring-npm/package-json"), "nd-releases": S("Node.js: Releases", "https://nodejs.org/en/about/previous-releases"),
  "pdo-prepare": php("Prepared statements", "pdo.prepared-statements"), "php-server": php("Built-in web server", "features.commandline.webserver"), "my-tutorial": mysql("Tutorial", "tutorial"), "owasp-xss": owasp("Cross Site Scripting Prevention", "Cross_Site_Scripting_Prevention"), "owasp-csrf": owasp("Cross-Site Request Forgery Prevention", "Cross-Site_Request_Forgery_Prevention"),
  "lv-install": laravel("Installation", "installation"), "lv-routing": laravel("Routing", "routing"), "lv-controllers": laravel("Controllers", "controllers"), "lv-migrations": laravel("Migrations", "migrations"), "lv-eloquent": laravel("Eloquent", "eloquent"), "lv-validation": laravel("Validation", "validation"), "lv-blade": laravel("Blade", "blade"), "lv-testing": laravel("Testing", "testing"), "lv-releases": laravel("Release notes", "releases"), "lv-http": laravel("HTTP client", "http-client"),
  "ex-routing": express("Routing", "guide/routing.html"), "ex-static": express("Serving static files", "starter/static-files.html"), "ex-errors": express("Error handling", "guide/error-handling.html"), "ex-security": express("Production best practices: security", "advanced/best-practice-security.html"), mysql2: S("MySQL2 documentation", "https://sidorares.github.io/node-mysql2/docs"),
  "go-tour": S("A Tour of Go", "https://go.dev/tour/welcome/1"), "go-http": S("Go: net/http", "https://pkg.go.dev/net/http"), "go-routing": S("Go: Routing enhancements for Go 1.22", "https://go.dev/blog/routing-enhancements"), "go-context": S("Go: Data race detector", "https://go.dev/doc/articles/race_detector"), "go-effective": S("Effective Go", "https://go.dev/doc/effective_go"), "go-test": S("Go: Add a test", "https://go.dev/doc/tutorial/add-a-test"),
  "rs-book": book("Introduction", "ch00-00-introduction"), "rs-vars": book("Variables and mutability", "ch03-01-variables-and-mutability"), "rs-own": book("What is ownership?", "ch04-01-what-is-ownership"), "rs-borrow": book("References and borrowing", "ch04-02-references-and-borrowing"), "rs-struct": book("Structs", "ch05-01-defining-structs"), "rs-enum": book("Enums", "ch06-01-defining-an-enum"), "rs-error": book("Recoverable errors with Result", "ch09-02-recoverable-errors-with-result"), "rs-iter": book("Iterators", "ch13-02-iterators"), "rs-thread": book("Threads", "ch16-01-threads"), "rs-cargo": S("The Cargo Book", "https://doc.rust-lang.org/cargo/"), "rs-test": book("How to write tests", "ch11-01-writing-tests"),
  "git-book": S("Pro Git", "https://git-scm.com/book/en/v2"),
  "git-docs": S("Git: Reference", "https://git-scm.com/docs"),
  "git-switch": S("Git: git switch", "https://git-scm.com/docs/git-switch"),
  "git-restore": S("Git: git restore", "https://git-scm.com/docs/git-restore"),
  "git-ignore": S("Git: gitignore", "https://git-scm.com/docs/gitignore"),
  "gh-flow": S("GitHub: GitHub flow", "https://docs.github.com/en/get-started/using-github/github-flow"),
  "gh-ssh": S("GitHub: Connecting with SSH", "https://docs.github.com/en/authentication/connecting-to-github-with-ssh"),
  "gh-secret": S("GitHub: Removing sensitive data", "https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository"),
  "cl-ubuntu": S("Ubuntu: Command line for beginners", "https://ubuntu.com/tutorials/command-line-for-beginners"),
  "cl-ps": S("Microsoft: PowerShell 101", "https://learn.microsoft.com/en-us/powershell/scripting/learn/ps101/01-getting-started"),
  "cl-cmd": S("Microsoft: Windows commands", "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/windows-commands"),
  "cl-winget": S("Microsoft: WinGet", "https://learn.microsoft.com/en-us/windows/package-manager/winget/"),
  "cl-wsl": S("Microsoft: Install WSL", "https://learn.microsoft.com/en-us/windows/wsl/install"),
  "cl-termux": S("Termux", "https://github.com/termux/termux-app"),
  "cl-termux-pkg": S("Termux: Package management", "https://wiki.termux.dev/wiki/Package_Management"),
  "ai-ollama": S("Ollama: Chat API", "https://docs.ollama.com/api/chat"),
  "ai-openai": S("OpenAI: Text generation", "https://developers.openai.com/api/docs/guides/text"),
  "ai-gemini": S("Google Gemini: Text generation", "https://aistudio.google.com/docs/text-generation"),
  "ai-claude": S("Claude: Messages API", "https://platform.claude.com/docs/en/api/messages"),
  "ai-owasp": S("OWASP: Top 10 for LLM applications", "https://genai.owasp.org/llm-top-10/"),
  "ag-agen": S("Anthropic: Building effective agents", "https://www.anthropic.com/research/building-effective-agents"),
  "ag-mcp": S("MCP: Introduction", "https://modelcontextprotocol.io/docs/2026-07-28/getting-started/intro"),
  "ag-spec": S("MCP: Specification", "https://modelcontextprotocol.io/specification/2026-07-28"),
  "ve-simon": S("Simon Willison: Vibe engineering", "https://simonwillison.net/2025/Oct/7/vibe-engineering/"),
  "ve-agents": S("AGENTS.md", "https://agents.md/"),
  "ve-copilot": S("GitHub Copilot: Best practices", "https://docs.github.com/en/copilot/get-started/best-practices"),
  "cf-cara": S("Cloudflare: How it works", "https://developers.cloudflare.com/fundamentals/concepts/how-cloudflare-works/"),
  "cf-dns": S("Cloudflare: Proxy status", "https://developers.cloudflare.com/dns/proxy-status/"),
  "cf-ssl": S("Cloudflare: Encryption modes", "https://developers.cloudflare.com/ssl/origin-configuration/ssl-modes/"),
  "cf-cache": S("Cloudflare: Default cache behavior", "https://developers.cloudflare.com/cache/concepts/default-cache-behavior/"),
  "cf-rate": S("Cloudflare: Rate limiting rules", "https://developers.cloudflare.com/waf/rate-limiting-rules/"),
  "cf-turnstile": S("Cloudflare: Turnstile validation", "https://developers.cloudflare.com/turnstile/get-started/server-side-validation/"),
  "cf-workers": S("Cloudflare: Workers guide", "https://developers.cloudflare.com/workers/get-started/guide/"),
  "cf-assets": S("Cloudflare: Static assets", "https://developers.cloudflare.com/workers/static-assets/"),
  "cf-limits": S("Cloudflare: Workers limits", "https://developers.cloudflare.com/workers/platform/limits/"),
  "cf-secrets": S("Cloudflare: Secrets", "https://developers.cloudflare.com/workers/configuration/secrets/"),
  "cf-tunnel": S("Cloudflare: Tunnel", "https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/"),
};

/** Nama file sama dengan id kategori. Setiap file berisi satu materi pembuka yang lengkap. */
const FILES: Record<string, [Track["id"], Lang]> = {
  laravel: ["fullstack", "php"], "fullstack-php": ["fullstack", "php"], "fullstack-node": ["fullstack", "javascript"], "laravel-go": ["fullstack", "go"], rust: ["systems", "rust"],
  cli: ["systems", "bash"], git: ["devops", "bash"], cloudflare: ["devops", "javascript"], "ai-chatbot": ["ai", "javascript"], "agentic-ai": ["ai", "javascript"], "vibe-engineering": ["ai", "javascript"],
};
const texts = import.meta.glob<string>("./*.md", { query: "?raw", import: "default", eager: true });
export const starterLessons = Object.entries(FILES).flatMap(([category, [track, lang]]) =>
  readLessons(texts[`./${category}.md`], { track, lang, level: "beginner", category }, SOURCES));
