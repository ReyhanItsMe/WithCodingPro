import type { Lang, Lib, Track } from "../../../src/lib/types";
import { readLessons } from "../js/kit";

const S = (label: string, url: string) => ({ label, url });
const mdn = (label: string, path: string) => S(`MDN: ${label}`, `https://developer.mozilla.org/en-US/docs/${path}`);
const php = (label: string, page: string) => S(`PHP: ${label}`, `https://www.php.net/manual/en/${page}.php`);
const mysql = (label: string, page: string) => S(`MySQL 8.4: ${label}`, `https://dev.mysql.com/doc/refman/8.4/en/${page}.html`);
const laravel = (label: string, page: string) => S(`Laravel 13: ${label}`, `https://laravel.com/docs/13.x/${page}`);
const node = (label: string, page: string) => S(`Node.js: ${label}`, `https://nodejs.org/api/${page}.html`);
const express = (label: string, path: string) => S(`Express: ${label}`, `https://expressjs.com/en/${path}`);
const next = (label: string, page: string) => S(`Next.js: ${label}`, `https://nextjs.org/docs/app/getting-started/${page}`);
const cpp = (label: string, page: string) => S(`LearnCpp: ${label}`, `https://www.learncpp.com/cpp-tutorial/${page}/`);
const book = (label: string, page: string) => S(`The Rust Book: ${label}`, `https://doc.rust-lang.org/book/${page}.html`);
const owasp = (label: string, page: string) => S(`OWASP: ${label}`, `https://cheatsheetseries.owasp.org/cheatsheets/${page}_Cheat_Sheet.html`);

const SOURCES = {
  "mdn-dom": mdn("Document Object Model", "Web/API/Document_Object_Model"), "mdn-text": mdn("textContent", "Web/API/Node/textContent"), "mdn-fetch": mdn("Using the Fetch API", "Web/API/Fetch_API/Using_Fetch"), "mdn-replace": mdn("replaceChildren()", "Web/API/Element/replaceChildren"), "mdn-status": mdn("HTTP response status codes", "Web/HTTP/Reference/Status"), "webdev-inp": S("web.dev: Web Vitals", "https://web.dev/articles/vitals"),
  "nd-learn": S("Node.js: Introduction", "https://nodejs.org/en/learn/getting-started/introduction-to-nodejs"), "nd-esm": node("ECMAScript modules", "esm"), "nd-fs": node("File system", "fs"), "nd-http": node("HTTP", "http"), "nd-cli": node("Command-line API", "cli"), "nd-test": node("Test runner", "test"), "nd-npm": S("npm: package.json", "https://docs.npmjs.com/cli/configuring-npm/package-json"), "nd-releases": S("Node.js: Releases", "https://nodejs.org/en/about/previous-releases"),
  "pdo-prepare": php("Prepared statements", "pdo.prepared-statements"), "php-server": php("Built-in web server", "features.commandline.webserver"), "my-tutorial": mysql("Tutorial", "tutorial"), "owasp-xss": owasp("Cross Site Scripting Prevention", "Cross_Site_Scripting_Prevention"), "owasp-csrf": owasp("Cross-Site Request Forgery Prevention", "Cross-Site_Request_Forgery_Prevention"),
  "lv-install": laravel("Installation", "installation"), "lv-routing": laravel("Routing", "routing"), "lv-controllers": laravel("Controllers", "controllers"), "lv-migrations": laravel("Migrations", "migrations"), "lv-eloquent": laravel("Eloquent", "eloquent"), "lv-validation": laravel("Validation", "validation"), "lv-blade": laravel("Blade", "blade"), "lv-testing": laravel("Testing", "testing"), "lv-releases": laravel("Release notes", "releases"), "lv-http": laravel("HTTP client", "http-client"), "lv-env": laravel("Configuration", "configuration"), "lv-queries": laravel("Query Builder", "queries"), "lv-pagination": laravel("Pagination", "pagination"), "lv-collections": laravel("Collections", "collections"), "lv-csrf": laravel("CSRF Protection", "csrf"), "lv-seeding": laravel("Seeding", "seeding"), "lv-factories": laravel("Factories", "eloquent-factories"), "lv-filesystem": laravel("File Storage", "filesystem"), "lv-artisan": laravel("Artisan Console", "artisan"), "lv-responses": laravel("Responses", "responses"), "lv-resources": laravel("API Resources", "eloquent-resources"), "lv-auth": laravel("Authentication", "authentication"),
  "ex-routing": express("Routing", "guide/routing.html"), "ex-static": express("Serving static files", "starter/static-files.html"), "ex-errors": express("Error handling", "guide/error-handling.html"), "ex-security": express("Production best practices: security", "advanced/best-practice-security.html"), mysql2: S("MySQL2 documentation", "https://sidorares.github.io/node-mysql2/docs"),
  "go-tour": S("A Tour of Go", "https://go.dev/tour/welcome/1"), "go-http": S("Go: net/http", "https://pkg.go.dev/net/http"), "go-routing": S("Go: Routing enhancements for Go 1.22", "https://go.dev/blog/routing-enhancements"), "go-context": S("Go: Data race detector", "https://go.dev/doc/articles/race_detector"), "go-effective": S("Effective Go", "https://go.dev/doc/effective_go"), "go-test": S("Go: Add a test", "https://go.dev/doc/tutorial/add-a-test"),
  "rs-book": book("Introduction", "ch00-00-introduction"), "rs-vars": book("Variables and mutability", "ch03-01-variables-and-mutability"), "rs-own": book("What is ownership?", "ch04-01-what-is-ownership"), "rs-borrow": book("References and borrowing", "ch04-02-references-and-borrowing"), "rs-struct": book("Structs", "ch05-01-defining-structs"), "rs-enum": book("Enums", "ch06-01-defining-an-enum"), "rs-error": book("Recoverable errors with Result", "ch09-02-recoverable-errors-with-result"), "rs-iter": book("Iterators", "ch13-02-iterators"), "rs-thread": book("Threads", "ch16-01-threads"), "rs-cargo": S("The Cargo Book", "https://doc.rust-lang.org/cargo/"), "rs-test": book("How to write tests", "ch11-01-writing-tests"),
  "rs-string": book("String", "ch08-02-strings"), "rs-vec": book("Vec", "ch08-01-vectors"), "rs-panic": book("To panic! or not to panic!", "ch09-03-to-panic-or-not-to-panic"), "rs-generic": book("Generic data types", "ch10-01-syntax"), "rs-trait": book("Traits", "ch10-02-traits"), "rs-lifetime": book("Lifetime syntax", "ch10-03-lifetime-syntax"), "rs-closure": book("Closures", "ch13-01-closures"), "rs-box": book("Box<T>", "ch15-01-box"), "rs-dalam": book("Interior mutability", "ch15-05-interior-mutability"), "rs-async": book("Futures and syntax", "ch17-01-futures-and-syntax"),
  "rs-tipe": book("Data types", "ch03-02-data-types"), "rs-irisan": book("Slices", "ch04-03-slices"), "rs-paket": book("Packages and crates", "ch07-01-packages-and-crates"), "rs-modul": book("Defining modules", "ch07-02-defining-modules-to-control-scope-and-privacy"), "rs-hashmap": book("Hash maps", "ch08-03-hash-maps"), "rs-panik": book("Unrecoverable errors with panic", "ch09-01-unrecoverable-errors-with-panic"), "rs-iflet": book("Concise control flow with if let", "ch06-03-if-let"), "rs-pola": book("All the places for patterns", "ch18-01-all-the-places-for-patterns"), "rs-cli": book("Accepting command line arguments", "ch12-01-accepting-command-line-arguments"), "rs-deref": book("Deref", "ch15-02-deref"), "rs-drop": book("Drop", "ch15-03-drop"), "rs-channel": book("Message passing", "ch16-02-message-passing"), "rs-mutex": book("Shared-state concurrency", "ch16-03-shared-state"),
  "gh-flow": S("GitHub: GitHub flow", "https://docs.github.com/en/get-started/using-github/github-flow"),
  "ai-ollama": S("Ollama: Chat API", "https://docs.ollama.com/api/chat"),
  "ai-openai": S("OpenAI: Text generation", "https://developers.openai.com/api/docs/guides/text"),
  "ai-gemini": S("Google Gemini: Text generation", "https://aistudio.google.com/docs/text-generation"),
  "ai-claude": S("Claude: Messages API", "https://platform.claude.com/docs/en/api/messages"),
  "ai-owasp": S("OWASP: Top 10 for LLM applications", "https://genai.owasp.org/llm-top-10/"),
  "ag-agen": S("Anthropic: Building effective agents", "https://www.anthropic.com/research/building-effective-agents"),
  "md-panduan": S("GitHub: Basic writing and formatting syntax", "https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax"),
  "md-readme": S("CommonMark Help", "https://commonmark.org/help/"),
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
  "in-mdn-program": mdn("Computer programming", "Glossary/Computer_Programming"),
  "in-mdn-web": mdn("How the web works", "Learn_web_development/Getting_started/Web_standards/How_the_web_works"),
  "in-mdn-mulai": mdn("Getting started modules", "Learn_web_development/Getting_started"),
  "nx-pasang": next("Installation", "installation"),
  "nx-halaman": next("Layouts and pages", "layouts-and-pages"),
  "nx-sc": next("Server and client components", "server-and-client-components"),
  "nx-data": next("Fetching data", "fetching-data"),
  "nx-ubah": next("Mutating data", "mutating-data"),
  "nx-cache": next("Caching", "caching"),
  "nx-segar": next("Revalidating", "revalidating"),
  "nx-rute": next("Route handlers", "route-handlers"),
  "nx-galat": next("Error handling", "error-handling"),
  "nx-meta": next("Metadata", "metadata-and-og-images"),
  "nx-stream": S("Next.js: Streaming", "https://nextjs.org/docs/app/guides/streaming"),
  "nx-grup": S("Next.js: Route groups", "https://nextjs.org/docs/app/api-reference/file-conventions/route-groups"), "nx-konvensi": S("Next.js: File conventions", "https://nextjs.org/docs/app/api-reference/file-conventions/page"), "nx-dinamis": S("Next.js: Dynamic routes", "https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes"), "nx-proxy": next("Proxy", "proxy"), "nx-paralel": S("Next.js: Parallel routes", "https://nextjs.org/docs/app/api-reference/file-conventions/parallel-routes"), "nx-intersepsi": S("Next.js: Intercepting routes", "https://nextjs.org/docs/app/api-reference/file-conventions/intercepting-routes"), "nx-gambar": S("Next.js: Images", "https://nextjs.org/docs/app/getting-started/images"), "nx-font": next("Fonts", "fonts"), "nx-peta": S("Next.js: sitemap.xml", "https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap"), "nx-cookie": S("Next.js: cookies", "https://nextjs.org/docs/app/api-reference/functions/cookies"), "nx-optimis": S("React: useOptimistic", "https://react.dev/reference/react/useOptimistic"),
  "nx-rilis": next("Deploying", "deploying"),
  "nx-aman": S("Next.js: Data security", "https://nextjs.org/docs/app/guides/data-security"),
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
  "dk-mulai": S("Docker: Get started", "https://docs.docker.com/get-started/"),
  "dk-dockerfile": S("Docker: Dockerfile concepts", "https://docs.docker.com/build/concepts/dockerfile/"),
  "dk-compose": S("Docker Compose documentation", "https://docs.docker.com/compose/"),
  "dk-container": S("Docker: What is a container?", "https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/"), "dk-volumes": S("Docker: Volumes", "https://docs.docker.com/storage/volumes/"), "dk-network": S("Docker: Networking overview", "https://docs.docker.com/network/"), "dk-multi": S("Docker: Multi-stage builds", "https://docs.docker.com/build/building/multi-stage/"), "dk-cache": S("Docker: Build cache", "https://docs.docker.com/build/cache/"), "dk-best": S("Docker: Dockerfile best practices", "https://docs.docker.com/build/building/best-practices/"),
  "py-tutorial": S("Python: Tutorial", "https://docs.python.org/3/tutorial/"),
  "py-data": S("Python: Data structures", "https://docs.python.org/3/tutorial/datastructures.html"),
  "py-fungsi": S("Python: Built-in functions", "https://docs.python.org/3/library/functions.html"),
  "py-intro": S("Python: An Informal Introduction", "https://docs.python.org/3/tutorial/introduction.html"), "py-control": S("Python: More on Control Flow", "https://docs.python.org/3/tutorial/controlflow.html"), "py-modules": S("Python: Modules", "https://docs.python.org/3/tutorial/modules.html"), "py-io": S("Python: Input and Output", "https://docs.python.org/3/tutorial/inputoutput.html"), "py-errors": S("Python: Errors and Exceptions", "https://docs.python.org/3/tutorial/errors.html"), "py-classes": S("Python: Classes", "https://docs.python.org/3/tutorial/classes.html"), "py-stdlib": S("Python: Brief tour of the standard library", "https://docs.python.org/3/tutorial/stdlib.html"), "py-pathlib": S("Python: pathlib", "https://docs.python.org/3/library/pathlib.html"), "py-json": S("Python: json", "https://docs.python.org/3/library/json.html"), "py-typing": S("Python: typing", "https://docs.python.org/3/library/typing.html"), "py-collections": S("Python: collections", "https://docs.python.org/3/library/collections.html"), "py-random": S("Python: random", "https://docs.python.org/3/library/random.html"), "py-venv": S("Python: venv", "https://docs.python.org/3/library/venv.html"),
};

/** Nama file sama dengan id kategori. Setiap file berisi satu materi pembuka yang lengkap. */
const FILES: Record<string, [Track["id"], Lang, Lib?]> = {
  "apa-itu-coding": ["web", "text"], nextjs: ["fullstack", "tsx"], cpp: ["systems", "cpp"],
  laravel: ["fullstack", "php"], "fullstack-node": ["fullstack", "javascript"], "laravel-go": ["fullstack", "go"], rust: ["systems", "rust"],
  cloudflare: ["devops", "javascript"], docker: ["devops", "dockerfile"], python: ["systems", "python"], "ai-chatbot": ["ai", "javascript"], "agentic-ai": ["ai", "javascript"], "markdown": ["web", "text"], "vibe-engineering": ["ai", "javascript"],
};
const texts = import.meta.glob<string>("./*.md", { query: "?raw", import: "default", eager: true });
export const starterLessons = Object.entries(FILES).flatMap(([category, [track, lang, lib]]) =>
  readLessons(texts[`./${category}.md`], { track, lang, level: "beginner", category, lib }, SOURCES));
