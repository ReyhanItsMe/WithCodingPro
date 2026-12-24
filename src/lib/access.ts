/** Aturan materi terkunci dan tes lompat. Fungsi murni supaya mudah diuji. */
import { categories } from "../../content";
import { INTRO } from "../../content/id-ID/categories";
import { categoryOf, lessonsIn } from "./filters";
import type { Category, Exercise, Lesson } from "./types";

export interface Progress {
  lessons: Record<string, string>;
  exercises: Record<string, unknown>;
  /** Materi yang dilewati lewat tes, dengan tanggalnya. */
  skipped: Record<string, string>;
  /** Id materi dan kategori yang pernah terbuka. Yang ada di sini tidak dikunci lagi. */
  opened: string[];
}

export const needsOf = (category: Category): Category[] => (category.needs ?? []).flatMap((id) => categories.find((c) => c.id === id) ?? []);

/** Satu latihan benar, atau lulus tes, sudah cukup untuk membuka materi berikutnya. */
export const passed = (p: Progress, l: Lesson): boolean =>
  Boolean(p.skipped[l.id]) || (l.exercises.length === 0 ? Boolean(p.lessons[l.id]) : l.exercises.some((x) => p.exercises[x.id]));
/** Sudah dibaca, atau dilewati lewat tes. */
export const known = (p: Pick<Progress, "lessons" | "skipped">, id: string): boolean => Boolean(p.lessons[id] ?? p.skipped[id]);
/** Perkenalan harus selesai dibaca dulu. Progres lama tidak hilang, hanya menunggu di balik kunci. */
export const isIntro = (c?: Category): boolean => c?.id === INTRO;
const introOf = () => categories.filter(isIntro);
export const introDone = (p: Progress): boolean => introOf().every((c) => cleared(p, c));
/** Perkenalan ada di paling atas sampai selesai, lalu pindah ke paling bawah. */
export const orderedCategories = (p: Progress): Category[] => (introDone(p) ? [...categories.filter((c) => !isIntro(c)), ...introOf()] : categories);

const touched = (p: Progress, l: Lesson): boolean => Boolean(p.lessons[l.id]) || passed(p, l) || p.opened.includes(l.id);

export const cleared = (p: Progress, c: Category): boolean => lessonsIn(c).every((l) => passed(p, l));
export const missingNeeds = (p: Progress, c: Category): Category[] =>
  !isIntro(c) && !introDone(p) ? introOf() : needsOf(c).filter((n) => !cleared(p, n));
export const categoryOpen = (p: Progress, c: Category): boolean =>
  isIntro(c) || (introDone(p) && (p.opened.includes(c.id) || missingNeeds(p, c).length === 0 || lessonsIn(c).some((l) => touched(p, l))));

/** Id semua materi yang terbuka di kategori ini. */
export function openLessons(p: Progress, c: Category): Set<string> {
  if (!categoryOpen(p, c)) return new Set();
  const list = lessonsIn(c);
  const first = list.findIndex((l) => !passed(p, l));
  return new Set(list.filter((l, i) => i === 0 || i === first || touched(p, l) || passed(p, list[i - 1])).map((l) => l.id));
}
export const lessonOpen = (p: Progress, l: Lesson): boolean => {
  const c = categoryOf(l);
  return !c || openLessons(p, c).has(l.id);
};

/** Materi terbuka yang harus dikerjakan sekarang untuk menuju `c`. */
export function nextIn(p: Progress, c: Category): Lesson | undefined {
  if (!categoryOpen(p, c)) return nextIn(p, missingNeeds(p, c)[0]);
  const list = lessonsIn(c);
  return list.find((l) => !passed(p, l)) ?? list.find((l) => !known(p, l.id));
}
/** Materi yang disarankan untuk jalur pilihan pengguna. */
export function nextFor(p: Progress, lessons: Lesson[], tracks: string[]): Lesson | undefined {
  if (!introDone(p)) return nextIn(p, introOf()[0]);
  const goal = lessons.find((l) => tracks.includes(l.track) && !known(p, l.id));
  const c = goal && categoryOf(goal);
  if (!goal || !c) return goal;
  return lessonOpen(p, goal) ? goal : nextIn(p, c);
}

/** Id kategori yang syaratnya sudah terpenuhi, supaya materi baru di kategori syarat tidak menguncinya lagi. */
export const openedCategories = (p: Progress): string[] => categories.filter((c) => c.needs?.length && missingNeeds(p, c).length === 0).map((c) => c.id);

/** Data sebelum ada kunci: semua yang dulu dibaca, dilompati, atau disimpan tetap terbuka. */
export function openedBefore(p: Pick<Progress, "lessons" | "exercises"> & { bookmarks: string[] }): string[] {
  const opened = new Set(p.bookmarks);
  const read = (l: Lesson) => Boolean(p.lessons[l.id]) || l.exercises.some((x) => p.exercises[x.id]);
  for (const c of categories) {
    const list = lessonsIn(c);
    const last = list.findLastIndex(read);
    if (last >= 0) for (const l of list.slice(0, last + 2)) opened.add(l.id);
    if (c.needs?.length && needsOf(c).every((n) => lessonsIn(n).every(read))) opened.add(c.id);
  }
  return [...opened];
}

/** Sekelompok materi yang diwakili oleh soal yang sama. */
export interface Unit { name: string; lessons: Lesson[] }
export interface Question { exercise: Exercise; lesson: Lesson; unit: number }
export interface SkipTest { units: Unit[]; questions: Question[] }

const MAX_CATEGORY = 8;
const MAX_CHAPTER = 5;
const MIN_QUESTIONS = 3;
/** Bagian jawaban benar yang diperlukan untuk lulus. */
export const PASS_RATIO = 0.75;
export const needRight = (total: number): number => Math.ceil(total * PASS_RATIO);

export const chaptersOf = (c: Category): [string, Lesson[]][] => {
  const list = lessonsIn(c);
  return [...new Set(list.map((l) => l.chapter ?? ""))].map((name) => [name, list.filter((l) => (l.chapter ?? "") === name)]);
};
/** Kategori kecil lebih cepat dikerjakan langsung daripada dites. */
export const hasTest = (c: Category): boolean => chaptersOf(c).length >= 5;

const merge = (units: Unit[], max: number): Unit[] => {
  if (units.length <= max) return units;
  return Array.from({ length: max }, (_, i) => units.slice(Math.floor((i * units.length) / max), Math.floor(((i + 1) * units.length) / max)))
    .map((group) => ({ name: group.map((u) => u.name).join(", "), lessons: group.flatMap((u) => u.lessons) }));
};

/** Hanya materi yang belum lulus yang ditanyakan, jadi tes ulang tinggal berisi bagian yang lemah. */
export function testUnits(p: Progress, c: Category, chapter?: string): Unit[] {
  const left = (list: Lesson[]) => list.filter((l) => !passed(p, l));
  const groups = chaptersOf(c);
  const units = chapter === undefined
    ? groups.map(([name, list]) => ({ name, lessons: left(list) }))
    : left(groups.find(([name]) => name === chapter)?.[1] ?? []).map((l) => ({ name: l.title, lessons: [l] }));
  return merge(units.filter((u) => u.lessons.length > 0), chapter === undefined ? MAX_CATEGORY : MAX_CHAPTER);
}

/** Memilih soal acak. Soal yang belum pernah ditanyakan didahulukan, lalu yang jawabannya pendek. */
export function buildTest(units: Unit[], asked: string[], random: () => number = Math.random): SkipTest {
  const questions: Question[] = [];
  const used = new Set<string>();
  const total = units.length && Math.max(MIN_QUESTIONS, units.length);
  for (let i = 0; i < total; i++) {
    const unit = i % units.length;
    const pool = units[unit].lessons.flatMap((lesson) => lesson.exercises.map((exercise) => ({ exercise, lesson, unit, rank: random() + (asked.includes(exercise.id) ? 4 : 0) + (exercise.mode === "scratch" ? 2 : 0) }))).filter((x) => !used.has(x.exercise.id));
    if (pool.length === 0) continue;
    const { rank: _, ...pick } = pool.reduce((a, b) => (b.rank < a.rank ? b : a));
    used.add(pick.exercise.id);
    questions.push(pick);
  }
  return { units, questions: questions.sort((a, b) => a.unit - b.unit) };
}

export interface Grade { passed: boolean; right: number; weak: Unit[]; /** Id materi yang boleh dilewati. */ skip: string[] }
/** Kalau gagal, bagian yang semua soalnya benar tetap dianggap dikuasai. */
export function gradeTest({ units, questions }: SkipTest, answers: boolean[]): Grade {
  const right = questions.filter((_, i) => answers[i]).length;
  const ok = questions.length > 0 && right >= needRight(questions.length);
  const good = units.map((_, u) => questions.some((q) => q.unit === u) && questions.every((q, i) => q.unit !== u || answers[i]));
  return {
    passed: ok, right,
    weak: units.filter((_, u) => !good[u]),
    skip: units.filter((_, u) => ok || good[u]).flatMap((u) => u.lessons.map((l) => l.id)),
  };
}

/** Materi sesudah `l` yang sudah boleh dibuka. */
export function nextAfter(p: Progress, lessons: Lesson[], l: Lesson): Lesson | undefined {
  const next = lessons[lessons.indexOf(l) + 1];
  return next && (categoryOf(next) === categoryOf(l) || lessonOpen(p, next)) ? next : undefined;
}
/** Tes bab hanya berguna kalau ada lebih dari satu materi yang bisa dilewati. */
export const hasChapterTest = (p: Progress, c: Category, list: Lesson[]): boolean => {
  const open = openLessons(p, c);
  return chaptersOf(c).length > 1 && list.some((l) => open.has(l.id)) && list.filter((l) => !passed(p, l)).length > 1;
};
