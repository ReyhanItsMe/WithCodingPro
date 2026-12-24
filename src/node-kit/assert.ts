import { inspect } from "./inspect";

export class AssertionError extends Error {
  code = "ERR_ASSERTION"; actual?: unknown; expected?: unknown; operator?: string; generatedMessage = true;
  constructor(o: { message?: string; actual?: unknown; expected?: unknown; operator?: string }) {
    super(o.message ?? "Failed");
    this.name = "AssertionError";
    Object.assign(this, { actual: o.actual, expected: o.expected, operator: o.operator, generatedMessage: o.message === undefined });
  }
}
/** Kesamaan isi. `loose` memakai `==`, `partial` hanya memeriksa kunci yang diminta. */
export function same(a: unknown, b: unknown, mode: "strict" | "loose" | "partial" = "strict", seen = new Map<unknown, unknown>()): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || !a || !b) return mode === "loose" ? a == b : false; // eslint-disable-line eqeqeq
  if (seen.get(a) === b) return true;
  seen.set(a, b);
  if (mode === "strict" && Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (a instanceof Date && b instanceof Date) return +a === +b;
  if (a instanceof RegExp && b instanceof RegExp) return String(a) === String(b);
  if (a instanceof Error && b instanceof Error && (a.message !== b.message || a.name !== b.name)) return false;
  if (a instanceof Map && b instanceof Map) return a.size === b.size && [...a].every(([k, v]) => b.has(k) && same(v, b.get(k), mode, seen));
  if (a instanceof Set && b instanceof Set) return a.size === b.size && [...a].every((x) => b.has(x) || [...b].some((y) => same(x, y, mode, seen)));
  const ka = Object.keys(a), kb = Object.keys(b);
  if (mode !== "partial" && ka.length !== kb.length) return false;
  return kb.every((k) => Object.hasOwn(a, k) && same((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], mode, seen));
}
const text = (v: unknown) => inspect(v, { depth: 1000 });
const fail = (message: string | Error | undefined, auto: string, actual: unknown, expected: unknown, operator: string): never => {
  if (message instanceof Error) throw message;
  throw new AssertionError({ message: message ?? auto, actual, expected, operator });
};
type Message = string | Error;
const matches = (error: unknown, want: unknown): boolean => {
  if (want === undefined) return true;
  if (want instanceof RegExp) return want.test(String(error));
  if (typeof want === "function") return want.prototype !== undefined && error instanceof (want as new () => object) ? true : /^class/.test(String(want)) || want === Error || (want.prototype as unknown) instanceof Error ? false : (want as (e: unknown) => unknown)(error) === true;
  return Object.entries(want as object).every(([k, v]) => { const got = (error as Record<string, unknown>)[k]; return v instanceof RegExp && typeof got === "string" ? v.test(got) : same(got, v); });
};
const missing = (what: string, want: unknown) => `Missing expected ${what}${typeof want === "function" && want.name ? ` (${want.name})` : ""}.`;

export const assert = Object.assign((value: unknown, message?: Message) => { if (!value) fail(message, "The expression evaluated to a falsy value", value, true, "=="); }, {
  AssertionError,
  ok: (value: unknown, message?: Message) => { if (!value) fail(message, "The expression evaluated to a falsy value", value, true, "=="); },
  fail: (message?: Message) => fail(message, "Failed", undefined, undefined, "fail"),
  equal: (a: unknown, b: unknown, message?: Message) => { if (!Object.is(a, b)) fail(message, `Expected values to be strictly equal:\n\n${text(a)} !== ${text(b)}\n`, a, b, "strictEqual"); },
  notEqual: (a: unknown, b: unknown, message?: Message) => { if (Object.is(a, b)) fail(message, `Expected "actual" to be strictly unequal to: ${text(b)}`, a, b, "notStrictEqual"); },
  deepEqual: (a: unknown, b: unknown, message?: Message) => { if (!same(a, b)) fail(message, `Expected values to be strictly deep-equal:\n+ actual - expected\n\n+ ${text(a)}\n- ${text(b)}\n`, a, b, "deepStrictEqual"); },
  notDeepEqual: (a: unknown, b: unknown, message?: Message) => { if (same(a, b)) fail(message, `Expected "actual" not to be strictly deep-equal to: ${text(b)}`, a, b, "notDeepStrictEqual"); },
  partialDeepStrictEqual: (a: unknown, b: unknown, message?: Message) => { if (!same(a, b, "partial")) fail(message, `Expected values to be partially and strictly deep-equal:\n+ actual - expected\n\n+ ${text(a)}\n- ${text(b)}\n`, a, b, "partialDeepStrictEqual"); },
  match: (a: string, b: RegExp, message?: Message) => { if (!b.test(a)) fail(message, `The input did not match the regular expression ${b}. Input:\n\n${text(a)}\n`, a, b, "match"); },
  doesNotMatch: (a: string, b: RegExp, message?: Message) => { if (b.test(a)) fail(message, `The input was expected to not match the regular expression ${b}. Input:\n\n${text(a)}\n`, a, b, "doesNotMatch"); },
  throws: (run: () => unknown, want?: unknown, message?: Message) => {
    try { run(); } catch (error) { if (!matches(error, want)) { if (typeof want === "function") throw error; fail(message, `Expected error to match ${text(want)}, got ${String(error)}`, error, want, "throws"); } return; }
    fail(message, missing("exception", want), undefined, want, "throws");
  },
  doesNotThrow: (run: () => unknown) => { run(); },
  rejects: async (run: Promise<unknown> | (() => Promise<unknown>), want?: unknown, message?: Message) => {
    try { await (typeof run === "function" ? run() : run); } catch (error) { if (!matches(error, want)) { if (typeof want === "function") throw error; fail(message, `Expected error to match ${text(want)}, got ${String(error)}`, error, want, "rejects"); } return; }
    fail(message, missing("rejection", want), undefined, want, "rejects");
  },
  doesNotReject: async (run: Promise<unknown> | (() => Promise<unknown>)) => { await (typeof run === "function" ? run() : run); },
  ifError: (error: unknown) => { if (error != null) throw error; },
});
Object.assign(assert, { strictEqual: assert.equal, notStrictEqual: assert.notEqual, deepStrictEqual: assert.deepEqual, notDeepStrictEqual: assert.notDeepEqual, strict: assert });
