import type { Block, Check, Exercise, Lang, Lesson, Mode, Trouble } from "../../../src/lib/types";
import outputs from "./outputs.json";
import { SOURCES } from "./sources";

/** Kunci keluaran contoh di `outputs.json`. Berubah setiap kali kodenya berubah. */
export function outputKey(code: string): string {
  let hash = 5381;
  for (let i = 0; i < code.length; i++) hash = ((hash * 33) ^ code.charCodeAt(i)) >>> 0;
  return hash.toString(36);
}

const MODES: Record<string, Mode> = { isi: "fill_blank", ganti: "replace_code", hapus: "delete_code", perbaiki: "fix_bug", tulis: "scratch" };
/** Awal editor kosong untuk setiap bahasa. */
const EMPTY: Partial<Record<Lang, string>> = { html: "<!-- Tulis kodemu di bawah ini -->\n", php: "<?php\n\n", sql: "-- Tulis perintahmu di bawah ini\n", bash: "# Tulis perintahmu di bawah ini\n", powershell: "# Tulis perintahmu di bawah ini\n", cmd: "REM Tulis perintahmu di bawah ini\n" };
/** Halaman contoh React, sama seperti `index.html` buatan Vite. */
const ROOT = '<div id="root"></div>';
const LANGS: Record<string, Lang> = { js: "javascript", ts: "tsx" };
const loose = (text: string) => text.trim().split(/\s+/).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\s*");
const split = (text: string, by: string) => text.split(by).map((x) => x.trim());

/** Baris yang ditandai: isian kosong, atau baris yang tidak ada lagi di penyelesaian. */
function marks(mode: Mode, starter: string, solution: string): number[] {
  if (mode === "scratch") return [];
  const kept = new Set(solution.split("\n").map((x) => x.trim()));
  return starter.split("\n").flatMap((line, i) => (line.includes("___") || (line.trim() && !kept.has(line.trim())) ? [i + 1] : []));
}

/**
 * Membaca materi JavaScript dari Markdown sederhana. Bentuk barisnya:
 * `# bab`, `## id | judul | ringkasan | menit | sumber`, `### subjudul`, `: potongan :: penjelasan`,
 * `- butir`, `1. langkah`, `> catatan`, `! pesan | arti | sebab | perbaikan`.
 * Pagar kode: `js`, `html`, `css`, `run` (dengan keluaran), `live` (html, js, css dipisah `---`), `banding` (salah, benar, alasan; bahasa lain: `banding php`),
 * `react` atau `react tsx` (kode, css) menampilkan `export default` di pratinjau,
 * `demo` (html, css; lebar layar: `demo 360,900`), bahasa lain memakai namanya, dan `out` untuk keluaran kode di atasnya.
 * `node` sama seperti `run`, tetapi memakai modul Node.js.
 * Latihan: `?? id | cara | judul | xp`, pagar `page`, `file nama` (berkas untuk latihan Node.js), `start`, `solve`, lalu `$ keluaran`, `= kode ==> nilai :: label`,
 * `@ selector :: label` (`@0` berarti tidak boleh ada, `@3` tepat tiga, `@ selector = tulisan` memeriksa isinya), `~ tulisan :: label`, `!~ tulisan :: label`,
 * `% kelas ==> potongan CSS :: label` (hasil kompiler Tailwind), dan `* petunjuk`.
 */
export function readLessons(text: string, base: Pick<Lesson, "track" | "lang" | "level" | "category" | "lib">, list: Record<string, { label: string; url: string }> = SOURCES): Lesson[] {
  const lessons: Lesson[] = [];
  const lines = text.split("\n");
  let chapter = "";
  let lesson: Lesson | undefined;
  let exercise: Exercise | undefined;
  const block = (b: Block) => lesson?.blocks.push(b);
  const check = (c: Check) => exercise?.checks.push(c);
  /** Butir yang berurutan digabung menjadi satu daftar. */
  const last = <T extends Block["t"]>(t: T, fresh: Extract<Block, { t: T }>, same = (_: Extract<Block, { t: T }>) => true) => {
    const end = lesson?.blocks.at(-1);
    if (end?.t === t && same(end as Extract<Block, { t: T }>)) return end as Extract<Block, { t: T }>;
    block(fresh);
    return fresh;
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    const mark = line.split(" ", 1)[0];
    const rest = line.slice(mark.length + 1);
    if (line.startsWith("```")) {
      const from = i + 1;
      while (lines[++i] !== "```") if (i >= lines.length) throw new Error(`Pagar tidak ditutup: ${line} di ${lesson?.id}`);
      const body = lines.slice(from, i).join("\n");
      const [a, b = "", c] = body.split(/\n---\n/);
      const [kind, extra] = line.slice(3).split(" ");
      if (exercise) {
        if (kind === "page") exercise.html = body;
        else if (kind === "file") exercise.files = { ...exercise.files, [extra]: body };
        else if (kind === "start") exercise.starter = body;
        else { exercise.solution = body; exercise.mark = marks(exercise.mode, exercise.starter, body); }
      } else if (kind === "run" || kind === "node") block({ t: "run", code: body, out: (outputs as Record<string, string>)[outputKey(body)] ?? "" });
      else if (kind === "live") block({ t: "live", html: a, js: b, css: c });
      else if (kind === "react") block({ t: "live", html: ROOT, js: a, css: b || undefined, react: extra === "tsx" ? "tsx" : "jsx" });
      else if (kind === "banding") block({ t: "compare", lang: extra ? LANGS[extra] ?? (extra as Lang) : "javascript", bad: a, good: b, why: c ?? "" });
      else if (kind === "demo") block({ t: "demo", code: a, css: b || undefined, widths: extra?.split(",").map(Number) });
      else if (kind === "out") { const end = lesson?.blocks.at(-1); if (end?.t !== "code") throw new Error(`Keluaran tanpa kode di ${lesson?.id}`); end.out = body; }
      else block({ t: "code", lang: LANGS[kind] ?? (kind as Lang), code: body });
    } else if (mark === "#") chapter = rest;
    else if (mark === "##") {
      const [id, title, summary, minutes, sources] = split(rest, " | ");
      exercise = undefined;
      lesson = { id, title, summary, minutes: Number(minutes), ...base, chapter, blocks: [], troubles: [], exercises: [], sources: split(sources, ",").map((key) => { if (!list[key]) throw new Error(`Sumber ${key} tidak ada`); return list[key]; }) };
      lessons.push(lesson);
    } else if (mark === "??") {
      const [id, mode, title, xp, own] = split(rest, " | ");
      const lang = (own as Lang | undefined) ?? base.lang;
      exercise = { id, mode: MODES[mode], lang, title, brief: "", starter: EMPTY[lang] ?? "// Tulis kodemu di bawah ini\n", solution: "", mark: [], checks: [], hints: [], xp: Number(xp), ...(base.lib === "node" && (lang === "javascript" || lang === "tsx") ? { files: {} } : {}) };
      lesson?.exercises.push(exercise);
    } else if (exercise) {
      const [body, label = ""] = split(rest, " :: ");
      if (mark === "$") {
        const old = exercise.checks.find((c) => c.kind === "console");
        if (old?.kind === "console") old.lines.push(rest);
        else check({ kind: "console", lines: [rest] });
      } else if (mark === "=") {
        const [expr, value] = split(body, " ==> ");
        check({ kind: "expr", expr, equals: JSON.parse(value), label: label || `${expr} menghasilkan ${value}` });
      } else if (mark === "%") {
        const [name, css] = split(body, " ==> ");
        check({ kind: "tailwind", name, pattern: loose(css), label });
      } else if (mark === "~" || mark === "!~") check({ kind: "source", pattern: loose(body), label, absent: mark === "!~" });
      else if (/^@\d*$/.test(mark)) {
        const [selector, text] = split(body, " = ");
        check({ kind: "dom", selector, text, label, count: mark === "@" ? undefined : Number(mark.slice(1)) });
      }
      else if (mark === "*") exercise.hints.push(rest);
      else exercise.brief += (exercise.brief && " ") + line;
    } else if (mark === "###") block({ t: "h", text: rest });
    else if (mark === ":") last("parts", { t: "parts", items: [] }).items.push(split(rest, " :: ") as [string, string]);
    else if (mark === "-") last("list", { t: "list", items: [] }, (x) => !x.ordered).items.push(rest);
    else if (/^\d+\.$/.test(mark)) last("list", { t: "list", items: [], ordered: true }, (x) => Boolean(x.ordered)).items.push(rest);
    else if (mark === ">") block({ t: "note", text: rest });
    else if (mark === "!") {
      const [message, meaning, cause, fix] = split(rest, " | ");
      lesson?.troubles.push({ message, meaning, cause, fix } satisfies Trouble);
    } else block({ t: "p", text: line });
  }
  // Latihan React dijalankan jika ada pemeriksaan selain tulisan kodenya.
  for (const x of lessons.flatMap((l) => l.exercises)) if ((x.lang === "jsx" || x.lang === "tsx") && x.checks.some((c) => c.kind !== "source")) x.html ??= ROOT;
  return lessons;
}
