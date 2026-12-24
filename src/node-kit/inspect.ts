/* Menampilkan nilai seperti `util.inspect` milik Node.js: kutip tunggal, spasi di dalam kurung, dan ganti baris jika kepanjangan. */
interface Ctx { seen: unknown[]; depth: number; at: number; pad: number; circular?: unknown }

const quote = (s: string) => {
  const mark = !s.includes("'") ? "'" : !s.includes('"') ? '"' : !s.includes("`") && !s.includes("${") ? "`" : "'";
  return mark + s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(mark === "'" ? /'/g : /$^/g, "\\'") + mark;
};
const isName = (k: string) => /^[a-zA-Z_][a-zA-Z_0-9]*$/.test(k);

const longestOf = (out: string[]) => Math.max(...out.map((x) => x.length));

/** Deretan pendek yang isinya lebih dari enam disusun dalam kolom. */
function group(out: string[], value: unknown[]): string[] {
  const extra = value.length > 100 ? 1 : 0;
  if (longestOf(out) > 80) return out;
  const lens = out.slice(0, out.length - extra).map((x) => x.length + 2);
  const longest = Math.max(...lens);
  const total = lens.reduce((a, b) => a + b, 0);
  if (longest * 3 >= 80 || (total / longest <= 5 && longest > 8)) return out;
  const biased = Math.max(longest - 3 - Math.sqrt(longest - total / out.length), 1);
  const columns = Math.min(Math.round(Math.sqrt(2.5 * biased * lens.length) / biased), Math.floor(80 / longest), 12, 15);
  if (columns <= 1) return out;
  const widths = Array.from({ length: columns }, (_, c) => Math.max(...lens.filter((_x, i) => i % columns === c)));
  const right = value.every((x) => typeof x === "number" || typeof x === "bigint");
  const rows: string[] = [];
  for (let i = 0; i < lens.length; i += columns) {
    const end = Math.min(i + columns, lens.length);
    let row = "";
    for (let j = i; j < end - 1; j++) row += right ? `${out[j]}, `.padStart(widths[j - i]) : `${out[j]}, `.padEnd(widths[j - i]);
    rows.push(row + (right ? out[end - 1].padStart(widths[end - 1 - i] - 2) : out[end - 1]));
  }
  return extra ? [...rows, out[out.length - 1]] : rows;
}

const errorText = (e: Error) => {
  const named = (e.stack ?? "").split("\n")[0].startsWith(e.name) || !e.message ? e.name : e.name;
  return e.message ? `${named}: ${e.message}` : named;
};

function show(v: unknown, ctx: Ctx, level: number): string {
  if (typeof v === "string") return quote(v);
  if (typeof v === "bigint") return `${v}n`;
  if (Object.is(v, -0)) return "-0";
  if (v === null || (typeof v !== "object" && typeof v !== "function")) return String(v);
  if (ctx.seen.includes(v)) { ctx.circular = v; return "[Circular *1]"; }
  const custom = (v as Record<symbol, unknown>)[Symbol.for("nodejs.util.inspect.custom")];
  if (typeof custom === "function") { const got: unknown = custom.call(v, ctx.depth - level, {}, inspect); return typeof got === "string" ? got : show(got, ctx, level); }
  const type = Object.prototype.toString.call(v).slice(8, -1);
  const proto = Object.getPrototypeOf(v) as { constructor?: { name?: string } } | null;
  const name = proto === null ? "[Object: null prototype]" : proto.constructor?.name ?? "";
  const keys = [...Object.keys(v), ...Object.getOwnPropertySymbols(v).filter((s) => Object.prototype.propertyIsEnumerable.call(v, s))];
  const list = Array.isArray(v);
  let open = "{", close = "}", base = "";
  let own: (string | symbol)[] = keys;
  if (v instanceof Uint8Array && "readUInt8" in v) return `<Buffer${Array.from(v.subarray(0, 50), (x) => ` ${x.toString(16).padStart(2, "0")}`).join("")}${v.length > 50 ? ` ... ${v.length - 50} more byte${v.length > 51 ? "s" : ""}` : ""}>`;
  const view = ArrayBuffer.isView(v) && type !== "DataView" ? (v as unknown as number[]) : undefined;
  if (list || view) {
    own = keys.filter((k) => typeof k === "symbol" || !/^\d+$/.test(k));
    open = list ? (name === "Array" ? "[" : `${name}(${(v as unknown[]).length}) [`) : `${name}(${view?.length}) [`;
    close = "]";
  } else if (typeof v === "function") {
    const cls = /^class\b/.test(Function.prototype.toString.call(v));
    const kind = Object.prototype.toString.call(v).slice(8, -1);
    const parent = cls ? (Object.getPrototypeOf(v) as { name?: string }).name : "";
    base = cls ? `[class ${v.name || "(anonymous)"}${parent ? ` extends ${parent}` : ""}]` : `[${kind}${v.name ? `: ${v.name}` : " (anonymous)"}]`;
  } else if (v instanceof Error || type === "Error") {
    const e = v as Error;
    base = `${errorText(e)}\n    at (jejak pemanggilan)`;
    if (level) base = `[${errorText(e)}]`;
    else base = errorText(e);
    if (e.cause !== undefined && !keys.includes("cause")) own = [...keys, "cause"];
    if (e instanceof AggregateError) own = [...own, "errors"];
  } else if (type === "Date") base = isNaN(+(v as Date)) ? "Invalid Date" : (v as Date).toISOString();
  else if (type === "RegExp") base = String(v);
  else if (type === "Promise") return "Promise { <pending> }";
  else if (type === "Map") open = `${name}(${(v as Map<unknown, unknown>).size}) {`;
  else if (type === "Set") open = `${name}(${(v as Set<unknown>).size}) {`;
  else if (type === "WeakMap" || type === "WeakSet") return `${type} { <items unknown> }`;
  else if (type === "URL") return `URL { ${String(v)} }`;
  else {
    const tag = (v as Record<symbol, unknown>)[Symbol.toStringTag];
    const label = `${name === "Object" ? "" : name}${typeof tag === "string" && tag && tag !== name ? ` [${tag}]` : ""}`.trim();
    if (label) open = `${label} {`;
  }
  if (base && !own.length) return base;
  const filled = own.length || (list || view ? (v as unknown[]).length : type === "Map" || type === "Set" ? (v as Set<unknown>).size : 0);
  if (level > ctx.depth && filled) return list ? "[Array]" : `[${name || "Object"}]`;
  ctx.seen.push(v);
  ctx.at = level;
  const inner = (x: unknown, indent = 2) => { ctx.pad += indent; const text = show(x, ctx, level + 1); ctx.pad -= indent; return text; };
  let out: string[] = [];
  if (list || view) {
    const items = (view ?? v) as unknown[];
    let holes = 0;
    const flush = () => { if (holes) out.push(`<${holes} empty item${holes > 1 ? "s" : ""}>`); holes = 0; };
    for (let i = 0; i < Math.min(items.length, 100); i++) { if (!(i in items)) { holes++; continue; } flush(); out.push(inner(items[i])); }
    flush();
    if (items.length > 100) out.push(`... ${items.length - 100} more item${items.length > 101 ? "s" : ""}`);
  } else if (type === "Map") out = [...(v as Map<unknown, unknown>)].map(([k, x]) => `${inner(k)} => ${inner(x)}`);
  else if (type === "Set") out = [...(v as Set<unknown>)].map((x) => inner(x));
  const grouped = out.length;
  for (const k of own) {
    const about = Object.getOwnPropertyDescriptor(v, k);
    const label = typeof k === "symbol" ? `[${String(k)}]` : k === "cause" && !keys.includes(k) ? "[cause]" : k === "errors" && !keys.includes(k) ? "[errors]" : isName(k) ? k : quote(k);
    out.push(`${label}: ${about?.get ? (about.set ? "[Getter/Setter]" : "[Getter]") : about?.set ? "[Setter]" : inner((v as Record<string | symbol, unknown>)[k], 2)}`);
  }
  ctx.seen.pop();
  const mark = ctx.circular === v ? "<ref *1> " : "";
  if (mark) ctx.circular = undefined;
  if (!out.length) return `${mark}${open === "{" || open === "[" ? open + close : `${open}${close}`}`;
  const count = out.length;
  if (list && grouped > 6 && own.length === 0) out = group(out, v as unknown[]);
  if (ctx.at - level < 3 && count === out.length) {
    const start = out.length + ctx.pad + open.length + base.length + 10;
    if (out.reduce((n, x) => n + x.length, out.length + start) <= 80) {
      const joined = out.join(", ");
      if (!joined.includes("\n")) return `${mark}${base ? `${base} ` : ""}${open} ${joined} ${close}`;
    }
  }
  const indent = `\n${" ".repeat(ctx.pad)}`;
  return `${mark}${base ? `${base} ` : ""}${open}${indent}  ${out.join(`,${indent}  `)}${indent}${close}`;
}

export function inspect(value: unknown, options: { depth?: number | null } = {}): string {
  return show(value, { seen: [], depth: options.depth === null ? Infinity : options.depth ?? 2, at: 0, pad: 0 }, 0);
}

export function format(...args: unknown[]): string {
  const [first, ...rest] = args;
  if (typeof first !== "string") return args.map((x) => (typeof x === "string" ? x : inspect(x))).join(" ");
  const text = rest.length ? first.replace(/%[sdifjoOc%]/g, (mark) => {
    if (mark === "%%") return "%";
    if (!rest.length) return mark;
    const x = rest.shift();
    if (mark === "%s") return typeof x === "string" ? x : typeof x === "object" && x !== null ? inspect(x, { depth: 0 }) : typeof x === "bigint" ? `${x}n` : String(x);
    if (mark === "%d") return String(Number(x));
    if (mark === "%i") return String(parseInt(String(x), 10));
    if (mark === "%f") return String(parseFloat(String(x)));
    if (mark === "%j") return JSON.stringify(x);
    return mark === "%c" ? "" : inspect(x);
  }) : first;
  return [text, ...rest.map((x) => (typeof x === "string" ? x : inspect(x)))].join(" ");
}

/** Tabel `console.table` dengan garis seperti di terminal. */
export function table(rows: unknown, only?: string[]): string {
  if (typeof rows !== "object" || rows === null) return format(rows);
  const list = Object.entries(rows);
  const columns = only ?? [...new Set(list.flatMap(([, x]) => (typeof x === "object" && x !== null ? Object.keys(x) : [])))];
  const plain = list.some(([, x]) => typeof x !== "object" || x === null);
  const head = ["(index)", ...columns, ...(plain ? ["Values"] : [])];
  const body = list.map(([k, x]) => [k, ...columns.map((c) => (typeof x === "object" && x !== null && c in x ? inspect((x as Record<string, unknown>)[c], { depth: 0 }) : "")), ...(plain ? [typeof x === "object" && x !== null ? "" : inspect(x)] : [])]);
  const widths = head.map((h, i) => Math.max(h.length, ...body.map((r) => r[i].length)) + 2);
  const line = (cells: string[]) => `│${cells.map((c, i) => ` ${c}`.padEnd(widths[i])).join("│")}│`;
  const rule = (a: string, b: string, c: string) => a + widths.map((w) => "─".repeat(w)).join(b) + c;
  return [rule("┌", "┬", "┐"), line(head), rule("├", "┼", "┤"), ...body.map(line), rule("└", "┴", "┘")].join("\n");
}
