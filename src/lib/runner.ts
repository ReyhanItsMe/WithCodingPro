import { t } from "./i18n";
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

/**
 * Menyusun program worker. Kode pengguna ditempel langsung (bukan lewat eval),
 * sehingga CSP aplikasi tidak perlu mengizinkan 'unsafe-eval'.
 */
export function buildProgram(code: string, exprs: ExprCheck[] = []): { source: string; offset: number } {
  const prelude = `
const __post = self.postMessage.bind(self);
for (const k of ["fetch", "XMLHttpRequest", "WebSocket", "EventSource", "importScripts", "indexedDB", "caches", "Worker"]) {
  try { Object.defineProperty(self, k, { value: undefined }); } catch {}
}
const __fmt = (v) => {
  if (typeof v === "string") return v;
  if (v instanceof Error) return v.name + ": " + v.message;
  if (typeof v === "function") return "[fungsi " + (v.name || "anonim") + "]";
  if (v === undefined) return "undefined";
  try { return JSON.stringify(v) ?? String(v); } catch { return String(v); }
};
const __same = (a, b) => Object.is(a, b) || (typeof a === "object" && typeof b === "object" && a && b &&
  Array.isArray(a) === Array.isArray(b) && Object.keys(a).length === Object.keys(b).length &&
  Object.keys(a).every((k) => __same(a[k], b[k])));
let __n = 0;
const __log = (...a) => { if (__n++ < ${MAX_LOGS}) __post({ log: a.map(__fmt).join(" ") }); };
self.console = { log: __log, info: __log, warn: __log, error: __log, debug: __log };
const __values = [];
const __check = (run, want) => {
  try { const got = run(); __values.push({ ok: __same(got, want), got: __fmt(got) }); }
  catch (e) { __values.push({ ok: false, got: __fmt(e) }); }
};
try { (() => { "use strict";
`;
  const checks = exprs.map((c) => `__check(() => (${c.expr}), ${JSON.stringify(c.equals)});`).join("\n");
  const source = `${prelude}${code}
;${checks}
})(); __post({ done: __values }); } catch (e) { __post({ error: __fmt(e), done: __values }); }`;
  return { source, offset: prelude.split("\n").length - 1 };
}

export function runJs(code: string, exprs: ExprCheck[] = [], settleMs = 0): Promise<RunResult> {
  const { source, offset } = buildProgram(code, exprs);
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
        // Playground menunggu sebentar agar setTimeout dan Promise sempat selesai.
        setTimeout(finish, result.error ? 0 : settleMs);
      }
    };
    worker.onerror = (event) => {
      event.preventDefault();
      const line = event.lineno - offset;
      const inUserCode = line > 0 && line <= code.split("\n").length;
      const message = (event.message || "SyntaxError").replace(/^Uncaught\s+/, "");
      finish({ error: inUserCode ? t("practice.error_line", { message, line }) : message });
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

export async function evaluate(
  checks: Check[],
  lang: Exercise["lang"],
  code: string,
  run: typeof runJs = runJs,
): Promise<Evaluation> {
  const exprs = checks.filter((c): c is ExprCheck => c.kind === "expr");
  const js = lang === "javascript" ? await run(code, exprs) : undefined;
  const doc = lang === "html" ? new DOMParser().parseFromString(code, "text/html") : undefined;
  const rules = lang === "css" ? cssRules(code) : [];
  const broken = Boolean(js?.error || js?.timedOut);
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
      case "source":
        return { label: check.label, ok: new RegExp(check.pattern).test(code) !== Boolean(check.absent) };
    }
  });
  return {
    passed: !broken && results.every((r) => r.ok),
    checks: results,
    logs: js?.logs ?? [],
    error: js?.timedOut ? "timeout" : js?.error,
  };
}

/** Dokumen untuk iframe tanpa izin skrip. */
export function previewDoc(body: string, css = ""): string {
  return `<!doctype html><meta name="viewport" content="width=device-width"><style>body{font:16px/1.6 system-ui,sans-serif;margin:16px;color:#0E0E10;background:#F2F2F5}</style><style>${css.replace(/<\/style/gi, "")}</style>${body}`;
}
