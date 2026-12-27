import type { Lang, Lib, Track } from "../../../src/lib/types";
import { readLessons } from "../js/kit";

const mdn = (label: string, path: string) => S(`MDN: ${label}`, `https://developer.mozilla.org/en-US/docs/${path}`);
const node = (label: string, page: string) => S(`Node.js: ${label}`, `https://nodejs.org/api/${page}.html`);
const laravel = (label: string, page: string) => S(`Laravel 13: ${label}`, `https://laravel.com/docs/13.x/${page}`);
const express = (label: string, path: string) => S(`Express: ${label}`, `https://expressjs.com/en/${path}`);
const S = (label: string, url: string) => ({ label, url });
const cpp = (label: string, page: string) => S(`LearnCpp: ${label}`, `https://www.learncpp.com/cpp-tutorial/${page}/`);

const SOURCES = {
  "mdn-fetch": mdn("Using the Fetch API", "Web/API/Fetch_API/Using_Fetch"),
  "mdn-status": mdn("HTTP response status codes", "Web/HTTP/Reference/Status"),
  "nd-test": node("Test runner", "test"),
  "lv-testing": laravel("Testing", "testing"),
  "lv-releases": laravel("Release notes", "releases"),
  "lv-http": laravel("HTTP client", "http-client"),
  "ex-routing": express("Routing", "guide/routing.html"),
  "ex-static": express("Serving static files", "starter/static-files.html"),
  "ex-errors": express("Error handling", "guide/error-handling.html"),
  "ex-security": express("Production best practices: security", "advanced/best-practice-security.html"),
  mysql2: S("MySQL2 documentation", "https://sidorares.github.io/node-mysql2/docs"),
  "go-tour": S("A Tour of Go", "https://go.dev/tour/welcome/1"),
  "go-http": S("Go: net/http", "https://pkg.go.dev/net/http"),
  "go-routing": S("Go: Routing enhancements for Go 1.22", "https://go.dev/blog/routing-enhancements"),
  "go-context": S("Go: Data race detector", "https://go.dev/doc/articles/race_detector"),
  "go-effective": S("Effective Go", "https://go.dev/doc/effective_go"),
  "go-test": S("Go: Add a test", "https://go.dev/doc/tutorial/add-a-test"),
  "gh-flow": S("GitHub: GitHub flow", "https://docs.github.com/en/get-started/using-github/github-flow"),
  "ai-owasp": S("OWASP: Top 10 for LLM applications", "https://genai.owasp.org/llm-top-10/"),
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
  "in-mdn-program": mdn("Computer programming", "Glossary/Computer_Programming"),
  "in-mdn-web": mdn("How the web works", "Learn_web_development/Getting_started/Web_standards/How_the_web_works"),
  "in-mdn-mulai": mdn("Getting started modules", "Learn_web_development/Getting_started"),
  "cp-struktur": cpp("Structure of a program", "statements-and-the-structure-of-a-program"),
  "cp-vector": cpp("std::vector", "introduction-to-stdvector-and-list-constructors"),
  "cp-ref": cpp("References", "lvalue-references"),
  "cp-kelas": cpp("Classes", "introduction-to-classes"),
  "cp-virtual": cpp("Virtual functions", "virtual-functions"),
  "cp-unik": cpp("std::unique_ptr", "stdunique_ptr"),
  "cp-algo": cpp("Standard library algorithms", "introduction-to-standard-library-algorithms"),
  "cp-ms": S("Microsoft: Modern C++", "https://learn.microsoft.com/en-us/cpp/cpp/welcome-back-to-cpp-modern-cpp"),
  "cp-ms-stl": S("Microsoft: C++ standard library", "https://learn.microsoft.com/en-us/cpp/standard-library/cpp-standard-library-reference"),
  "cp-ms-wadah": S("Microsoft: Containers", "https://learn.microsoft.com/en-us/cpp/standard-library/stl-containers"),
  "cp-ms-pintar": S("Microsoft: Smart pointers", "https://learn.microsoft.com/en-us/cpp/cpp/smart-pointers-modern-cpp"),
  "cp-pedoman": S("C++ Core Guidelines", "https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines"),
  "cp-gcc": S("GCC: Warning options", "https://gcc.gnu.org/onlinedocs/gcc/Warning-Options.html"),
};

/** Nama file sama dengan id kategori. Setiap file berisi satu materi pembuka yang lengkap. */
const FILES: Record<string, [Track["id"], Lang, Lib?]> = {
  "apa-itu-coding": ["web", "text"], cpp: ["systems", "cpp"], "laravel-go": ["fullstack", "go"], cloudflare: ["devops", "javascript"], "fullstack-node": ["fullstack", "javascript"], "vibe-engineering": ["ai", "javascript"],
};
const texts = import.meta.glob<string>("./*.md", { query: "?raw", import: "default", eager: true });
export const starterLessons = Object.entries(FILES).flatMap(([category, [track, lang, lib]]) =>
  readLessons(texts[`./${category}.md`], { track, lang, level: "beginner", category, lib }, SOURCES));
