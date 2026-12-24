import { Buffer } from "buffer";
import path from "path-browserify";
import { Readable, Writable } from "readable-stream";

/* Sistem berkas di dalam memori. Isinya hilang setiap kali kode dijalankan ulang. */
interface Node { dir: boolean; data: Buffer; time: number; mode: number }
type Data = string | Uint8Array;
type Enc = string | { encoding?: string | null; flag?: string; recursive?: boolean; withFileTypes?: boolean; force?: boolean; highWaterMark?: number; start?: number; end?: number } | null;

export const CWD = "/proyek";
const files = new Map<string, Node>();
const MESSAGES: Record<string, [number, string]> = {
  ENOENT: [-2, "no such file or directory"], EEXIST: [-17, "file already exists"], EISDIR: [-21, "illegal operation on a directory"], ENOTDIR: [-20, "not a directory"], ENOTEMPTY: [-39, "directory not empty"],
};
const fail = (code: string, syscall: string, at: string, to?: string): never => {
  const [errno, text] = MESSAGES[code];
  const where = syscall === "read" ? "" : ` '${at}'${to ? ` -> '${to}'` : ""}`;
  throw Object.assign(new Error(`${code}: ${text}, ${syscall}${where}`), { errno, code, syscall, ...(where ? { path: at } : {}), ...(to ? { dest: to } : {}) });
};
const place = (p: unknown) => path.resolve(CWD, p instanceof URL ? decodeURIComponent(p.pathname) : String(p));
const raw = (p: unknown) => (p instanceof URL ? decodeURIComponent(p.pathname) : String(p));
const make = (dir: boolean, data = Buffer.alloc(0)): Node => ({ dir, data, time: Date.now(), mode: dir ? 0o40755 : 0o100644 });
const bytes = (data: Data, enc: Enc = "utf8") => (typeof data === "string" ? Buffer.from(data, (typeof enc === "string" ? enc : enc?.encoding ?? "utf8") as BufferEncoding) : Buffer.from(data));
const children = (dir: string) => [...files.keys()].filter((x) => x !== dir && path.dirname(x) === dir).map((x) => path.basename(x)).sort();
const parent = (p: unknown, syscall: string) => { if (!files.get(path.dirname(place(p)))?.dir) fail("ENOENT", syscall, raw(p)); };

export function reset(seed: Record<string, string>) {
  files.clear();
  for (const dir of ["/", CWD, "/tmp"]) files.set(dir, make(true));
  for (const [name, text] of Object.entries(seed)) { sync.mkdirSync(path.dirname(place(name)), { recursive: true }); files.set(place(name), make(false, Buffer.from(text))); }
}

const statOf = (p: unknown, syscall: string) => {
  const node = files.get(place(p)) ?? fail("ENOENT", syscall, raw(p));
  return {
    size: node.data.length, mode: node.mode, mtimeMs: node.time, mtime: new Date(node.time), birthtime: new Date(node.time), ctime: new Date(node.time), atime: new Date(node.time), ino: 1,
    isFile: () => !node.dir, isDirectory: () => node.dir, isSymbolicLink: () => false,
  };
};
const read = (p: unknown, syscall = "open") => {
  const node = files.get(place(p)) ?? fail("ENOENT", syscall, raw(p));
  if (node.dir) fail("EISDIR", "read", raw(p));
  return node.data;
};
const write = (p: unknown, data: Data, enc?: Enc, more = false) => {
  parent(p, "open");
  const old = files.get(place(p));
  if (old?.dir) fail("EISDIR", "open", raw(p));
  const flag = typeof enc === "object" ? enc?.flag : undefined;
  if (flag === "wx" && old) fail("EEXIST", "open", raw(p));
  files.set(place(p), make(false, (more || flag === "a") && old ? Buffer.concat([old.data, bytes(data, enc)]) : bytes(data, enc)));
};
const encoding = (enc?: Enc) => (typeof enc === "string" ? enc : enc?.encoding);

const sync = {
  readFileSync: (p: unknown, enc?: Enc) => { const data = read(p); const as = encoding(enc); return as ? data.toString(as as BufferEncoding) : Buffer.from(data); },
  writeFileSync: (p: unknown, data: Data, enc?: Enc) => write(p, data, enc),
  appendFileSync: (p: unknown, data: Data, enc?: Enc) => write(p, data, enc, true),
  existsSync: (p: unknown) => files.has(place(p)),
  accessSync: (p: unknown) => void (files.has(place(p)) || fail("ENOENT", "access", raw(p))),
  statSync: (p: unknown) => statOf(p, "stat"),
  lstatSync: (p: unknown) => statOf(p, "lstat"),
  mkdirSync: (p: unknown, options?: Enc) => {
    const at = place(p);
    if (typeof options === "object" && options?.recursive) {
      let first: string | undefined;
      for (let i = 1; i <= at.length; i++) if (i === at.length || at[i] === "/") { const dir = at.slice(0, i) || "/"; if (!files.has(dir)) { files.set(dir, make(true)); first ??= dir; } }
      return first;
    }
    if (files.has(at)) fail("EEXIST", "mkdir", raw(p));
    parent(p, "mkdir");
    files.set(at, make(true));
    return undefined;
  },
  readdirSync: (p: unknown, options?: Enc) => {
    const at = place(p);
    const node = files.get(at) ?? fail("ENOENT", "scandir", raw(p));
    if (!node.dir) fail("ENOTDIR", "scandir", raw(p));
    const o = typeof options === "object" ? options : null;
    const names = o?.recursive ? [...files.keys()].filter((x) => x !== at && x.startsWith(at === "/" ? "/" : `${at}/`)).map((x) => path.relative(at, x)).sort() : children(at);
    if (!o?.withFileTypes) return names;
    return names.map((x) => { const full = path.join(at, x); const dir = files.get(full)?.dir ?? false; return { name: path.basename(x), parentPath: path.join(raw(p), path.dirname(x)), isFile: () => !dir, isDirectory: () => dir, isSymbolicLink: () => false }; });
  },
  rmSync: (p: unknown, options?: Enc) => {
    const o = typeof options === "object" ? options : null;
    const at = place(p);
    const node = files.get(at);
    if (!node) { if (o?.force) return; fail("ENOENT", "lstat", raw(p)); }
    if (node?.dir && !o?.recursive) throw Object.assign(new Error(`Path is a directory: rm returned EISDIR (is a directory) ${raw(p)}`), { code: "ERR_FS_EISDIR" });
    for (const x of [...files.keys()]) if (x === at || x.startsWith(`${at}/`)) files.delete(x);
  },
  unlinkSync: (p: unknown) => { if (!files.has(place(p))) fail("ENOENT", "unlink", raw(p)); files.delete(place(p)); },
  rmdirSync: (p: unknown) => { const at = place(p); if (!files.has(at)) fail("ENOENT", "rmdir", raw(p)); if (children(at).length) fail("ENOTEMPTY", "rmdir", raw(p)); files.delete(at); },
  renameSync: (from: unknown, to: unknown) => {
    const a = place(from), b = place(to);
    if (!files.has(a) || !files.get(path.dirname(b))?.dir) fail("ENOENT", "rename", raw(from), raw(to));
    for (const [x, node] of [...files]) if (x === a || x.startsWith(`${a}/`)) { files.delete(x); files.set(b + x.slice(a.length), node); }
  },
  copyFileSync: (from: unknown, to: unknown) => { const data = files.get(place(from)) ?? fail("ENOENT", "copyfile", raw(from), raw(to)); files.set(place(to), make(false, Buffer.from(data.data))); },
  mkdtempSync: (prefix: string) => { const at = `${prefix}${Math.random().toString(36).slice(2, 8).padEnd(6, "x")}`; sync.mkdirSync(at); return at; },
  realpathSync: (p: unknown) => { sync.accessSync(p); return place(p); },
};

type Any = (...args: never[]) => unknown;
const later = <F extends Any>(f: F) => async (...args: Parameters<F>): Promise<Awaited<ReturnType<F>>> => { await new Promise((done) => setTimeout(done, 0)); return f(...args) as Awaited<ReturnType<F>>; };
const NAMES = Object.keys(sync).filter((x) => x !== "existsSync") as (keyof typeof sync)[];
const plain = (name: string) => name.replace(/Sync$/, "");

function createReadStream(p: unknown, enc?: Enc) {
  const o = typeof enc === "object" && enc ? enc : {};
  let at = o.start ?? 0;
  const stream = new Readable({
    highWaterMark: o.highWaterMark ?? 65536, encoding: (encoding(enc) ?? undefined) as BufferEncoding | undefined,
    read(size: number) {
      setTimeout(() => {
        try {
          const data = read(p);
          const end = Math.min(at + size, o.end === undefined ? data.length : o.end + 1, data.length);
          this.push(at >= end ? null : data.subarray(at, end));
          at = end;
        } catch (error) { this.destroy(error as Error); }
      }, 0);
    },
  });
  return Object.assign(stream, { path: raw(p) });
}
function createWriteStream(p: unknown, enc?: Enc) {
  const flags = typeof enc === "object" && enc ? (enc as { flags?: string }).flags : undefined;
  let error: Error | undefined;
  try { if (flags !== "a") write(p, ""); else if (!files.has(place(p))) write(p, ""); } catch (e) { error = e as Error; }
  const stream = new Writable({ write(chunk: Uint8Array, _enc: string, done: (e?: Error) => void) { try { write(p, chunk, null, true); done(); } catch (e) { done(e as Error); } } });
  if (error) stream.destroy(error);
  return Object.assign(stream, { path: raw(p) });
}

const handle = (p: string) => ({
  readFile: later((enc?: Enc) => sync.readFileSync(p, enc)), writeFile: later((data: Data, enc?: Enc) => write(p, data, enc)), appendFile: later((data: Data, enc?: Enc) => write(p, data, enc, true)),
  stat: later(() => statOf(p, "stat")), close: async () => {}, [Symbol.asyncDispose]: async () => {},
  createReadStream: (o?: Enc) => createReadStream(p, o), createWriteStream: (o?: Enc) => createWriteStream(p, o),
  readLines: async function* () { const text = read(p).toString("utf8"); for (const line of text.replace(/\n$/, "").split("\n")) yield line; },
});

const constants = { F_OK: 0, R_OK: 4, W_OK: 2, X_OK: 1 };
export const promises = {
  ...Object.fromEntries(NAMES.map((name) => [plain(name), later(sync[name] as Any)])), constants,
  open: later((p: string, flags = "r") => { if (flags === "r") read(p); else if (flags[0] === "w") write(p, "", { flag: flags }); else if (!files.has(place(p))) write(p, ""); return handle(p); }),
};
export const fs = {
  ...sync, constants, promises, createReadStream, createWriteStream,
  ...Object.fromEntries(NAMES.map((name) => [plain(name), (...args: unknown[]) => {
    const done = args.pop() as (error: unknown, value?: unknown) => void;
    if (typeof done !== "function") throw Object.assign(new TypeError(`The "cb" argument must be of type function. Received ${String(done)}`), { code: "ERR_INVALID_ARG_TYPE" });
    later(sync[name] as Any)(...(args as never[])).then((value) => done(null, value), (error: unknown) => done(error));
  }])),
};
