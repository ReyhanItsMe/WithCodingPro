import { readdirSync, readFileSync } from "node:fs";
import vm from "node:vm";
import { describe, expect, it } from "vitest";
import { lessons, projects, tracks } from "../content";
import { t } from "../src/lib/i18n";
import { compareVersions } from "../src/lib/native";
import { BADGES, exerciseXp, levelOf, touchStreak, visibleStreak } from "../src/lib/progress";
import { buildProgram, evaluate, type runJs } from "../src/lib/runner";
import { initial, parseBackup, serialize } from "../src/lib/store";

/** Menjalankan program worker yang sama persis di dalam node:vm. */
const runInVm: typeof runJs = async (code, exprs) => {
  const result: Awaited<ReturnType<typeof runJs>> = { logs: [], values: [] };
  const self = { postMessage: (m: { log?: string; error?: string; done?: typeof result.values }) => {
    if (m.log !== undefined) result.logs.push(m.log);
    if (m.error) result.error = m.error;
    if (m.done) result.values = m.done;
  } };
  const context = vm.createContext({ self });
  // Di worker, `console` adalah properti global `self`.
  const { source } = buildProgram(code, exprs);
  try {
    vm.runInContext(source.replace("self.console =", "globalThis.console = self.console ="), context, { timeout: 1000 });
  } catch (error) {
    result.error = String(error);
  }
  return result;
};

const exercises = lessons.flatMap((l) => l.exercises);
describe("materi", () => {
  it("punya id unik dan track yang tersedia", () => {
    const ids = [...lessons, ...exercises, ...projects].map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
    const ready = tracks.filter((x) => x.ready).map((x) => x.id);
    expect(lessons.every((l) => ready.includes(l.track))).toBe(true);
    expect(ready.every((id) => lessons.some((l) => l.track === id))).toBe(true);
  });
  it.each(exercises.map((x) => [x.id, x] as const))("%s: solusi lulus, kode awal gagal", async (_, x) => {
    const solved = await evaluate(x.checks, x.lang, x.solution, runInVm);
    expect(solved, JSON.stringify(solved)).toMatchObject({ passed: true });
    expect((await evaluate(x.checks, x.lang, x.starter, runInVm)).passed).toBe(false);
    expect(x.mark.every((n) => n <= x.starter.split("\n").length)).toBe(true);
  });
  it("contoh proyek lulus di setiap langkah", async () => {
    const steps = projects[0].steps;
    const link = steps[1].sample.replace("</article>", `${steps[2].sample}</article>`);
    for (const [i, code] of [steps[0].sample, steps[1].sample, link, steps[3].sample + link].entries())
      expect((await evaluate(steps[i].checks, "html", code)).passed).toBe(true);
  });
});

describe("progres", () => {
  const base = { current: 3, longest: 3, lastDay: "2026-12-20", freezes: 1 };
  it("menambah sekali per hari", () => {
    expect(touchStreak(base, "2026-12-20")).toBe(base);
    expect(touchStreak(base, "2026-12-21").current).toBe(4);
  });
  it("freeze menutup satu hari, dua hari memutus streak", () => {
    expect(touchStreak(base, "2026-12-22")).toMatchObject({ current: 4, freezes: 0 });
    expect(touchStreak(base, "2026-12-23").current).toBe(1);
    expect(visibleStreak(base, "2026-12-23")).toBe(0);
  });
  it("menghitung XP dan level", () => {
    expect(exerciseXp(25, 0, false)).toBe(25);
    expect(exerciseXp(25, 2, false)).toBe(15);
    expect(exerciseXp(25, 0, true)).toBe(5);
    expect(levelOf(99).index).toBe(0);
    expect(levelOf(100).index).toBe(1);
    expect(levelOf(9999).next).toBeNull();
  });
});

describe("cadangan dan versi", () => {
  it("bolak-balik tanpa kehilangan data", () => {
    const data = { ...initial, name: "Rani", xp: 40 };
    expect(parseBackup(serialize(data))).toEqual(data);
  });
  it("menolak file rusak atau asing", () => {
    expect(parseBackup("bukan json")).toBeNull();
    expect(parseBackup('{"app":"Lain","schema":1,"data":{}}')).toBeNull();
    expect(parseBackup(serialize({ ...initial, xp: "banyak" as never }))).toBeNull();
    expect(parseBackup(serialize({ ...initial, streak: {} as never }))).toBeNull();
  });
  it("membandingkan versi secara numerik", () => {
    expect(compareVersions("v0.10.0", "0.9.9")).toBeGreaterThan(0);
    expect(compareVersions("v0.1.0", "0.1.0")).toBe(0);
  });
});

describe("i18n", () => {
  it("semua kunci statis tersedia", () => {
    const files = readdirSync("src", { recursive: true, encoding: "utf8" }).filter((f) => /\.tsx?$/.test(f));
    const keys = files.flatMap((f) => [...readFileSync(`src/${f}`, "utf8").matchAll(/\bt\("([\w.]+)"/g)].map((m) => m[1]));
    expect(keys.length).toBeGreaterThan(50);
    expect(keys.filter((k) => t(k) === k)).toEqual([]);
    expect(BADGES.filter((b) => t(`badge.${b.id}.name`).startsWith("badge."))).toEqual([]);
  });
});
