import type { Lang, Track } from "../../../src/lib/types";
import { readLessons } from "../js/kit";

const S = (label: string, url: string) => ({ label, url });
const mdn = (label: string, path: string) => S(`MDN: ${label}`, `https://developer.mozilla.org/en-US/docs/${path}`);
const php = (label: string, page: string) => S(`PHP: ${label}`, `https://www.php.net/manual/en/${page}.php`);
const mysql = (label: string, page: string) => S(`MySQL 8.4: ${label}`, `https://dev.mysql.com/doc/refman/8.4/en/${page}.html`);
const laravel = (label: string, page: string) => S(`Laravel 13: ${label}`, `https://laravel.com/docs/13.x/${page}`);
const react = (label: string, path: string) => S(`React: ${label}`, `https://react.dev/${path}`);
const tailwind = (label: string, page: string) => S(`Tailwind CSS: ${label}`, `https://tailwindcss.com/docs/${page}`);
const node = (label: string, page: string) => S(`Node.js: ${label}`, `https://nodejs.org/api/${page}.html`);
const express = (label: string, path: string) => S(`Express: ${label}`, `https://expressjs.com/en/${path}`);
const book = (label: string, page: string) => S(`The Rust Book: ${label}`, `https://doc.rust-lang.org/book/${page}.html`);
const owasp = (label: string, page: string) => S(`OWASP: ${label}`, `https://cheatsheetseries.owasp.org/cheatsheets/${page}_Cheat_Sheet.html`);

const SOURCES = {
  "tw-utility": tailwind("Styling with utility classes", "styling-with-utility-classes"), "tw-install": tailwind("Installing with Vite", "installation/using-vite"), "tw-responsive": tailwind("Responsive design", "responsive-design"),
  "tw-states": tailwind("Hover, focus, and other states", "hover-focus-and-other-states"), "tw-theme": tailwind("Theme variables", "theme"), "tw-dark": tailwind("Dark mode", "dark-mode"), "tw-detect": tailwind("Detecting classes in source files", "detecting-classes-in-source-files"),
  "rx-learn": react("Quick Start", "learn"), "rx-jsx": react("Writing Markup with JSX", "learn/writing-markup-with-jsx"), "rx-props": react("Passing Props to a Component", "learn/passing-props-to-a-component"), "rx-state": react("State: A Component's Memory", "learn/state-a-components-memory"),
  "rx-lists": react("Rendering Lists", "learn/rendering-lists"), "rx-form": react("Updating Arrays in State", "learn/updating-arrays-in-state"), "rx-effect": react("Synchronizing with Effects", "learn/synchronizing-with-effects"), "rx-create": S("Vite: Getting Started", "https://vite.dev/guide/"),
  "mdn-dom": mdn("Document Object Model", "Web/API/Document_Object_Model"), "mdn-text": mdn("textContent", "Web/API/Node/textContent"), "mdn-fetch": mdn("Using the Fetch API", "Web/API/Fetch_API/Using_Fetch"), "mdn-replace": mdn("replaceChildren()", "Web/API/Element/replaceChildren"), "mdn-status": mdn("HTTP response status codes", "Web/HTTP/Reference/Status"), "webdev-inp": S("web.dev: Web Vitals", "https://web.dev/articles/vitals"),
  "nd-learn": S("Node.js: Introduction", "https://nodejs.org/en/learn/getting-started/introduction-to-nodejs"), "nd-esm": node("ECMAScript modules", "esm"), "nd-fs": node("File system", "fs"), "nd-http": node("HTTP", "http"), "nd-cli": node("Command-line API", "cli"), "nd-test": node("Test runner", "test"), "nd-npm": S("npm: package.json", "https://docs.npmjs.com/cli/configuring-npm/package-json"), "nd-releases": S("Node.js: Releases", "https://nodejs.org/en/about/previous-releases"),
  "php-escape": php("htmlspecialchars", "function.htmlspecialchars"), "php-server": php("Built-in web server", "features.commandline.webserver"),
  "pdo-book": php("PDO", "book.pdo"), "pdo-prepare": php("Prepared statements", "pdo.prepared-statements"), "pdo-transaction": php("Transactions", "pdo.transactions"), "pdo-conn": php("PDO connections", "pdo.connections"),
  "my-tutorial": mysql("Tutorial", "tutorial"), "my-create": mysql("CREATE TABLE", "create-table"), "my-types": mysql("Data types", "data-types"), "my-select": mysql("SELECT", "select"), "my-join": mysql("JOIN", "join"), "my-group": mysql("Aggregate functions", "aggregate-functions"), "my-index": mysql("How MySQL uses indexes", "mysql-indexes"), "my-transaction": mysql("START TRANSACTION, COMMIT, ROLLBACK", "commit"), "my-fk": mysql("FOREIGN KEY constraints", "create-table-foreign-keys"), "my-explain": mysql("EXPLAIN output", "explain-output"),
  "owasp-sqli": owasp("SQL Injection Prevention", "SQL_Injection_Prevention"), "owasp-xss": owasp("Cross Site Scripting Prevention", "Cross_Site_Scripting_Prevention"), "owasp-csrf": owasp("Cross-Site Request Forgery Prevention", "Cross-Site_Request_Forgery_Prevention"),
  "lv-install": laravel("Installation", "installation"), "lv-routing": laravel("Routing", "routing"), "lv-controllers": laravel("Controllers", "controllers"), "lv-migrations": laravel("Migrations", "migrations"), "lv-eloquent": laravel("Eloquent", "eloquent"), "lv-validation": laravel("Validation", "validation"), "lv-blade": laravel("Blade", "blade"), "lv-testing": laravel("Testing", "testing"), "lv-releases": laravel("Release notes", "releases"), "lv-http": laravel("HTTP client", "http-client"),
  "ex-routing": express("Routing", "guide/routing.html"), "ex-static": express("Serving static files", "starter/static-files.html"), "ex-errors": express("Error handling", "guide/error-handling.html"), "ex-security": express("Production best practices: security", "advanced/best-practice-security.html"), mysql2: S("MySQL2 documentation", "https://sidorares.github.io/node-mysql2/docs"),
  "go-tour": S("A Tour of Go", "https://go.dev/tour/welcome/1"), "go-http": S("Go: net/http", "https://pkg.go.dev/net/http"), "go-routing": S("Go: Routing enhancements for Go 1.22", "https://go.dev/blog/routing-enhancements"), "go-context": S("Go: Data race detector", "https://go.dev/doc/articles/race_detector"), "go-effective": S("Effective Go", "https://go.dev/doc/effective_go"), "go-test": S("Go: Add a test", "https://go.dev/doc/tutorial/add-a-test"),
  "rs-book": book("Introduction", "ch00-00-introduction"), "rs-vars": book("Variables and mutability", "ch03-01-variables-and-mutability"), "rs-own": book("What is ownership?", "ch04-01-what-is-ownership"), "rs-borrow": book("References and borrowing", "ch04-02-references-and-borrowing"), "rs-struct": book("Structs", "ch05-01-defining-structs"), "rs-enum": book("Enums", "ch06-01-defining-an-enum"), "rs-error": book("Recoverable errors with Result", "ch09-02-recoverable-errors-with-result"), "rs-iter": book("Iterators", "ch13-02-iterators"), "rs-thread": book("Threads", "ch16-01-threads"), "rs-cargo": S("The Cargo Book", "https://doc.rust-lang.org/cargo/"), "rs-test": book("How to write tests", "ch11-01-writing-tests"),
};

/** Nama file sama dengan id kategori. Setiap file berisi satu materi pembuka yang lengkap. */
const FILES: Record<string, [Track["id"], Lang]> = {
  tailwind: ["web", "html"], react: ["frontend", "jsx"], frontend: ["frontend", "javascript"], nodejs: ["backend", "javascript"], database: ["backend", "sql"], "database-php": ["backend", "php"],
  laravel: ["fullstack", "php"], "fullstack-php": ["fullstack", "php"], "fullstack-node": ["fullstack", "javascript"], "laravel-go": ["fullstack", "go"], rust: ["systems", "rust"],
};
const texts = import.meta.glob<string>("./*.md", { query: "?raw", import: "default", eager: true });
export const starterLessons = Object.entries(FILES).flatMap(([category, [track, lang]]) =>
  readLessons(texts[`./${category}.md`], { track, lang, level: "beginner", category, lib: category === "tailwind" ? "tailwind" : undefined }, SOURCES));
