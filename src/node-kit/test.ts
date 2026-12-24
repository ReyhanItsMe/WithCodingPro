import { assert } from "./assert";

/* `node:test` ringkas. Tes berjalan setelah kode selesai, berurutan, lalu hasilnya ditulis ke konsol. */
type Run = (t: Context) => unknown;
interface Options { skip?: boolean | string; todo?: boolean | string; only?: boolean; timeout?: number }
interface Item { name: string; run?: Run; options: Options; suite?: Suite; parent: Suite }
interface Suite { name: string; items: Item[]; before: (() => unknown)[]; after: (() => unknown)[]; beforeEach: (() => unknown)[]; afterEach: (() => unknown)[]; up?: Suite }
const suite = (name: string, up?: Suite): Suite => ({ name, up, items: [], before: [], after: [], beforeEach: [], afterEach: [] });

let root = suite("");
let now = root;
let begun: Promise<void> | undefined;
let score = { lulus: 0, gagal: 0, dilewati: 0 };
let bad: string[] = [];

interface Call { arguments: unknown[]; result?: unknown; error?: unknown }
const undo: (() => void)[] = [];
type Fn = (...args: unknown[]) => unknown;
const fn = (first: Fn = () => undefined, second?: Fn) => {
  const calls: Call[] = [];
  let act = second ?? first;
  const once = new Map<number, Fn>();
  const spy = function (this: unknown, ...args: unknown[]) {
    const call: Call = { arguments: args };
    const run = once.get(calls.length) ?? act;
    calls.push(call);
    try { return (call.result = run.apply(this, args)); } catch (error) { call.error = error; throw error; }
  };
  return Object.assign(spy, { mock: { calls, callCount: () => calls.length, resetCalls: () => { calls.length = 0; }, mockImplementation: (f: Fn) => { act = f; }, mockImplementationOnce: (f: Fn, at = calls.length) => { once.set(at, f); }, restore: () => { act = first; } } });
};
/** Waktu tiruan: `setTimeout`, `setInterval`, dan `Date` hanya maju lewat `tick`. */
const timers = (() => {
  let saved: Record<string, unknown> | undefined;
  let at = 0, id = 0;
  let queue: { id: number; at: number; run: () => void; every?: number }[] = [];
  const self = globalThis as unknown as Record<string, unknown>;
  const reset = () => { if (saved) Object.assign(self, saved); saved = undefined; queue = []; };
  return {
    enable: (o: { apis?: string[]; now?: number | Date } = {}) => {
      const apis = o.apis ?? ["setTimeout", "setInterval", "Date"];
      saved = Object.fromEntries([...apis, "clearTimeout", "clearInterval"].map((k) => [k, self[k]]));
      at = Number(o.now ?? 0);
      const add = (every: boolean) => (run: Fn, ms = 1, ...args: unknown[]) => { queue.push({ id: ++id, at: at + ms, run: () => run(...args), every: every ? ms : undefined }); return id; };
      const drop = (which: number) => { queue = queue.filter((x) => x.id !== which); };
      const Real = self.Date as DateConstructor;
      const all: Record<string, unknown> = { setTimeout: add(false), setInterval: add(true), Date: class extends Real { constructor(...a: [] | [number]) { super(...(a.length ? a : [at]) as [number]); } static now() { return at; } } };
      for (const k of apis) if (all[k]) self[k] = all[k];
      Object.assign(self, { clearTimeout: drop, clearInterval: drop });
    },
    tick: (ms = 1) => {
      const end = at + ms;
      for (;;) {
        const next = queue.filter((x) => x.at <= end).sort((a, b) => a.at - b.at)[0];
        if (!next) break;
        at = next.at;
        if (next.every) next.at += next.every; else queue = queue.filter((x) => x !== next);
        next.run();
      }
      at = end;
    },
    reset,
  };
})();
export const mock = {
  fn, timers,
  method: (on: Record<string, Fn>, name: string, run?: Fn) => { const old = on[name]; const spy = fn(old, run); on[name] = spy; const back = () => { on[name] = old; }; spy.mock.restore = back; undo.push(back); return spy; },
  reset: () => { timers.reset(); for (const back of undo.splice(0)) back(); }, restoreAll: () => { for (const back of undo.splice(0)) back(); },
};

interface Context { name: string; mock: typeof mock; assert: typeof assert; test: typeof test; skip: () => void; todo: () => void; diagnostic: (text: string) => void; before: (f: () => unknown) => void; after: (f: () => unknown) => void; signal: AbortSignal }
const chain = (s: Suite | undefined, key: "beforeEach" | "afterEach"): (() => unknown)[] => (s ? [...chain(s.up, key), ...s[key]] : []);

async function play(s: Suite, pad = ""): Promise<boolean> {
  let good = true;
  for (const f of s.before) await f();
  for (const item of s.items) {
    if (item.suite) {
      console.log(`${pad}▶ ${item.name}`);
      const ok = await play(item.suite, `${pad}  `);
      console.log(`${pad}${ok ? "✔" : "✖"} ${item.name}`);
      good &&= ok;
      continue;
    }
    if (item.options.skip || !item.run) { score.dilewati++; console.log(`${pad}﹣ ${item.name} # SKIP`); continue; }
    const after: (() => unknown)[] = [];
    const inner = suite(item.name, s);
    let skipped = false;
    const context = { name: item.name, mock, assert, skip: () => { skipped = true; }, todo() {}, diagnostic: (x: string) => console.log(`${pad}ℹ ${x}`), before() {}, after: (f: () => unknown) => { after.push(f); }, signal: new AbortController().signal,
      test: (async (name: string, a?: Options | Run, b?: Run) => { inner.items.push({ name, options: typeof a === "object" ? a : {}, run: typeof a === "function" ? a : b, parent: inner }); if (!await play({ ...inner, items: inner.items.splice(0) }, `${pad}  `)) throw new Error("1 subtest failed"); }) as typeof test } satisfies Context;
    try {
      for (const f of chain(s, "beforeEach")) await f();
      await item.run(context);
      if (skipped) { score.dilewati++; console.log(`${pad}﹣ ${item.name} # SKIP`); } else { score.lulus++; console.log(`${pad}✔ ${item.name}`); }
    } catch (error) {
      if (item.options.todo) { console.log(`${pad}⚠ ${item.name} # TODO`); } else {
        good = false;
        score.gagal++;
        bad.push(item.name);
        console.log(`${pad}✖ ${item.name}`);
        console.log(`${pad}  ${String(error instanceof Error ? `${error.name}: ${error.message}` : error).trim().split("\n").join(`\n${pad}  `)}`);
      }
    } finally {
      for (const f of [...chain(s, "afterEach"), ...after]) await f();
      mock.reset();
    }
  }
  for (const f of s.after) await f();
  return good;
}
const begin = () => { begun ??= new Promise<void>((done) => setTimeout(done, 0)).then(async () => { await play(root); }); };
const test = ((name: string | Run, a?: Options | Run, b?: Run) => {
  const run = typeof name === "function" ? name : typeof a === "function" ? a : b;
  now.items.push({ name: typeof name === "string" ? name : name.name || "<anonymous>", options: typeof a === "object" ? a : {}, run, parent: now });
  begin();
  return Promise.resolve();
}) as (name: string | Run, a?: Options | Run, b?: Run) => Promise<void>;
const describe = (name: string, a?: Options | (() => unknown), b?: () => unknown) => {
  const made = suite(name, now);
  now.items.push({ name, options: {}, suite: made, parent: now });
  const back = now;
  now = made;
  (typeof a === "function" ? a : b)?.();
  now = back;
  begin();
};
const hook = (key: "before" | "after" | "beforeEach" | "afterEach") => (f: () => unknown) => { now[key].push(f); };
const extra = { skip: (name: string, f?: Run) => test(name, { skip: true }, f), todo: (name: string, f?: Run) => test(name, f ? { todo: true } : { skip: true }, f), only: test };
export const testModule = Object.assign(test, extra, { test, it: Object.assign((...a: Parameters<typeof test>) => test(...a), extra), describe, suite: describe, before: hook("before"), after: hook("after"), beforeEach: hook("beforeEach"), afterEach: hook("afterEach"), mock });
/** Dipakai pemeriksaan latihan: menunggu semua tes lalu menghitung hasilnya. */
export const hasilTes = async () => { await begun; return { lulus: score.lulus, gagal: score.gagal }; };
export const tesGagal = async () => { await begun; return bad; };
export const resetTests = () => { root = suite(""); now = root; begun = undefined; score = { lulus: 0, gagal: 0, dilewati: 0 }; bad = []; };
