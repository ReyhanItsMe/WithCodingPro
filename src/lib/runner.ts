import { t } from "./i18n";
import { FRAME_SANDBOX, frameDoc } from "./preview";
import type { Check, Exercise } from "./types";

export interface RunResult {
  logs: string[];
  values: { ok: boolean; got: string }[];
  error?: string;
  timedOut?: boolean;
}
export interface CheckResult {
  label: string;
  ok: boolean;
  detail?: string;
}
export interface Evaluation {
  passed: boolean;
  checks: CheckResult[];
  logs: string[];
  error?: string;
}

type ExprCheck = Extract<Check, { kind: "expr" }>;
const MAX_LOGS = 200;
export const TIMEOUT_MS = 2000;

/** Layanan tiruan, karena aplikasi ini berjalan tanpa internet. */
const FAKE_FETCH = `
const __menu = [{ id: 1, nama: "Kopi", harga: 18000 }, { id: 2, nama: "Teh", harga: 10000 }, { id: 3, nama: "Roti", harga: 12000 }];
const __fetch = (input, { method = "GET", body, signal } = {}) => new Promise((resolve, reject) => {
  const url = String(input?.url ?? input);
  const stop = () => reject(signal.reason);
  if (signal?.aborted) return stop();
  signal?.addEventListener("abort", stop);
  __later(() => {
    const reply = (status, data) => resolve(new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } }));
    const [path] = url.split("?");
    const id = /^\\/api\\/menu\\/(\\d+)$/.exec(path)?.[1];
    if (path === "/api/menu" && method === "POST") reply(201, { id: 4, ...JSON.parse(body) });
    else if (path === "/api/menu" || path === "/api/lambat") reply(200, __menu);
    else if (id) { const found = __menu.find((x) => x.id === Number(id)); reply(found ? 200 : 404, found ?? { pesan: "Tidak ditemukan" }); }
    else if (path === "/api/rusak") reply(500, { pesan: "Server bermasalah" });
    else reject(new TypeError("Failed to fetch"));
  }, url.startsWith("/api/lambat") ? 400 : 20);
});
`;

/** Bagian khusus halaman: penyimpanan sementara, pengaman perulangan, dan pencegah pindah halaman. */
const DOM_PRELUDE = `
const __store = () => { const m = new Map(); return { getItem: (k) => m.get(String(k)) ?? null, setItem: (k, v) => void m.set(String(k), String(v)), removeItem: (k) => void m.delete(String(k)), clear: () => m.clear(), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } }; };
__set("localStorage", __store());
__set("sessionStorage", __store());
let __began = 0;
const __tick = () => {
  const now = Date.now();
  if (!__began) { __began = now; __later(() => { __began = 0; }); }
  if (now - __began > 1500) throw new Error("Perulangan terlalu lama, lalu dihentikan");
};
self.addEventListener("click", (e) => { const a = e.target.closest?.("a[href]"); if (a && !a.getAttribute("href").startsWith("#")) e.preventDefault(); });
self.addEventListener("submit", (e) => { if ((e.submitter?.formMethod || e.target.method) !== "dialog") e.preventDefault(); });
if (self.ResizeObserver) new ResizeObserver(() => __post({ height: Math.ceil(document.documentElement.getBoundingClientRect().height) })).observe(document.documentElement);
`;

/**
 * Menyusun program untuk worker, atau untuk iframe jika `dom` bernilai true. Kode pengguna ditempel
 * langsung (bukan lewat eval), sehingga CSP aplikasi tidak perlu mengizinkan 'unsafe-eval'.
 */
export function buildProgram(code: string, exprs: ExprCheck[] = [], dom = false): { source: string; offset: number } {
  const prelude = `
const __post = ${dom ? `(m) => parent.postMessage(m, "*")` : "self.postMessage.bind(self)"};
const __later = self.setTimeout?.bind(self);
const __set = (k, value) => { try { Object.defineProperty(self, k, { value, writable: true, configurable: true }); } catch {} };
for (const k of ["XMLHttpRequest", "WebSocket", "EventSource", "importScripts", "indexedDB", "caches", "Worker", "ipc", "__TAURI_INTERNALS__", "__TAURI__"]) if (k in self) __set(k, undefined);
const __show = (v, deep = 0, seen = []) => {
  if (typeof v === "string") return deep ? JSON.stringify(v) : v;
  if (typeof v === "bigint") return v + "n";
  if (Object.is(v, -0)) return "-0";
  if (typeof v === "function") return (/^class\\b/.test(Function.prototype.toString.call(v)) ? "[class " : "[fungsi ") + (v.name || "anonim") + "]";
  if (v === null || typeof v !== "object") return String(v);
  if (v instanceof Error || (typeof v.message === "string" && typeof v.stack === "string")) return v.name + ": " + v.message;
  if (seen.includes(v)) return "[melingkar]";
  const type = Object.prototype.toString.call(v).slice(8, -1);
  if (v.nodeType === 1) return "<" + v.localName + (v.id ? "#" + v.id : "") + (v.classList.length ? "." + [...v.classList].join(".") : "") + ">";
  if (v.nodeType) return v.nodeName;
  if (type === "Date") return isNaN(v) ? "Invalid Date" : v.toISOString();
  if (type === "RegExp") return String(v);
  if (deep > 4) return Array.isArray(v) ? "[…]" : "{…}";
  const next = [...seen, v];
  const inner = (x) => __show(x, deep + 1, next);
  if (Array.isArray(v)) return "[" + Array.from(v, inner).join(", ") + "]";
  if (type === "Map") return "Map(" + v.size + ") {" + [...v].map(([k, x]) => inner(k) + " => " + inner(x)).join(", ") + "}";
  if (type === "Set") return "Set(" + v.size + ") {" + [...v].map(inner).join(", ") + "}";
  if (ArrayBuffer.isView(v) && type !== "DataView") return type + "(" + v.length + ") [" + Array.from(v, inner).join(", ") + "]";
  const proto = Object.getPrototypeOf(v);
  const name = type !== "Object" ? type : proto && Object.getPrototypeOf(proto) ? proto.constructor?.name ?? "" : "";
  const body = Object.keys(v).map((k) => (/^[\\p{L}_$][\\p{L}\\p{N}_$]*$/u.test(k) ? k : JSON.stringify(k)) + ": " + inner(v[k])).join(", ");
  return (name ? name + " " : "") + (body ? "{ " + body + " }" : "{}");
};
const __fmt = (v) => { try { return __show(v); } catch { return "[tidak bisa ditampilkan]"; } };
const __same = (a, b) => Object.is(a, b) || (typeof a === "object" && typeof b === "object" && a && b &&
  Array.isArray(a) === Array.isArray(b) && Object.keys(a).length === Object.keys(b).length &&
  Object.keys(a).every((k) => __same(a[k], b[k])));
let __n = 0;
let __pad = "";
const __log = (...a) => {
  // React menulis peringatannya dengan %s.
  if (typeof a[0] === "string" && /%[sdoO]/.test(a[0]) && a.length > 1) { const [first, ...more] = a; a = [first.replace(/%[sdoO]/g, (x) => (more.length ? __fmt(more.shift()) : x)), ...more]; }
  if (__n++ < ${MAX_LOGS}) __post({ log: __pad + a.map(__fmt).join(" ") }); };
const __counts = {};
const __times = {};
self.console = {
  log: __log, info: __log, warn: __log, error: __log, debug: __log, dir: __log, trace: __log, clear() {},
  table: (rows) => { for (const [k, v] of Object.entries(rows)) __log(k, v); },
  group: (...a) => { __log(...a); __pad += "  "; }, groupCollapsed: (...a) => { __log(...a); __pad += "  "; }, groupEnd: () => { __pad = __pad.slice(2); },
  count: (k = "default") => __log(k + ": " + (__counts[k] = (__counts[k] ?? 0) + 1)),
  assert: (ok, ...a) => { if (!ok) __log("Assertion failed:", ...a); },
  time: (k = "default") => { __times[k] = Date.now(); }, timeEnd: (k = "default") => __log(k + ": " + (Date.now() - __times[k]) + " ms"),
  // Dipakai React untuk alat pengembang peramban.
  timeStamp() {}, createTask: () => ({ run: (f) => f() }),
};
${FAKE_FETCH}
__set("fetch", __fetch);
__set("alert", (x) => __log("alert:", x));
__set("confirm", (x) => { __log("confirm:", x); return true; });
__set("prompt", (x) => { __log("prompt:", x); return null; });
self.addEventListener?.("unhandledrejection", (e) => { e.preventDefault(); __log("Uncaught (in promise) " + __fmt(e.reason)); });
${dom ? DOM_PRELUDE : ""}
const __values = [];
const __check = async (run, want) => {
  try { const got = await run(); __values.push({ ok: __same(got, want), got: __fmt(got) }); }
  catch (e) { __values.push({ ok: false, got: __fmt(e) }); }
};
(async () => { "use strict";
`;
  const checks = exprs.map((c) => `await __check(() => (${c.expr}), ${JSON.stringify(c.equals)});`).join("\n");
  const source = `${prelude}${code}
;${checks}
})().then(() => __post({ done: __values }), (e) => __post({ error: __fmt(e), done: __values }));`;
  return { source, offset: prelude.split("\n").length - 1 };
}

/** Kode yang masih bekerja setelah baris terakhirnya, misalnya karena timer. */
const isAsync = (code: string) => /\b(setTimeout|setInterval|Promise|async|await|queueMicrotask|requestAnimationFrame|fetch)\b/.test(code);
const SETTLE_MS = 450;

const lineError = (raw: string | undefined, lineno: number, offset: number, code: string): string => {
  const line = lineno - offset;
  const message = (raw || "SyntaxError").replace(/^Uncaught\s+/, "");
  return line > 0 && line <= code.split("\n").length ? t("practice.error_line", { message, line }) : message;
};

interface FrameMessage { ready?: true; height?: number; log?: string; error?: string; done?: RunResult["values"] }
/** Menjalankan kode di iframe. Fungsi yang dikembalikan menghentikan pendengar pesan. */
export function mountFrame(frame: HTMLIFrameElement, page: { html: string; css?: string; lib?: string }, code: string, exprs: ExprCheck[], on: (m: FrameMessage) => void): () => void {
  const listen = ({ source: from, data }: MessageEvent<FrameMessage & { fail?: string; lineno?: number }>) => {
    if (from !== frame.contentWindow || typeof data !== "object" || data === null) return;
    if (data.ready) {
      const { source, offset } = buildProgram(code, exprs, true);
      const catcher = `self.addEventListener("error", (e) => { if (e.message) parent.postMessage({ fail: e.message, lineno: e.lineno }, "*"); });`;
      const lib = page.lib ? `${page.lib}\n` : "";
      frame.contentWindow?.postMessage({ program: catcher + lib + source }, "*");
      failOffset = offset + lib.split("\n").length - 1;
    } else if (data.fail) on({ error: lineError(data.fail, data.lineno ?? 0, failOffset, code) });
    else on(data);
  };
  let failOffset = 0;
  window.addEventListener("message", listen);
  frame.srcdoc = frameDoc(page.html, page.css);
  return () => window.removeEventListener("message", listen);
}

async function runInFrame(code: string, exprs: ExprCheck[], settleMs: number, html: string, lib = ""): Promise<RunResult> {
  const { guardLoops } = await import("./guard");
  const frame = document.createElement("iframe");
  frame.setAttribute("sandbox", FRAME_SANDBOX);
  frame.setAttribute("aria-hidden", "true");
  frame.tabIndex = -1;
  // Tetap di dalam layar, sebab peramban menghentikan requestAnimationFrame dan transisi di iframe yang tidak terlihat.
  frame.style.cssText = "position:fixed;top:0;left:0;width:390px;height:640px;opacity:0;pointer-events:none;border:0";
  return new Promise((resolve) => {
    const result: RunResult = { logs: [], values: [] };
    const finish = (extra: Partial<RunResult> = {}) => { clearTimeout(timer); stop(); frame.remove(); resolve({ ...result, ...extra }); };
    const timer = setTimeout(() => finish({ timedOut: true }), TIMEOUT_MS * 2 + settleMs);
    const stop = mountFrame(frame, { html, lib }, guardLoops(code), exprs, (m) => {
      if (m.log !== undefined) result.logs.push(m.log);
      if (m.error) { result.error = m.error; if (!m.done) finish(); }
      if (m.done) { result.values = m.done; setTimeout(finish, result.error ? 0 : settleMs); }
    });
    document.body.append(frame);
  });
}

export function runJs(code: string, exprs: ExprCheck[] = [], settleMs = 0, html?: string, lib?: string): Promise<RunResult> {
  if (html !== undefined) return runInFrame(code, exprs, settleMs, html, lib);
  const program = buildProgram(code, exprs);
  const source = lib ? `${lib}\n${program.source}` : program.source;
  const offset = program.offset + (lib ? lib.split("\n").length : 0);
  const url = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
  return new Promise((resolve) => {
    const worker = new Worker(url);
    const result: RunResult = { logs: [], values: [] };
    let finished = false;
    const finish = (extra: Partial<RunResult> = {}) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({ ...result, ...extra });
    };
    const timer = setTimeout(() => finish({ timedOut: true }), TIMEOUT_MS + settleMs);
    worker.onmessage = ({ data }) => {
      if (data.log !== undefined) result.logs.push(data.log);
      if (data.error) result.error = data.error;
      if (data.done) {
        result.values = data.done;
        // Menunggu sebentar agar setTimeout dan Promise sempat selesai.
        setTimeout(finish, result.error ? 0 : settleMs);
      }
    };
    worker.onerror = (event) => {
      event.preventDefault();
      finish({ error: lineError(event.message, event.lineno, offset, code) });
    };
  });
}

function cssRules(css: string): CSSStyleRule[] {
  const style = document.createElement("style");
  style.media = "not all";
  style.textContent = css;
  document.head.append(style);
  const rules = Array.from(style.sheet?.cssRules ?? []).filter((r): r is CSSStyleRule => "selectorText" in r);
  style.remove();
  return rules;
}

function checkDom(doc: Document, check: Extract<Check, { kind: "dom" }>): boolean {
  const found = Array.from(doc.querySelectorAll(check.selector));
  if (check.count !== undefined ? found.length !== check.count : found.length === 0) return false;
  if (check.text !== undefined && found[0]?.textContent?.trim() !== check.text) return false;
  if (check.attr) {
    const [name, value] = check.attr;
    const got = found[0]?.getAttribute(name);
    if (got == null || (value !== undefined && got.trim() !== value)) return false;
  }
  return true;
}

export const isReact = (lang: Exercise["lang"]): boolean => lang === "jsx" || lang === "tsx";
/** Latihan React berjalan di pratinjau hanya jika punya halaman. */
async function runReact(code: string, exprs: ExprCheck[], html: string, run: typeof runJs): Promise<RunResult> {
  const [{ compileReact }, { loadLib }] = await Promise.all([import("./react-code"), import("./libs")]);
  try { return await run(compileReact(code), exprs, isAsync(code) ? SETTLE_MS : 0, html, (await loadLib("react")).js); }
  catch (error) { return { logs: [], values: [], error: String(error) }; }
}

/** Kode Node.js berjalan di worker bersama tiruan modul bawaannya. */
export async function runNode(code: string, exprs: ExprCheck[] = [], settleMs = SETTLE_MS, files?: Record<string, string>, run: typeof runJs = runJs): Promise<RunResult> {
  try {
    const { compileNode, nodeLib } = await import("./node-code");
    return await run(compileNode(code, files), exprs, settleMs, undefined, await nodeLib(code, files));
  } catch (error) { return { logs: [], values: [], error: String(error) }; }
}

export async function evaluate(
  checks: Check[],
  lang: Exercise["lang"],
  code: string,
  html?: string,
  run: typeof runJs = runJs,
  files?: Record<string, string>,
): Promise<Evaluation> {
  const exprs = checks.filter((c): c is ExprCheck => c.kind === "expr");
  // Kode modul tidak bisa dijalankan di sini, jadi latihannya hanya memeriksa tulisannya.
  const js = files ? checks.some((c) => c.kind !== "source") ? await runNode(code, exprs, SETTLE_MS, files, run) : undefined : lang === "javascript" && checks.some((c) => c.kind !== "source") ? await run(code, exprs, isAsync(code) ? SETTLE_MS : 0, html) : isReact(lang) && html !== undefined ? await runReact(code, exprs, html, run) : undefined;
  const doc = lang === "html" ? new DOMParser().parseFromString(code, "text/html") : undefined;
  const rules = lang === "css" ? cssRules(code) : [];
  // Komentar tidak boleh dihitung sebagai jawaban.
  if (lang === "php" || lang === "go" || lang === "rust" || lang === "java" || lang === "cpp" || isReact(lang)) code = code.replace(/^\s*\/\/.*$/gm, "");
  if (lang === "sql") code = code.replace(/--.*$/gm, "");
  if (lang === "bash" || lang === "powershell") code = code.replace(/^\s*#.*$/gm, "");
  if (lang === "cmd") code = code.replace(/^\s*(?:rem\b|::).*$/gim, "");
  const plain = lang === "css" ? code.replace(/\/\*[\s\S]*?\*\//g, " ") : lang === "javascript" ? code.replace(/^\s*\/\/.*$/gm, "") : code;
  // CSS jawaban disusun dengan kompiler Tailwind asli, lalu hasilnya yang diperiksa.
  const made = new Map<string, string>();
  let failed: string | undefined;
  for (const c of checks) if (c.kind === "tailwind" && !failed) {
    try { made.set(c.name, await (await import("./tailwind")).cssOf(code, c.name)); }
    catch (error) { failed = error instanceof Error ? error.message : String(error); }
  }
  const broken = Boolean(js?.error || js?.timedOut || failed);
  let exprIndex = 0;

  const results = checks.map((check): CheckResult => {
    switch (check.kind) {
      case "console": {
        const ok = !broken && check.lines.join("\n") === js?.logs.join("\n");
        return { label: t("practice.expect_output", { value: check.lines.join(", ") }), ok, detail: ok ? undefined : js?.logs.slice(0, 8).join(", ") || "-" };
      }
      case "expr": {
        const value = js?.values[exprIndex++];
        const ok = !broken && value?.ok === true;
        return { label: check.label, ok, detail: ok ? undefined : value?.got };
      }
      case "dom":
        return { label: check.label, ok: doc ? checkDom(doc, check) : false };
      case "css": {
        const value = rules
          .filter((r) => r.selectorText === check.selector)
          .map((r) => r.style.getPropertyValue(check.prop))
          .filter(Boolean)
          .at(-1);
        return { label: check.label, ok: value !== undefined && check.values.includes(value), detail: value };
      }
      case "tailwind":
        return { label: check.label, ok: new RegExp(check.pattern).test(made.get(check.name) ?? "") };
      case "source":
        return { label: check.label, ok: new RegExp(check.pattern, lang === "css" || lang === "sql" ? "i" : "").test(plain) !== Boolean(check.absent) };
    }
  });
  return {
    passed: !broken && results.every((r) => r.ok),
    checks: results,
    logs: js?.logs ?? [],
    error: js?.timedOut ? "timeout" : js?.error ?? failed,
  };
}
