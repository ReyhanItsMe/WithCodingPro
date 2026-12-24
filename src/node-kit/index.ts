import { hmac } from "@noble/hashes/hmac.js";
import { md5, sha1 } from "@noble/hashes/legacy.js";
import { pbkdf2 } from "@noble/hashes/pbkdf2.js";
import { scrypt } from "@noble/hashes/scrypt.js";
import { sha256, sha512 } from "@noble/hashes/sha2.js";
import { Buffer as BaseBuffer } from "buffer";
import events, { EventEmitter } from "events";
import path from "path-browserify";
import stream, { Readable } from "readable-stream";
import { assert, same } from "./assert";
import { CWD, fs, promises, reset } from "./fs";
import * as http from "./http";
import { format, inspect, table } from "./inspect";
import { hasilTes, resetTests, tesGagal, testModule } from "./test";

/* Tiruan modul bawaan Node.js untuk contoh dan latihan. Dibundel terpisah oleh `node-kit.config.ts`, lalu dijalankan di worker. */
type Any = (...args: any[]) => any; // eslint-disable-line @typescript-eslint/no-explicit-any
const self = globalThis as unknown as Record<string, unknown>;

// Paket `buffer` belum mengenal base64url.
const Buffer = BaseBuffer as unknown as Record<string, Any> & { prototype: Record<string, Any>; new (): Uint8Array };
const url64 = (x: unknown) => String(x).toLowerCase() === "base64url";
const toText: Any = Buffer.prototype.toString, from: Any = Buffer.from, isEncoding = Buffer.isEncoding;
Buffer.prototype.toString = function (enc?: string, ...more: unknown[]) { return url64(enc) ? toText.call(this, "base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") : toText.call(this, enc, ...more); };
Buffer.from = (value: unknown, enc?: unknown, ...more: unknown[]) => from(value, url64(enc) ? "base64" : enc, ...more);
Buffer.isEncoding = (x: string) => url64(x) || isEncoding(x);

const HASHES = { sha256, sha512, sha1, md5 };
type HashName = keyof typeof HASHES;
const pick = (name: string) => HASHES[name.toLowerCase().replace("-", "") as HashName] ?? (() => { throw Object.assign(new Error("Digest method not supported"), { code: "ERR_CRYPTO_INVALID_DIGEST" }); })();
const bin = (x: unknown): Uint8Array => (typeof x === "string" ? new TextEncoder().encode(x) : new Uint8Array(x as Uint8Array));
const out = (data: Uint8Array, enc?: string) => { const b = Buffer.from(data); return enc ? b.toString(enc) : b; };
const digest = (make: () => { update: (x: Uint8Array) => unknown; digest: () => Uint8Array }) => { const h = make(); const me = { update: (x: unknown) => { h.update(bin(x)); return me; }, digest: (enc?: string) => out(h.digest(), enc) }; return me; };
const callback = (run: Any) => (...args: unknown[]) => { const done = args.pop() as Any; setTimeout(() => { let value: unknown; try { value = run(...args); } catch (error) { done(error); return; } done(null, value); }, 0); };
const scryptSync = (password: unknown, salt: unknown, size: number, o: { N?: number; cost?: number; r?: number; p?: number } = {}) => out(scrypt(bin(password), bin(salt), { N: o.N ?? o.cost ?? 16384, r: o.r ?? 8, p: o.p ?? 1, dkLen: size }));
const pbkdf2Sync = (password: unknown, salt: unknown, c: number, size: number, name: string) => out(pbkdf2(pick(name) as typeof sha256, bin(password), bin(salt), { c, dkLen: size }));
const randomBytes = (n: number) => Buffer.from(globalThis.crypto.getRandomValues(new Uint8Array(n)));
const crypto = {
  randomUUID: () => { const h = [...globalThis.crypto.getRandomValues(new Uint8Array(16))].map((x, i) => (i === 6 ? (x & 15) | 64 : i === 8 ? (x & 63) | 128 : x).toString(16).padStart(2, "0")).join(""); return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`; },
  randomBytes: (n: number, done?: Any) => (done ? callback(randomBytes)(n, done) : randomBytes(n)),
  randomInt: (a: number, b?: number) => { const [low, high] = b === undefined ? [0, a] : [a, b]; return low + Math.floor((globalThis.crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32) * (high - low)); },
  createHash: (name: string) => digest(() => pick(name).create()),
  createHmac: (name: string, key: unknown) => digest(() => hmac.create(pick(name) as typeof sha256, bin(key))),
  hash: (name: string, data: unknown, enc = "hex") => out((pick(name) as typeof sha256)(bin(data)), enc === "buffer" ? undefined : enc),
  timingSafeEqual: (a: Uint8Array, b: Uint8Array) => { if (a.length !== b.length) throw Object.assign(new RangeError("Input buffers must have the same byte length"), { code: "ERR_CRYPTO_TIMING_SAFE_EQUAL_LENGTH" }); return a.every((x, i) => x === b[i]); },
  scryptSync, scrypt: callback(scryptSync), pbkdf2Sync, pbkdf2: callback(pbkdf2Sync), webcrypto: globalThis.crypto, getHashes: () => Object.keys(HASHES),
};

const promisify = (run: Any) => (run as unknown as Record<symbol, Any>)[Symbol.for("nodejs.util.promisify.custom")] ?? function (this: unknown, ...args: unknown[]) { return new Promise((done, fail) => { run.call(this, ...args, (error: Error | null, value: unknown) => { if (error) fail(error); else done(value); }); }); };
const sleep = (ms = 1, value?: unknown, o: { signal?: AbortSignal } = {}) => new Promise((done, fail) => {
  const stop = () => { clearTimeout(id); fail(Object.assign(new Error("The operation was aborted", { cause: o.signal?.reason }), { name: "AbortError", code: "ABORT_ERR" })); };
  const id = setTimeout(() => { o.signal?.removeEventListener("abort", stop); done(value); }, ms);
  if (o.signal?.aborted) stop(); else o.signal?.addEventListener("abort", stop, { once: true });
});
(globalThis.setTimeout as unknown as Record<symbol, unknown>)[Symbol.for("nodejs.util.promisify.custom")] = sleep;

interface Flag { type: "string" | "boolean"; short?: string; multiple?: boolean; default?: unknown }
const parseArgs = ({ args = process.argv.slice(2), options = {}, strict = true, allowPositionals = !strict, allowNegative = false }: { args?: string[]; options?: Record<string, Flag>; strict?: boolean; allowPositionals?: boolean; allowNegative?: boolean } = {}) => {
  const values: Record<string, unknown> = Object.create(null) as Record<string, unknown>;
  const positionals: string[] = [];
  const bad = (code: string, text: string) => { throw Object.assign(new TypeError(text), { code }); };
  const set = (name: string, value: unknown) => { if (options[name]?.multiple) values[name] = [...(values[name] as unknown[] ?? []), value]; else values[name] = value; };
  const rest = [...args];
  while (rest.length) {
    const arg = rest.shift() as string;
    if (arg === "--") { positionals.push(...rest); break; }
    if (!/^-./.test(arg)) { if (!allowPositionals) bad("ERR_PARSE_ARGS_UNEXPECTED_POSITIONAL", `Unexpected argument '${arg}'. This command does not take positional arguments`); positionals.push(arg); continue; }
    const long = arg.startsWith("--");
    const [head, ...tail] = long ? arg.slice(2).split("=") : [arg.slice(1, 2)];
    const inline = long ? (tail.length ? tail.join("=") : undefined) : arg.length > 2 ? arg.slice(2) : undefined;
    let name = long ? head : Object.keys(options).find((k) => options[k].short === head) ?? head;
    if (allowNegative && long && name.startsWith("no-") && options[name.slice(3)]?.type === "boolean") { set(name.slice(3), false); continue; }
    const flag = options[name];
    if (!flag && strict) bad("ERR_PARSE_ARGS_UNKNOWN_OPTION", `Unknown option '${long ? `--${head}` : `-${head}`}'${allowPositionals ? `. To specify a positional argument starting with a '-', place it at the end of the command after '--', as in '-- "${arg}"` : ""}`);
    name = String(name);
    if (flag?.type === "string") {
      const value = inline ?? (rest.length && !/^-./.test(rest[0]) ? rest.shift() : undefined);
      if (value === undefined) bad("ERR_PARSE_ARGS_INVALID_OPTION_VALUE", `Option '${flag.short ? `-${flag.short}, ` : ""}--${name} <value>' argument missing`);
      set(name, value);
    } else {
      if (flag && inline !== undefined && long) bad("ERR_PARSE_ARGS_INVALID_OPTION_VALUE", `Option '--${name}' does not take an argument`);
      set(name, inline !== undefined && long ? inline : true);
      if (!long && inline) rest.unshift(`-${inline}`);
    }
  }
  for (const [name, flag] of Object.entries(options)) if (flag.default !== undefined && !(name in values)) values[name] = flag.default;
  return { values, positionals };
};
const util = {
  promisify, format, inspect: Object.assign(inspect, { custom: Symbol.for("nodejs.util.inspect.custom") }), parseArgs,
  callbackify: (run: Any) => (...args: unknown[]) => { const done = args.pop() as Any; (run(...args) as Promise<unknown>).then((v) => done(null, v), (e: unknown) => done(e)); },
  styleText: (_style: unknown, text: string) => text, stripVTControlCharacters: (x: string) => x.replace(/\x1b\[[0-9;]*m/g, ""), // eslint-disable-line no-control-regex
  isDeepStrictEqual: (a: unknown, b: unknown) => same(a, b), inherits: (a: Any, b: Any) => { Object.setPrototypeOf(a.prototype, b.prototype as object); }, deprecate: (f: Any) => f, debuglog: () => () => {},
  parseEnv: (text: string) => Object.fromEntries([...text.matchAll(/^\s*(?:export\s+)?([\w.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|`([^`]*)`|([^#\n]*))/gm)].map(([, k, a, b, c, d]) => [k, a !== undefined ? a.replace(/\\n/g, "\n") : b ?? c ?? d.trim()])),
  types: { isPromise: (x: unknown) => x instanceof Promise, isDate: (x: unknown) => x instanceof Date }, TextEncoder, TextDecoder,
};
const os = { EOL: "\n", platform: () => "linux", type: () => "Linux", arch: () => "x64", cpus: () => Array.from({ length: 4 }, () => ({ model: "CPU contoh", speed: 2000 })), availableParallelism: () => 4, totalmem: () => 8 * 2 ** 30, freemem: () => 3 * 2 ** 30, homedir: () => "/home/kamu", tmpdir: () => "/tmp", hostname: () => "contoh", uptime: () => 3600, userInfo: () => ({ username: "kamu", homedir: "/home/kamu" }) };
const url = {
  URL, URLSearchParams, fileURLToPath: (x: string | URL) => decodeURIComponent(new URL(x).pathname), pathToFileURL: (x: string) => new URL(`file://${encodeURI(path.resolve(CWD, x))}`),
  parse: (x: string) => { const u = new URL(x, "http://localhost"); return { protocol: null, host: null, hostname: null, href: x, search: u.search || null, query: u.search ? u.search.slice(1) : null, pathname: u.pathname, path: u.pathname + u.search, hash: u.hash || null }; }, format: String,
};

const began = Date.now();
const makeProcess = () => {
  const me = new EventEmitter();
  const pipe = () => ({ write: (x: unknown) => { const text = typeof x === "string" ? x : toText.call(x); if (text !== "\n") console.log(text.replace(/\n$/, "")); return true; }, isTTY: false, columns: 80, on() {}, once() {}, emit() {}, end() {} });
  return Object.assign(me, {
    argv: ["/usr/bin/node", `${CWD}/app.js`], execArgv: [], execPath: "/usr/bin/node", env: { HOME: "/home/kamu", PATH: "/usr/bin" } as Record<string, string | undefined>, pid: 4321, ppid: 4320, platform: "linux", arch: "x64",
    version: "v26.15.1", versions: { node: "26.15.1", v8: "14.6.202.33" }, release: { name: "node", lts: "Lithium" }, title: "node", exitCode: undefined as number | undefined, features: { typescript: "strip" },
    stdout: pipe(), stderr: pipe(), stdin: Readable.from([]), cwd: () => CWD, uptime: () => (Date.now() - began) / 1000, umask: () => 18,
    memoryUsage: Object.assign(() => ({ rss: 6e7, heapTotal: 2e7, heapUsed: 1e7, external: 2e6, arrayBuffers: 2e4 }), { rss: () => 6e7 }), cpuUsage: () => ({ user: 5e4, system: 1e4 }),
    hrtime: Object.assign(() => { const n = performance.now(); return [Math.floor(n / 1000), Math.floor((n % 1000) * 1e6)]; }, { bigint: () => BigInt(Math.floor(performance.now() * 1e6)) }),
    nextTick: (run: Any, ...args: unknown[]) => { queueMicrotask(() => { run(...args); }); }, emitWarning: (x: unknown) => { console.error(`(node:4321) Warning: ${String(x)}`); },
    exit: (code?: number) => { throw new Error(`Program dihentikan oleh process.exit(${code ?? ""})`); }, kill: (_pid: number, signal = "SIGTERM") => { setTimeout(() => { me.emit(signal, signal); }, 0); return true; },
    loadEnvFile: (file = ".env") => { for (const [k, v] of Object.entries(util.parseEnv(String(fs.readFileSync(file, "utf8"))))) process.env[k] ??= v; },
  });
};
let process = makeProcess();

/** `readline` untuk membaca berkas per baris. Tidak ada papan ketik di sini. */
const createInterface = ({ input }: { input: AsyncIterable<Uint8Array | string> & { destroy?: () => void } }) => {
  const me = new EventEmitter();
  let wanted = false;
  async function* lines() {
    let rest = "";
    const decoder = new TextDecoder();
    for await (const chunk of input) { rest += typeof chunk === "string" ? chunk : decoder.decode(chunk as Uint8Array, { stream: true }); const parts = rest.split(/\r?\n/); rest = parts.pop() ?? ""; yield* parts; }
    if (rest) yield rest;
  }
  setTimeout(() => { if (!wanted) void (async () => { for await (const line of lines()) me.emit("line", line); me.emit("close"); })(); }, 0);
  return Object.assign(me, { close: () => { input.destroy?.(); }, question: (_q: string, ...a: unknown[]) => { const done = a.pop(); if (typeof done === "function") (done as Any)(""); return Promise.resolve(""); }, setPrompt() {}, prompt() {}, [Symbol.asyncIterator]: () => { wanted = true; return lines(); } });
};
const collect = async (from: AsyncIterable<Uint8Array | string>) => { const all: Uint8Array[] = []; for await (const x of from) all.push(typeof x === "string" ? Buffer.from(x) : x); return Buffer.concat(all) as { toString: (enc?: string) => string }; };
const consumers = { buffer: collect, text: async (x: AsyncIterable<Uint8Array>) => (await collect(x)).toString("utf8"), json: async (x: AsyncIterable<Uint8Array>): Promise<unknown> => JSON.parse((await collect(x)).toString("utf8")) };
const streams = stream as unknown as { promises: object };

const timers = { setTimeout: sleep, setImmediate: (value?: unknown) => sleep(0, value), setInterval: async function* (ms = 1, value?: unknown) { for (;;) { await sleep(ms); yield value; } }, scheduler: { wait: sleep, yield: () => sleep(0) } };
class AsyncResource { runInAsyncScope(run: Any, me: unknown, ...args: unknown[]): unknown { return run.apply(me, args); } emitDestroy() { return this; } }
/** Event yang datang ditampung, lalu dibagikan lewat `for await`. */
async function* on(from: EventEmitter, name: string, o: { signal?: AbortSignal } = {}) {
  const queue: unknown[][] = [];
  let wake: (() => void) | undefined;
  const add = (...args: unknown[]) => { queue.push(args); wake?.(); };
  from.on(name, add);
  const stop = () => wake?.();
  o.signal?.addEventListener("abort", stop);
  try { for (;;) { while (queue.length) yield queue.shift(); if (o.signal?.aborted) throw Object.assign(new Error("The operation was aborted"), { name: "AbortError", code: "ABORT_ERR" }); await new Promise<void>((done) => { wake = done; }); } } finally { from.off(name, add); }
}
Object.assign(events, { on });

/** Seperti Node.js: nama yang berulang menjadi array, dan hasilnya tanpa prototype. */
function parseQuery(text: string) {
  const found: Record<string, string | string[]> = Object.create(null);
  for (const [name, value] of new URLSearchParams(text)) found[name] = name in found ? [found[name], value].flat() : value;
  return found;
}
const writeQuery = (from: Record<string, unknown>) => new URLSearchParams(Object.entries(from).flatMap(([name, value]) => [value].flat().map((one) => [name, String(one)]))).toString();

const quiet = () => ({ hasSubscribers: false, publish() {} });
const MODULES: Record<string, unknown> = {
  assert, "assert/strict": assert, buffer: { Buffer, Blob, constants: { MAX_LENGTH: 2 ** 53 - 1 } }, crypto, events, fs, "fs/promises": { ...promises, default: promises }, os, path, "path/posix": path, stream, "stream/promises": streams.promises, "stream/consumers": consumers, test: testModule,
  timers: { setTimeout, setInterval, clearTimeout, clearInterval, promises: timers }, "timers/promises": timers, url, util, perf_hooks: { performance }, readline: { createInterface }, "readline/promises": { createInterface }, async_hooks: { AsyncResource }, string_decoder: {},
  http: { ...http, Agent: class {}, globalAgent: {}, maxHeaderSize: 16384 }, https: {}, net: { isIP: (x: string) => (/^\d+(\.\d+){3}$/.test(x) ? 4 : x.includes(":") ? 6 : 0) }, tty: { isatty: () => false }, zlib: {}, diagnostics_channel: { channel: quiet, tracingChannel: () => ({ ...quiet(), start: quiet(), end: quiet(), asyncStart: quiet(), asyncEnd: quiet(), error: quiet() }) },
  querystring: { parse: parseQuery, decode: parseQuery, stringify: writeQuery, encode: writeQuery }, process: undefined, console: undefined, module: { createRequire: () => load, builtinModules: [] },
};
const OFF = ["https", "zlib", "async_hooks", "diagnostics_channel"];
const own: Record<string, (exports: object, module: { exports: unknown }) => void> = {};
const done: Record<string, { exports: unknown }> = {};
const packages = (self.__packages ??= {}) as Record<string, unknown>;

/** `inner` dipakai paket seperti Express, yang boleh memuat modul tiruan yang belum lengkap. */
function load(name: string, inner?: boolean): unknown {
  if (name.startsWith(".")) {
    const at = path.resolve(CWD, name);
    if (done[at]) return done[at].exports;
    if (own[at]) { const module = { exports: {} as unknown }; done[at] = module; own[at](module.exports as object, module); return module.exports; }
    if (at.endsWith(".json") && fs.existsSync(at)) return JSON.parse(String(fs.readFileSync(at, "utf8")));
    throw Object.assign(new Error(`Cannot find module '${at}' imported from ${CWD}/app.js`), { code: "ERR_MODULE_NOT_FOUND" });
  }
  const bare = name.replace(/^node:/, "");
  if (bare === "process") return process;
  if (bare === "console") return console;
  if (bare in MODULES && (inner || !OFF.includes(bare))) return MODULES[bare];
  if (packages[name]) return packages[name];
  throw new Error(`"${name}" tidak tersedia di dalam aplikasi ini. Jalankan kodenya dengan Node.js di komputermu.`);
}

// Express memeriksa keduanya saat dimuat.
Object.assign(self, { Buffer, process });
self.__require = (name: string) => load(name, true);
/** Dipanggil di awal setiap program: berkas bawaan latihan dan modul buatan pengguna. */
self.__node = (seed: Record<string, string>, modules: typeof own) => {
  reset(seed);
  resetTests();
  for (const [name, run] of Object.entries(modules)) own[path.resolve(CWD, name)] = run;
  process = makeProcess();
  if (".env" in seed) process.loadEnvFile();
  const say = console.log.bind(console);
  let pad = "";
  const log = (...args: unknown[]) => { say(pad + (args.length ? format(...args) : "").split("\n").join(`\n${pad}`)); };
  const counts: Record<string, number> = {};
  Object.assign(console, { log, info: log, warn: log, error: log, debug: log, dir: (x: unknown, o?: object) => { log(inspect(x, o)); }, table: (x: unknown, only?: string[]) => { log(table(x, only)); }, group: (...a: unknown[]) => { if (a.length) log(...a); pad += "  "; }, groupEnd: () => { pad = pad.slice(2); }, count: (k = "default") => { log(`${k}: ${counts[k] = (counts[k] ?? 0) + 1}`); } });
  const other = globalThis.fetch;
  Object.assign(self, {
    process, Buffer, global: self, require: (name: string) => load(name), __filename: `${CWD}/app.js`, __dirname: CWD, __meta: { url: `file://${CWD}/app.js`, filename: `${CWD}/app.js`, dirname: CWD, main: true, resolve: (x: string) => `file://${path.resolve(CWD, x)}` },
    setImmediate: (run: Any, ...args: unknown[]) => setTimeout(() => { run(...args); }, 0), clearImmediate: clearTimeout, hasilTes, tesGagal, fetch: http.localFetch(other),
  });
};
