import { readLessons } from "../js/kit";

const S = (label: string, url: string) => ({ label, url });
const ex = (label: string, path: string) => S(`Express: ${label}`, `https://expressjs.com/en/${path}/`);
const mdn = (label: string, path: string) => S(`MDN: ${label}`, `https://developer.mozilla.org/en-US/docs/${path}`);
const node = (label: string, page: string) => S(`Node.js: ${label}`, `https://nodejs.org/api/${page}.html`);
const owasp = (label: string, page: string) => S(`OWASP: ${label}`, `https://cheatsheetseries.owasp.org/cheatsheets/${page}_Cheat_Sheet.html`);

const SOURCES = {
  "ex-hello": ex("Hello world", "starter/hello-world"), "ex-pasang": ex("Installing", "starter/installing"), "ex-static": ex("Serving static files", "starter/static-files"),
  "ex-routing": ex("Routing", "guide/routing"), "ex-pakai": ex("Using middleware", "guide/using-middleware"), "ex-errors": ex("Error handling", "guide/error-handling"), "ex-galat": ex("Error handling", "guide/error-handling"),
  "ex-db": ex("Database integration", "guide/database-integration"), "ex-aman": ex("Security best practices", "advanced/best-practice-security"), "ex-security": ex("Security best practices", "advanced/best-practice-security"), "ex-tutup": ex("Health checks and graceful shutdown", "advanced/healthcheck-graceful-shutdown"),
  "api-req": ex("Request", "5x/api/request"), "api-res": ex("Response", "5x/api/response"), "mw-multer": ex("Multer", "resources/middleware/multer"),
  "mdn-fetch": mdn("Using the Fetch API", "Web/API/Fetch_API/Using_Fetch"), "mdn-status": mdn("HTTP response status codes", "Web/HTTP/Reference/Status"), "mdn-metode": mdn("HTTP request methods", "Web/HTTP/Reference/Methods"),
  "mdn-cache": mdn("HTTP caching", "Web/HTTP/Guides/Caching"), "mdn-form": mdn("The form element", "Web/HTML/Reference/Elements/form"), "mdn-formdata": mdn("FormData", "Web/API/FormData"),
  "mdn-validation": mdn("Client-side form validation", "Learn_web_development/Extensions/Forms/Form_validation"), "mdn-abort": mdn("AbortController", "Web/API/AbortController"),
  "mdn-cookie": mdn("Using HTTP cookies", "Web/HTTP/Guides/Cookies"), "mdn-sse": mdn("Server-sent events", "Web/API/Server-sent_events/Using_server-sent_events"), "mdn-idempoten": mdn("Idempotent", "Glossary/Idempotent"),
  "nd-env": node("Environment variables", "environment_variables"), "nd-sqlite": node("SQLite", "sqlite"), "nd-crypto": node("Crypto", "crypto"), "nd-test": node("Test runner", "test"),
  "owasp-password": owasp("Password Storage", "Password_Storage"), "owasp-auth": owasp("Authentication", "Authentication"), "owasp-authz": owasp("Authorization", "Authorization"),
  "owasp-idor": owasp("Insecure Direct Object Reference Prevention", "Insecure_Direct_Object_Reference_Prevention"), "owasp-session": owasp("Session Management", "Session_Management"), "owasp-upload": owasp("File Upload", "File_Upload"),
  "zod-basics": S("Zod: Basic usage", "https://zod.dev/basics"), "zod-api": S("Zod: Defining schemas", "https://zod.dev/api"), "zod-errors": S("Zod: Customizing errors", "https://zod.dev/error-customization"),
  helmet: S("Helmet", "https://helmet.js.org/"), docker: S("Docker: Building best practices", "https://docs.docker.com/build/building/best-practices/"),
  supertest: S("Supertest", "https://github.com/forwardemail/supertest"), "ex-ws": S("Socket.IO: Server initialization", "https://socket.io/docs/v4/server-initialization/"),
  mysql2: S("MySQL2 documentation", "https://sidorares.github.io/node-mysql2/docs"),
};

const files = import.meta.glob<string>("./*.md", { query: "?raw", import: "default", eager: true });
/** Nama file menentukan urutan belajar. */
export const fullstackNodeLessons = Object.keys(files).sort().flatMap((name) => readLessons(files[name], { track: "fullstack", lang: "javascript", level: /0[1-3]/.test(name) ? "beginner" : "intermediate", category: "fullstack-node" }, SOURCES));
