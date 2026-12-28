import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import vm from "node:vm";
import { webcrypto } from "node:crypto";
// @ts-expect-error jsdom tidak membawa tipe.
import { JSDOM } from "jsdom";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { outputKey } from "../content/id-ID/js/kit";
import { categories, lessonById, lessons, projectIdeas, projects, tools, tracks } from "../content";
import { INTRO } from "../content/id-ID/categories";
import { categoryOf, findLessons, lessonsIn } from "../src/lib/filters";
import { honorState, HONORS, perfectRun } from "../src/lib/honor";
import { t } from "../src/lib/i18n";
import { LANG_LABEL } from "../src/lib/highlight";
import { tailwindPage, unknownClasses } from "../src/lib/tailwind";
import { isTokenLang, tokenize } from "../src/lib/tokens";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { loadLib, usePage } from "../src/lib/libs";
import { compileReact } from "../src/lib/react-code";
import { usesPage } from "../src/lib/draft";
import { guardLoops } from "../src/lib/guard";
import { linkNotice, previewDoc } from "../src/lib/preview";
import { buildTest, categoryOpen, chaptersOf, cleared, gradeTest, hasChapterTest, hasTest, lessonOpen, needsOf, nextFor, nextIn, openLessons, orderedCategories, passed, testUnits } from "../src/lib/access";
import { APP_VERSION, compareVersions } from "../src/lib/native";
import { notesOf, parseNotes, pickUpdate, postpone, postponed, takeWhatsNew } from "../src/lib/update";
import { clock, mergeOrder, moveItem, shuffleFrom, step, titleOf } from "../src/lib/playlist";
import { BADGES, dayKey, exerciseXp, LEVELS, levelOf, touchStreak, visibleStreak } from "../src/lib/progress";
import { contentUpdatePending, dailyNote, introSeen, markIntroSeen, markSadFor } from "../src/lib/mascot";
import { buildProgram, evaluate, runNode, type runJs } from "../src/lib/runner";
import { bestOf, duration, firstDay, lastWeek, monthsBetween, oldestShift, seriesOf } from "../src/lib/stats";
import { computeBadgeFacts, initial, parseBackup, serialize, useStore } from "../src/lib/store";

/** Pustaka seperti kit Node.js besar, jadi cukup dibaca sekali. */
const scripts = new Map<string, vm.Script>();
const compiled = (lib: string) => scripts.get(lib) ?? scripts.set(lib, new vm.Script(lib)).get(lib)!;
/** Menjalankan program yang sama persis: di node:vm sebagai pengganti worker, atau di jsdom sebagai pengganti iframe. */
const runInVm = async (code: string, exprs: Parameters<typeof runJs>[1], settle = 0, html?: string, lib = ""): ReturnType<typeof runJs> => {
  const result: Awaited<ReturnType<typeof runJs>> = { logs: [], values: [] };
  return new Promise((resolve) => {
    const postMessage = (m: { log?: string; error?: string; done?: typeof result.values }) => {
      if (m.log !== undefined) result.logs.push(m.log);
      if (m.error) result.error = m.error;
      if (m.done) { result.values = m.done; setTimeout(() => resolve(result), result.error ? 0 : settle); }
    };
    /** Galat di dalam pengatur waktu dilaporkan seperti acara `error` di browser, bukan menghentikan tes. */
    const later = (run: (...a: unknown[]) => void, ms?: number, ...args: unknown[]) => setTimeout(() => { try { run(...args); } catch (error) { postMessage({ error: String(error) }); } }, ms);
    const extras = { setTimeout: later, clearTimeout, setInterval, clearInterval, queueMicrotask, structuredClone, Response, Headers, performance, TextEncoder, TextDecoder };
    try {
      if (html === undefined) {
        const context = vm.createContext({ ...extras, ReadableStream, WritableStream, TextDecoderStream, TextEncoderStream, crypto: webcrypto, Request, Blob, FormData, Event, EventTarget, DOMException, CompressionStream, AbortController, AbortSignal, URL, URLSearchParams, Intl, atob, btoa, postMessage });
        context.self = context;
        if (lib) compiled(lib).runInContext(context);
        vm.runInContext(buildProgram(code, exprs).source, context, { timeout: 1000 });
      } else {
        const { window: page } = new JSDOM(`<!doctype html><body>${html}</body>`, { runScripts: "outside-only", pretendToBeVisual: true });
        Object.assign(page, { structuredClone, Response, ...(lib.includes("react-dom") ? { Request, Headers, AbortController, AbortSignal } : {}), __post: postMessage, IntersectionObserver: class { observe() {} disconnect() {} } });
        page.addEventListener("error", (e: ErrorEvent) => { result.error ??= e.message; });
        // Chromium punya keduanya dan jsdom tidak. React memeriksanya saat dimuat.
        Object.assign(page.console, { timeStamp: () => {}, createTask: () => ({ run: (f: () => unknown) => f() }) });
        page.eval(lib);
        page.eval(buildProgram(guardLoops(code), exprs, true).source.replace(/const __post = .*;/, ""));
      }
    } catch (error) {
      result.error = String(error);
      resolve(result);
    }
  });
};

const bootstrapJs = readFileSync("node_modules/bootstrap/dist/js/bootstrap.bundle.min.js", "utf8");
const exercises = lessons.flatMap((l) => l.exercises);
describe("materi", () => {
  it("punya id unik dan track yang tersedia", () => {
    const ids = [...lessons, ...exercises, ...projects, ...projectIdeas, ...tools].map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
    const ready = tracks.filter((x) => x.ready).map((x) => x.id);
    expect(lessons.every((l) => ready.includes(l.track))).toBe(true);
    expect(ready.every((id) => lessons.some((l) => l.track === id))).toBe(true);
  });
  it("semua prasyarat ide proyek merujuk ke materi yang ada", () => {
    expect(projectIdeas.length).toBeGreaterThan(0);
    for (const idea of projectIdeas) {
      expect(idea.prerequisites.length).toBeGreaterThan(0);
      for (const id of idea.prerequisites) expect(lessonById.has(id)).toBe(true);
      if (idea.guidedProjectId) expect(projects.some((p) => p.id === idea.guidedProjectId)).toBe(true);
    }
  });
  it("semua tools punya sumber resmi https", () => {
    expect(tools.length).toBeGreaterThan(0);
    for (const tool of tools) {
      expect(tool.sources.length).toBeGreaterThan(0);
      for (const src of tool.sources) expect(src.url.startsWith("https://")).toBe(true);
    }
  });
  it("semua tautan tools diizinkan oleh capability Tauri", () => {
    const file = JSON.parse(readFileSync("src-tauri/capabilities/default.json", "utf8")) as { permissions: (string | { identifier: string; allow: { url: string }[] })[] };
    const allowed = file.permissions.flatMap((p) => (typeof p === "object" && p.identifier === "opener:allow-open-url" ? p.allow.map((x) => x.url) : []));
    expect([...tools, ...lessons].flatMap((x) => x.sources?.map((s) => s.url) ?? []).filter((url) => !allowed.includes(url))).toEqual([]);
  });
  it.each(exercises.map((x) => [x.id, x] as const))("%s: solusi lulus, kode awal gagal", async (_, x) => {
    const solved = await evaluate(x.checks, x.lang, x.solution, x.lang === "css" ? undefined : x.html, runInVm, x.files);
    expect(solved, JSON.stringify(solved)).toMatchObject({ passed: true });
    expect((await evaluate(x.checks, x.lang, x.starter, x.lang === "css" ? undefined : x.html, runInVm, x.files)).passed).toBe(false);
    expect(x.mark.every((n) => n <= x.starter.split("\n").length)).toBe(true);
  }, 30_000);
  it.each(Object.entries({ ...Object.fromEntries(categories.map((c) => [c.id, 1])), html: 24, css: 38, bootstrap: 38, tailwind: 60, javascript: 28, "javascript-lanjutan": 45, react: 90, nodejs: 70, backend: 55, "fullstack-node": 21 }))("materi kategori %s lengkap dan contohnya tidak salah tulis", (id, least) => {
    const found = lessonsIn(categories.find((c) => c.id === id)!);
    expect(found.length).toBeGreaterThanOrEqual(least);
    for (const l of found) {
      expect(l.chapter, l.id).toBeTruthy();
      if (id === INTRO) expect(l.exercises, l.id).toEqual([]);
      else expect(l.exercises.length, l.id).toBeGreaterThan(0);
      const texts = l.blocks.flatMap((b) => ("text" in b ? [b.text] : b.t === "parts" ? b.items.map((x) => x[1]) : b.t === "list" ? b.items : b.t === "compare" ? [b.why] : []));
      for (const text of texts) expect((text.match(/`/g) ?? []).length % 2, text).toBe(0);
      for (const b of l.blocks) if (b.t === "parts" || b.t === "list") {
        const keys = b.items.map((x) => (typeof x === "string" ? x : x[0]));
        expect(new Set(keys).size, `${l.id}: ${keys.join(" ")}`).toBe(keys.length);
      }
      for (const b of l.blocks) if (b.t === "demo") {
        const doc = new DOMParser().parseFromString(b.code, "text/html");
        const ids = [...doc.querySelectorAll("[id]")].map((x) => x.id);
        expect(new Set(ids).size, l.id).toBe(ids.length);
        expect(doc.querySelectorAll("img:not([alt])").length, l.id).toBe(0);
        for (const label of doc.querySelectorAll("label[for]")) expect(ids, l.id).toContain(label.getAttribute("for"));
      }
    }
  });
  it("contoh dan latihan Tailwind hanya memakai kelas yang ada", { timeout: 60_000 }, async () => {
    const wrong: string[] = [];
    const look = async (id: string, html: string, css?: string, js?: string) => {
      try { await tailwindPage(html, css, js); for (const name of await unknownClasses(html, css)) wrong.push(`${id}: ${name}`); }
      catch (error) { wrong.push(`${id}: ${String(error)}`); }
    };
    for (const l of lessons.filter((x) => x.lib === "tailwind")) {
      for (const b of l.blocks) {
        if (b.t === "demo") await look(l.id, b.code, b.css);
        if (b.t === "live") await look(l.id, b.react ? b.js.replace(/\$\{[^}]*\}/g, "").replace(/className=(?:\{`([^`]*)`\}|"([^"]*)")/g, 'class="$1$2"') : b.html, b.css, b.js);
        if (b.t === "code" && b.lang === "html" && /class="/.test(b.code)) await look(l.id, b.code, "@utility warna-merek { color: red; }");
      }
      for (const x of l.exercises) {
        if (x.lang === "html") await look(x.id, x.solution);
        if (x.lang === "css") await look(x.id, x.html ?? "", x.solution);
      }
    }
    expect(wrong).toEqual([]);
  });
  it("contoh hidup React berjalan tanpa galat", { timeout: 120_000 }, async () => {
    const kit = (await loadLib("react")).js;
    const wrong: string[] = [];
    for (const l of lessons) for (const b of l.blocks) {
      if (b.t !== "live" || !b.react) continue;
      const got = await runInVm(compileReact(b.js), [], 0, b.html, kit);
      if (got.error) wrong.push(`${l.id}: ${got.error}`);
    }
    expect(wrong).toEqual([]);
  });
  it("keluaran contoh JavaScript cocok dengan hasil sebenarnya", { timeout: 120_000 }, async () => {
    const all: Record<string, string> = {};
    const wrong: string[] = [];
    const play = async (l: (typeof lessons)[number], b: (typeof lessons)[number]["blocks"][number]) => {
      if ((b.t !== "run" && b.t !== "live") || (b.t === "live" && b.react)) return;
      const code = b.t === "run" ? b.code : b.js;
      const got = l.lib === "node" ? await runNode(code, [], 900, undefined, runInVm) : await runInVm(code, [], /setTimeout|setInterval|async|await|Promise|fetch|queueMicrotask/.test(code) ? 900 : 0, b.t === "live" ? b.html : undefined, l.lib === "bootstrap" ? bootstrapJs : "");
      if (b.t === "live") { if (got.error) wrong.push(`${l.id}: ${got.error}`); return; }
      const out = [...got.logs, ...(got.error ? [got.error] : [])].join("\n");
      all[outputKey(code)] = out;
      if (out !== b.out) wrong.push(`${l.id}: ${out}`);
    };
    const isNode = (l: (typeof lessons)[number]) => l.lib === "node";
    await Promise.all(lessons.filter((l) => !isNode(l)).flatMap((l) => l.blocks.map((b) => play(l, b))));
    // Kit Node.js berat dimuat, jadi hanya beberapa sekaligus supaya contoh yang mengukur waktu tidak terganggu.
    const queue = lessons.filter(isNode).flatMap((l) => l.blocks.map((b) => [l, b] as const));
    await Promise.all(Array.from({ length: 8 }, async () => { for (let next = queue.shift(); next; next = queue.shift()) await play(...next); }));
    // UPDATE_OUTPUTS=1 menulis ulang keluaran setelah contoh diubah.
    if (process.env.UPDATE_OUTPUTS) writeFileSync("content/id-ID/js/outputs.json", `${JSON.stringify(all, Object.keys(all).sort(), 1)}\n`);
    else expect(wrong).toEqual([]);
  });
  it("semua bahasa di materi dikenal aplikasi", () => {
    const used = new Set(lessons.flatMap((l) => [l.lang, ...l.blocks.flatMap((b) => ("lang" in b ? [b.lang] : [])), ...l.exercises.map((x) => x.lang)]));
    expect([...used].filter((lang) => !(lang in LANG_LABEL))).toEqual([]);
  });
  it("pewarnaan kode tidak mengubah tulisannya", () => {
    const code = lessons.flatMap((l) => [...l.blocks.flatMap((b) => ("code" in b && b.t === "code" ? [[b.lang, b.code] as const] : [])), ...l.exercises.map((x) => [x.lang, x.solution] as const)]).filter(([lang]) => isTokenLang(lang));
    expect(code.length).toBeGreaterThan(50);
    for (const [lang, text] of code) expect(tokenize(text, lang as Parameters<typeof tokenize>[1]).map((x) => x.text).join("")).toBe(text);
  });
  it("latihan bahasa yang tidak bisa dijalankan hanya memeriksa tulisannya", () => {
    expect(exercises.filter((x) => isTokenLang(x.lang) && x.checks.some((c) => c.kind !== "source")).map((x) => x.id)).toEqual([]);
  });
  it("contoh hidup JavaScript dikenali sebagai kode halaman di Sandbox", () => {
    expect(lessons.flatMap((l) => l.blocks.filter((b) => b.t === "live" && !b.react && !l.lib && !usesPage(b.js)).map(() => l.id))).toEqual([]);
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
  it("hari libur tidak memutus streak", () => {
    // base.lastDay Minggu 2026-12-20. Libur Senin (1) berarti absen Senin tidak dihitung.
    expect(touchStreak(base, "2026-12-22", [1])).toMatchObject({ current: 4, freezes: 1 });
    expect(visibleStreak(base, "2026-12-22", [1])).toBe(3);
    expect(visibleStreak(base, "2026-12-23", [1])).toBe(3);
    expect(visibleStreak(base, "2026-12-23", [])).toBe(0);
  });
  it("menghitung XP, level, dan progres lencana", () => {
    expect(exerciseXp(25, 0, false)).toBe(25);
    expect(exerciseXp(25, 2, false)).toBe(15);
    expect(exerciseXp(25, 0, true)).toBe(5);
    expect(levelOf(499).index).toBe(0);
    expect(levelOf(500).index).toBe(1);
    expect(levelOf(99_999).next).toBeNull();
    expect(LEVELS.slice(0, 5)).toEqual([0, 500, 1020, 1560, 2120]);
    expect(LEVELS).toHaveLength(50);
    expect(LEVELS.filter((_, i) => t(`levels.${i}`) === `levels.${i}`)).toEqual([]);
    const facts = computeBadgeFacts(initial, 0);
    for (const b of BADGES) expect(b.progress(facts).target).toBeGreaterThan(0);
    expect(new Set(BADGES.map((b) => b.id)).size).toBe(BADGES.length);
    expect(BADGES.flatMap((b) => [`badge.${b.id}.name`, `badge.${b.id}.how`]).filter((k) => t(k) === k)).toEqual([]);
  });
});

describe("maskot", () => {
  const source = { joined: "2026-12-01", days: ["2026-12-19"], minutes: {} as Record<string, number>, streak: { current: 3, longest: 3, lastDay: "2026-12-19", freezes: 0 }, holidays: [] as number[] };
  it("melewatkan hari libur saja tetap disambut hangat", () => {
    // Terakhir aktif Sabtu 19, Minggu 20 libur, dibuka lagi Senin 21.
    expect(dailyNote({ ...source, holidays: [0] }, "2026-12-21")).toMatchObject({ kind: "welcome", streak: 3 });
  });
  it("streak putus disambut sedih sekali, lalu semangat lagi", () => {
    localStorage.removeItem("withcodingpro-sad-for");
    expect(dailyNote(source, "2026-12-21")).toMatchObject({ kind: "sad", missed: 1 });
    markSadFor("2026-12-19");
    expect(dailyNote(source, "2026-12-21")?.kind).toBe("welcome");
    localStorage.removeItem("withcodingpro-sad-for");
  });
  it("hari libur hari ini tanpa belajar dilewati", () => {
    expect(dailyNote({ ...source, streak: { ...source.streak, lastDay: "2026-12-20" }, holidays: [1] }, "2026-12-21")).toBeNull();
  });
  it("sambutan materi hanya sekali per kategori", () => {
    localStorage.removeItem("withcodingpro-intro-seen");
    expect(introSeen("java")).toBe(false);
    markIntroSeen("java");
    expect(introSeen("java")).toBe(true);
    localStorage.removeItem("withcodingpro-intro-seen");
  });
  it("pengumuman materi baru hanya untuk pengguna lama yang belum melihatnya", () => {
    expect(contentUpdatePending(1, 2, "2026-12-20", "2026-12-23")).toBe(true);
    expect(contentUpdatePending(2, 2, "2026-12-20", "2026-12-23")).toBe(false);
    expect(contentUpdatePending(0, 2, "2026-12-23", "2026-12-23")).toBe(false);
    expect(contentUpdatePending(0, 2, "", "2026-12-23")).toBe(false);
  });
});

describe("kategori", () => {
  it("memuat setiap materi tepat satu kali", () => {
    expect(lessons.filter((l) => !categoryOf(l)).map((l) => l.id)).toEqual([]);
    expect(categories.flatMap((c) => lessonsIn(c)).length).toBe(lessons.length);
    expect(categories.filter((c) => lessonsIn(c).length === 0).map((c) => c.id)).toEqual([]);
  });
  it("punya banner yang ringan", () => {
    for (const c of categories) if (c.banner) expect(statSync(`public/${c.banner}`).size).toBeLessThan(80_000);
  });
  it("docker dan python punya materi pembuka", () => {
    for (const id of ["docker", "python"]) {
      const c = categories.find((x) => x.id === id);
      expect(c).toBeDefined();
      expect(lessonsIn(c!).length).toBeGreaterThan(0);
    }
  });
  it("menyaring materi menurut status dan kata", () => {
    const base = { query: "", level: "all", status: "all", duration: "all", sort: "default" } as const;
    const done = { [lessons[0].id]: "2026-12-20" };
    expect(findLessons({ ...base, status: "done" }, done, []).map((l) => l.id)).toEqual([lessons[0].id]);
    expect(findLessons({ ...base, status: "todo" }, done, []).length).toBe(lessons.length - 1);
    expect(findLessons({ ...base, query: "tidakadakatainisamasekali" }, done, [])).toEqual([]);
  });
  it("pencarian memprioritaskan kategori, baru urutan materi di dalamnya", () => {
    const base = { query: "", level: "all", status: "all", duration: "all", sort: "default" } as const;
    const cloudflare = lessonsIn(categories.find((c) => c.id === "cloudflare")!);
    const byCategoryWord = findLessons({ ...base, query: "cloudflare" }, {}, []);
    expect(byCategoryWord.slice(0, cloudflare.length).map((l) => l.id)).toEqual(cloudflare.map((l) => l.id));
    const intro = lessonsIn(categories.find((c) => c.id === INTRO)!);
    const everything = findLessons({ ...base, query: "" }, {}, []);
    expect(everything.slice(0, intro.length).map((l) => l.id)).toEqual(intro.map((l) => l.id));
    const byTitle = findLessons({ ...base, query: "", sort: "title" }, {}, []);
    expect(byTitle.slice(0, intro.length).map((l) => l.id)).toEqual([...intro].sort((a, b) => a.title.localeCompare(b.title, "id")).map((l) => l.id));
  });
});

describe("pratinjau HTML", () => {
  const parse = (code: string) => new DOMParser().parseFromString(previewDoc(code), "text/html");
  it("tidak menyisakan jalan untuk memuat halaman lain", () => {
    const doc = parse(`<base href="https://x.id"><meta http-equiv="refresh" content="0;url=/"><script>1</script><iframe src="/"></iframe><object data="/"></object>
      <a href="/kontak" target="_top" onclick="x()">a</a><svg><a xlink:href="/x"><text>b</text></a></svg><form action="/"><button formaction="/">k</button></form><img src="/kucing.png" alt="Kucing <b>">`);
    expect(doc.querySelectorAll("base, meta[http-equiv=refresh], script, iframe, object").length).toBe(0);
    expect([...doc.querySelectorAll("a")].map((a) => a.getAttribute("href"))).toEqual(["/kontak", null]);
    expect([...doc.querySelectorAll("a")].map((a) => a.getAttribute("data-wcp-href"))).toEqual(["/kontak", "/x"]);
    expect(doc.querySelectorAll("[onclick], [target], [action], [formaction]").length).toBe(0);
    expect(doc.querySelector("img")?.getAttribute("src")).toMatch(/^data:image\/svg/);
  });
  it("menjelaskan setiap jenis tautan", () => {
    expect(linkNotice("https://contoh.id/a?b")).toContain("contoh.id");
    expect(linkNotice("/kontak")).toContain("/kontak");
    expect(linkNotice("#atas")).toBeNull();
    for (const href of ["", "mailto:a@b.c", "javascript:alert(1)", "//x.id"]) expect(linkNotice(href)).toBeTruthy();
  });
});

describe("gelar", () => {
  const now = new Date(2026, 11, 23);
  const last = (n: number, from = 0) => Array.from({ length: n }, (_, i) => dayKey(new Date(2026, 11, 23 - from - i)));
  it("menghitung hari tanpa absen", () => {
    expect(perfectRun(new Set(last(4)), now)).toBe(4);
    expect(perfectRun(new Set(last(4, 1)), now)).toBe(4);
    expect(perfectRun(new Set([...last(2), ...last(5, 3)]), now)).toBe(2);
    expect(perfectRun(new Set(), now)).toBe(0);
  });
  it("hanya diberikan jika materi yang dibaca tuntas", () => {
    const intro = lessons[0];
    expect(honorState({ ...initial, days: last(7), lessons: { [intro.id]: "2026-12-23" } }, now).current).toBeNull();
    const lesson = lessons.find((l) => l.exercises.length > 0)!;
    const read = { ...initial, days: last(7), lessons: { [lesson.id]: "2026-12-23" } };
    expect(honorState(read, now).current).toBeNull();
    const all = Object.fromEntries(lesson.exercises.map((x) => [x.id, { day: "2026-12-23", xp: 1, clean: true }]));
    expect(honorState({ ...read, exercises: all }, now).current?.id).toBe("steady");
    expect(HONORS.filter((h) => t(`honor.${h.id}`) === `honor.${h.id}`)).toEqual([]);
  });
});

describe("bonus XP lencana", () => {
  // Lencana jam belajar ikut menambah XP, jadi jamnya dikunci di siang hari.
  beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 11, 23, 13) }); });
  afterAll(() => { vi.useRealTimers(); });
  it("masuk ke total XP satu kali saja", () => {
    useStore.setState(initial);
    useStore.getState().finishLesson(lessons[0].id);
    expect(useStore.getState().badges.first_lesson).toBeTruthy();
    expect(useStore.getState().xp).toBe(10 + 20);
    useStore.getState().finishLesson(lessons[1].id);
    expect(useStore.getState().xp).toBe(10 + 20 + 10);
    useStore.setState(initial);
  });
  it("ditambahkan ke data lama versi 1", async () => {
    const old = { ...initial, xp: 10, badges: { first_lesson: "2026-12-20" } };
    const file = JSON.parse(serialize(old)) as { schema: number };
    expect(parseBackup(JSON.stringify({ ...file, schema: 1 }))?.xp).toBe(30);
    expect(parseBackup(JSON.stringify(file))?.xp).toBe(10);
    localStorage.setItem("withcodingpro", JSON.stringify({ state: old, version: 1 }));
    await useStore.persist.rehydrate();
    expect(useStore.getState().xp).toBe(30);
    await useStore.persist.rehydrate();
    expect(useStore.getState().xp).toBe(30);
    useStore.setState(initial);
  });
});

describe("statistik", () => {
  const now = new Date(2026, 11, 23, 13);
  const minutes = { "2026-12-19": 90, "2026-12-21": 30, "2026-12-23": 15, "2026-11-02": 5 };
  it("menandai hari dengan waktu terbanyak", () => {
    const week = lastWeek(minutes, now);
    expect(week.map((x) => x.minutes)).toEqual([0, 0, 90, 0, 30, 0, 15]);
    expect(bestOf(week)).toBe(2);
    expect(bestOf(lastWeek({}, now))).toBe(-1);
  });
  it("menjumlahkan minggu, bulan, dan tahun", () => {
    expect(seriesOf(minutes, "week", 0, now)).toMatchObject({ total: 45, best: 0, now: 2 });
    expect(seriesOf(minutes, "week", -1, now)).toMatchObject({ total: 90, best: 5, now: -1 });
    expect(seriesOf(minutes, "month", 0, now)).toMatchObject({ total: 135, best: 18, now: 22 });
    expect(seriesOf(minutes, "month", -1, now).slots).toHaveLength(30);
    expect(seriesOf(minutes, "year", 0, now)).toMatchObject({ total: 140, best: 11, now: 11 });
  });
  it("tidak mundur melewati hari pertama", () => {
    expect(dayKey(firstDay({ ...initial, joined: "2026-12-05" }, now))).toBe("2026-12-05");
    expect(dayKey(firstDay({ ...initial, joined: "2026-12-05", minutes }, now))).toBe("2026-11-02");
    expect(dayKey(firstDay({ ...initial, joined: "" }, now))).toBe("2026-12-23");
    const first = new Date(2026, 11, 5);
    expect(monthsBetween(first, now)).toBe(0);
    expect(monthsBetween(first, new Date(2027, 0, 1))).toBe(1);
    expect(oldestShift("month", first, now)).toBe(-0);
    expect(oldestShift("week", first, now)).toBe(-3);
    expect(oldestShift("year", first, new Date(2027, 0, 1))).toBe(-1);
  });
  it("menulis lama waktu dengan jam dan menit", () => {
    expect([duration(45), duration(60), duration(90)]).toEqual(["45 menit", "1 jam", "1 jam 30 menit"]);
  });
});

describe("cadangan dan versi", () => {
  it("bolak-balik tanpa kehilangan data", () => {
    const data = { ...initial, name: "Sabrina", xp: 40, animations: false, sfx: false };
    expect(parseBackup(serialize(data))).toEqual(data);
  });
  it("menerima cadangan lama tanpa kolom preferensi baru", () => {
    const legacy = JSON.parse(serialize(initial)) as { data: Record<string, unknown> };
    delete legacy.data.animations;
    delete legacy.data.sfx;
    delete legacy.data.language;
    delete legacy.data.sfxVolume;
    delete legacy.data.profile;
    delete legacy.data.days;
    const restored = parseBackup(JSON.stringify(legacy));
    expect(restored).toEqual(initial);
  });
  it("menolak file rusak atau asing", () => {
    expect(parseBackup("bukan json")).toBeNull();
    expect(parseBackup('{"app":"Lain","schema":1,"data":{}}')).toBeNull();
    expect(parseBackup(serialize({ ...initial, xp: "banyak" as never }))).toBeNull();
    expect(parseBackup(serialize({ ...initial, streak: {} as never }))).toBeNull();
    expect(parseBackup(serialize({ ...initial, profile: { ...initial.profile, bio: 5 as never } }))).toBeNull();
  });
  it("hari libur ikut tersimpan dan divalidasi", () => {
    expect(parseBackup(serialize({ ...initial, holidays: [6, 0] }))?.holidays).toEqual([0, 6]);
    expect(parseBackup(serialize({ ...initial, holidays: [0, 1, 2, 3, 4, 5, 6] }))).toBeNull();
    expect(parseBackup(serialize({ ...initial, holidays: [7] }))).toBeNull();
  });
  it("membandingkan versi secara numerik", () => {
    expect(compareVersions("v0.10.0", "0.9.9")).toBeGreaterThan(0);
    expect(compareVersions("v0.1.0", "0.1.0")).toBe(0);
  });
  it("menganggap beta lebih lama daripada versi jadinya", () => {
    const order = ["0.1.9", "0.2.0-beta", "0.2.0-beta.2", "0.2.0-beta.10", "0.2.0", "0.2.1-beta"];
    expect([...order].reverse().sort(compareVersions)).toEqual(order);
  });
});

describe("pembaruan", () => {
  const page = "https://github.com/ReyhanItsMe/WithCodingPro/releases/";
  const release = (tag_name: string, more = {}) => ({ tag_name, draft: false, prerelease: false, body: `### Materi baru\n- Isi ${tag_name}`, assets: [] as { name: string; browser_download_url: string }[], ...more });
  it("membaca catatan rilis menjadi kelompok", () => {
    expect(parseNotes("Pembuka\n### Materi baru\r\n- Backend\n- React\n### Kosong\n### Perbaikan\n* Typo")).toEqual([{ title: "Materi baru", items: ["Backend", "React"] }, { title: "Perbaikan", items: ["Typo"] }]);
    expect(notesOf("1.0.0", "# x\n## 1.0.0-beta (a)\n- salah\n## 1.0.0 (b)\n- benar")).toEqual([{ title: "", items: ["benar"] }]);
  });
  it("punya catatan untuk versi sekarang", () => {
    expect(notesOf(APP_VERSION).map((g) => g.title)).toContain("Materi baru");
  });
  it("menawarkan versi terbaru beserta semua catatan yang terlewat", () => {
    const found = pickUpdate([release("v0.3.0"), release("v0.4.0"), release("v0.2.0-beta"), release("v0.9.0", { draft: true })], "0.2.0-beta", null);
    expect(found?.version).toBe("0.4.0");
    expect(found?.url).toBe(`${page}tag/v0.4.0`);
    expect(found?.notes.map((n) => n.version)).toEqual(["0.4.0", "0.3.0"]);
    expect(pickUpdate([release("v0.2.0-beta")], "0.2.0-beta", null)).toBeNull();
  });
  it("versi uji coba hanya untuk pemakai versi uji coba", () => {
    const list = [release("v0.3.0-beta", { prerelease: true })];
    expect(pickUpdate(list, "0.2.0", null)).toBeNull();
    expect(pickUpdate(list, "0.2.0-beta", null)?.version).toBe("0.3.0-beta");
  });
  it("memilih file yang cocok dan menolak alamat asing", () => {
    const asset = (name: string, base = page) => ({ name, browser_download_url: `${base}download/v0.3.0/${name}` });
    const list = [release("v0.3.0", { assets: [asset("a-android.apk"), asset("a-setup.exe", "https://jahat.id/")] })];
    expect(pickUpdate(list, "0.2.0", { os: "android", bits: 64, arch: "aarch64" } as never)?.url).toMatch(/-android\.apk$/);
    expect(pickUpdate(list, "0.2.0", { os: "android", bits: 32, arch: "arm" } as never)?.url).toMatch(/-android\.apk$/);
    expect(pickUpdate(list, "0.2.0", { os: "windows", bits: 64, arch: "x86_64" } as never)?.url).toBe(`${page}tag/v0.3.0`);
  });
  it("menunda satu versi, dan menampilkan catatan versi sekali saja", () => {
    postpone("0.3.0");
    expect([postponed("0.3.0"), postponed("0.4.0")]).toEqual([true, false]);
    localStorage.removeItem("withcodingpro-seen-version");
    expect(takeWhatsNew(false)).toBeNull();
    localStorage.removeItem("withcodingpro-seen-version");
    expect(takeWhatsNew(true)?.version).toBe(APP_VERSION);
    expect(takeWhatsNew(true)).toBeNull();
  });
});

describe("daftar lagu", () => {
  const track = (id: string) => ({ id, name: `${id}.mp3` });
  it("mempertahankan urutan buatan pengguna saat folder berubah", () => {
    expect(mergeOrder(["c", "hilang", "a"], [track("a"), track("b10"), track("b2"), track("c")])).toEqual(["c", "a", "b2", "b10"]);
  });
  it("memindahkan lagu ke atas dan ke bawah", () => {
    expect(moveItem(["a", "b", "c"], 0, 2)).toEqual(["b", "c", "a"]);
    expect(moveItem(["a", "b", "c"], 2, 0)).toEqual(["c", "a", "b"]);
  });
  it("mengacak tanpa pengulangan dan berputar di ujung daftar", () => {
    const queue = shuffleFrom(["a", "b", "c", "d"], "c");
    expect(queue[0]).toBe("c");
    expect([...queue].sort()).toEqual(["a", "b", "c", "d"]);
    expect(step(["a", "b"], "b", 1)).toBe("a");
    expect(step(["a", "b"], "a", -1)).toBe("b");
    expect(step([], null, 1)).toBeNull();
  });
  it("merapikan judul dan waktu", () => {
    expect(titleOf("Lagu_Senja.v2.mp3")).toBe("Lagu Senja.v2");
    expect(clock(125.9)).toBe("2:05");
    expect(clock(Number.NaN)).toBe("0:00");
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

describe("pratinjau", () => {
  it("halaman tanpa pustaka tidak dimuat ulang saat komponennya digambar ulang", async () => {
    Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
    const seen: unknown[] = [];
    const Probe = () => { seen.push(usePage(undefined, { html: "<p></p>", css: "p{}", js: "" })); return null; };
    const root = createRoot(document.createElement("div"));
    for (let i = 0; i < 3; i++) await act(async () => root.render(createElement(Probe, { key: "sama" })));
    expect(seen.length).toBeGreaterThan(2);
    expect(new Set(seen).size).toBe(1);
    await act(async () => root.unmount());
  });
});

describe("materi terkunci dan tes lompat", () => {
  const cat = (id: string) => categories.find((c) => c.id === id)!;
  const solve = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, { day: "2026-12-23", xp: 1, clean: true }]));
  const intro = lessonsIn(cat(INTRO));
  /** Pemula yang perkenalannya sudah selesai. */
  const start = { ...initial, lessons: Object.fromEntries(intro.map((l) => [l.id, "2026-12-23"])) };
  const first = (id: string) => lessonsIn(cat(id)).map((l) => l.exercises[0].id);

  it("perkenalan mengunci semuanya, termasuk yang sudah dibaca, dan progresnya kembali setelah selesai", () => {
    const html = lessonsIn(cat("html"));
    const old = { ...initial, lessons: { [html[0].id]: "2026-12-20" }, exercises: solve(first("html")), opened: ["css", ...html.map((l) => l.id)], pinned: ["css"] };
    expect(lessons.filter((l) => lessonOpen(old, l)).map((l) => l.id)).toEqual([intro[0].id]);
    expect(categories.filter((c) => categoryOpen(old, c)).map((c) => c.id)).toEqual([INTRO]);
    expect(nextFor(old, lessons, ["ai"])?.id).toBe(intro[0].id);
    expect(nextIn(old, cat("css"))?.id).toBe(intro[0].id);
    expect(orderedCategories(old)[0].id).toBe(INTRO);
    const half = { ...old, lessons: { ...old.lessons, [intro[0].id]: "2026-12-23" } };
    expect([lessonOpen(half, intro[1]), lessonOpen(half, html[0])]).toEqual([true, false]);
    const now = { ...old, lessons: { ...old.lessons, ...start.lessons } };
    expect(html.every((l) => lessonOpen(now, l)) && categoryOpen(now, cat("css"))).toBe(true);
    expect(orderedCategories(now).at(-1)?.id).toBe(INTRO);
    expect(orderedCategories(now).length).toBe(categories.length);
    expect(lessonOpen(now, intro[0])).toBe(true);
  });
  it("sematan bisa ditambah, dilepas, dan ikut di cadangan", () => {
    useStore.setState(initial);
    const { togglePin } = useStore.getState();
    for (const id of ["css", intro[0].id, "html", "css"]) togglePin(id);
    const s = useStore.getState();
    expect(s.pinned).toEqual(["html", intro[0].id]);
    expect(parseBackup(serialize(s))?.pinned).toEqual(s.pinned);
    const { pinned: _p, ...old } = initial;
    expect(parseBackup(JSON.stringify({ app: "WithCodingPro", schema: 3, data: old }))?.pinned).toEqual([]);
    useStore.setState(initial);
  });
  it("syarat kategori sah, dan semuanya bisa dicapai dari nol", () => {
    for (const c of categories) expect(needsOf(c).length, c.id).toBe(c.needs?.length ?? 0);
    expect(categories.some((c) => lessonById.has(c.id))).toBe(false);
    const p = { ...initial, lessons: {} as typeof initial.lessons, exercises: {} as typeof initial.exercises };
    for (const c of categories) {
      let step;
      while ((step = nextIn(p, c)) && !cleared(p, c)) {
        expect(lessonOpen(p, step), step.id).toBe(true);
        if (!step.exercises.length) p.lessons[step.id] = "2026-12-23";
        else p.exercises[step.exercises[0].id] = { day: "2026-12-23", xp: 1, clean: true };
      }
      expect(cleared(p, c), c.id).toBe(true);
    }
  });
  it("pemula hanya melihat materi pertama, lalu terbuka satu per satu", () => {
    expect(categories.filter((c) => categoryOpen(start, c)).map((c) => c.id)).toEqual([INTRO, "html", "php", "database", "java", "cpp", "rust", "go", "cli", "git", "docker", "python", "cloudflare", "ai-chatbot", "markdown", "vibe-engineering"]);
    const [a, b, c] = lessonsIn(cat("html"));
    expect([...openLessons(start, cat("html"))]).toEqual([a.id]);
    const read = { ...start, lessons: { ...start.lessons, [a.id]: "2026-12-23" } };
    expect(lessonOpen(read, b)).toBe(false);
    const done = { ...start, exercises: solve([a.exercises[0].id]) };
    expect([lessonOpen(done, b), lessonOpen(done, c)]).toEqual([true, false]);
    expect(categoryOpen({ ...start, exercises: solve(first("html")) }, cat("css"))).toBe(true);
    expect(categoryOpen({ ...start, exercises: solve(first("html").slice(1)) }, cat("css"))).toBe(false);
  });
  it("beranda menyarankan materi yang benar-benar terbuka", () => {
    for (const track of tracks.filter((x) => x.ready)) {
      const next = nextFor(start, lessons, [track.id]);
      expect(next && lessonOpen(start, next), track.id).toBe(true);
    }
  });
  it("setiap tes berisi 5 sampai 8 soal yang berbeda, dan tes ulang memakai soal lain", () => {
    const used = new Set(categories.flatMap((c) => c.needs ?? []));
    for (const c of categories.filter(hasTest)) {
      const units = testUnits(start, c);
      expect(units.flatMap((u) => u.lessons).length, c.id).toBe(lessonsIn(c).length);
      const one = buildTest(units, []);
      const ids = one.questions.map((q) => q.exercise.id);
      expect(ids.length, c.id).toBeGreaterThanOrEqual(5);
      expect(ids.length, c.id).toBeLessThanOrEqual(8);
      expect(new Set(ids).size).toBe(ids.length);
      expect(buildTest(units, ids).questions.filter((q) => ids.includes(q.exercise.id)), c.id).toEqual([]);
    }
    expect([...used].filter((id) => !hasTest(cat(id)))).toEqual(["ai-chatbot"]);
  });
  it("lulus membuka kategori berikutnya, gagal hanya menyisakan bagian yang lemah", () => {
    const html = cat("html");
    const test = buildTest(testUnits(start, html), []);
    const good = gradeTest(test, test.questions.map((_, i) => i !== 0));
    expect([good.passed, good.weak.length, good.skip.length]).toEqual([true, 1, lessonsIn(html).length]);
    const bad = gradeTest(test, test.questions.map((_, i) => i !== 0 && i !== 1 && i !== 4));
    expect(bad.passed).toBe(false);
    expect(bad.weak.map((u) => u.name)).toEqual([test.units[0].name, test.units[1].name, test.units[4].name]);
    const p = { ...start, skipped: Object.fromEntries(bad.skip.map((id) => [id, "2026-12-23"])) };
    expect(categoryOpen(p, cat("css"))).toBe(false);
    const again = buildTest(testUnits(p, html), test.questions.map((q) => q.exercise.id));
    expect(again.units.map((u) => u.name)).toEqual(bad.weak.map((u) => u.name));
    expect(again.questions.length).toBe(3);
    const weak = lessonsIn(html).filter((l) => !passed(p, l));
    expect(categoryOpen({ ...p, exercises: solve(weak.map((l) => l.exercises[0].id)) }, cat("css"))).toBe(true);
    expect(gradeTest(test, test.questions.map(() => false)).skip).toEqual([]);
  });
  it("tes bab hanya untuk bab yang sedang dijalani", () => {
    const html = cat("html");
    const chapters = chaptersOf(html);
    expect(chapters.map(([, list]) => hasChapterTest(start, html, list))).toEqual(chapters.map((_, i) => i === 0));
    const units = testUnits(start, html, chapters[0][0]);
    const { skip } = gradeTest(buildTest(units, []), Array(9).fill(true) as boolean[]);
    expect(skip).toEqual(chapters[0][1].map((l) => l.id));
    const p = { ...start, skipped: Object.fromEntries(skip.map((id) => [id, "2026-12-23"])) };
    expect(nextIn(p, html)?.id).toBe(chapters[1][1][0].id);
  });
  it("tes memberi XP kecil satu kali, dan yang pernah terbuka tidak terkunci lagi", () => {
    useStore.setState(start);
    const ids = lessonsIn(cat("html")).map((l) => l.id);
    expect(useStore.getState().finishTest(ids, ["x"])).toBe(ids.length * 2);
    expect(useStore.getState().finishTest(ids, ["x"])).toBe(0);
    const s = useStore.getState();
    expect([s.asked, s.opened.includes("css"), s.opened.includes("tailwind")]).toEqual([["x"], true, false]);
    expect(categoryOpen({ ...s, skipped: {} }, cat("css"))).toBe(true);
    expect(parseBackup(serialize(s))?.skipped).toEqual(s.skipped);
    useStore.setState(start);
  });
  it("pengguna lama tetap bisa membuka semua yang pernah dibacanya", async () => {
    const css = lessonsIn(cat("css"));
    const { skipped: _s, opened: _o, asked: _a, ...old } = { ...start, lessons: { ...start.lessons, [css[9].id]: "2026-12-20" }, bookmarks: [lessonsIn(cat("react"))[30].id] };
    localStorage.setItem("withcodingpro", JSON.stringify({ state: old, version: 2 }));
    await useStore.persist.rehydrate();
    const now = useStore.getState();
    expect(css.filter((l) => lessonOpen(now, l)).length).toBe(11);
    expect(lessonOpen(now, lessonById.get(old.bookmarks[0])!)).toBe(true);
    const file = JSON.stringify({ app: "WithCodingPro", schema: 2, data: old });
    expect(parseBackup(file)?.opened).toEqual(now.opened);
    useStore.setState(start);
  });
});
