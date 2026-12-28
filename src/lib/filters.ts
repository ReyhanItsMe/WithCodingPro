import { create } from "zustand";
import { categories, lessons } from "../../content";
import { groupOf, INTRO, type CategoryGroupId } from "../../content/id-ID/categories";
import type { Category, Lesson } from "./types";

export type LevelFilter = "all" | "beginner" | "intermediate";
export type StatusFilter = "all" | "todo" | "done" | "saved";
export type DurationFilter = "all" | "short" | "medium";
export type SortFilter = "default" | "shortest" | "title";
export type GroupFilter = "all" | CategoryGroupId | "intro";

interface Filters {
  query: string;
  level: LevelFilter;
  status: StatusFilter;
  duration: DurationFilter;
  sort: SortFilter;
  group?: GroupFilter;
}
interface FilterState extends Filters {
  setFilter: (patch: Partial<Filters>) => void;
  resetFilters: () => void;
}

const defaults: Filters = { query: "", level: "all", status: "all", duration: "all", sort: "default", group: "all" };

export const useFilterStore = create<FilterState>()((set) => ({
  ...defaults,
  setFilter: (patch) => set(patch),
  resetFilters: () => set(defaults),
}));

export const countActiveFilters = (s: Omit<Filters, "query">): number =>
  [s.level !== "all", s.status !== "all", s.duration !== "all", s.sort !== "default", Boolean(s.group && s.group !== "all")].filter(Boolean).length;

const categoryCache = new Map<Lesson, Category | undefined>();
export const categoryOf = (lesson: Lesson): Category | undefined => {
  if (!categoryCache.has(lesson)) categoryCache.set(lesson, categories.find((c) => (lesson.category ? c.id === lesson.category : c.has?.(lesson))));
  return categoryCache.get(lesson);
};
const categoryRank = new Map(categories.map((c, i) => [c, i]));

/** Teks yang ikut dicari dari satu blok. Kode tidak dimasukkan supaya indeks tetap kecil. */
const blockText = (b: Lesson["blocks"][number]): string => {
  switch (b.t) {
    case "p": case "h": case "note": return b.text;
    case "parts": return b.items.flat().join(" ");
    case "list": return b.items.join(" ");
    case "compare": return b.why;
    default: return "";
  }
};

interface SearchEntry {
  lesson: Lesson;
  category?: Category;
  /** Urutan kategori di kurikulum, lalu urutan materi di dalam kategorinya. */
  rank: number;
  order: number;
  categoryText: string;
  titleText: string;
  summaryText: string;
  text: string;
}

/**
 * Indeks pencarian dibangun sekali, bukan setiap ketikan.
 * Sebelumnya `findLessons` menggabungkan dan menurunkan huruf seluruh isi materi pada setiap panggilan,
 * sehingga satu huruf saja sudah terasa berat di HP.
 */
let searchIndex: SearchEntry[] | undefined;
const indexedLessons = (): SearchEntry[] => (searchIndex ??= lessons.map((lesson, order) => {
  const category = categoryOf(lesson);
  const categoryText = `${category?.id ?? ""} ${category?.name ?? ""} ${category?.about ?? ""}`.toLowerCase();
  const titleText = `${lesson.title} ${lesson.lang} ${lesson.chapter ?? ""} ${lesson.level}`.toLowerCase();
  const summaryText = `${lesson.summary} ${lesson.troubles.map((x) => `${x.message} ${x.meaning} ${x.cause} ${x.fix}`).join(" ")}`.toLowerCase();
  const bodyText = lesson.blocks.map(blockText).join(" ").toLowerCase();
  return {
    lesson, category, order,
    rank: category ? (categoryRank.get(category) ?? categories.length) : categories.length,
    categoryText, titleText, summaryText,
    text: `${categoryText} ${titleText} ${summaryText} ${bodyText}`,
  };
}));

/** Kecocokan yang lebih kuat didahulukan: kategori, lalu judul, lalu ringkasan, terakhir isi materi. */
const matchTier = (e: SearchEntry, words: string[]): number => {
  if (!words.length || words.every((w) => e.categoryText.includes(w))) return 0;
  if (words.every((w) => e.titleText.includes(w))) return 1;
  if (words.every((w) => e.summaryText.includes(w))) return 2;
  return 3;
};

export function findLessons(f: Filters, done: Record<string, string>, bookmarks: string[]): Lesson[] {
  const words = f.query.toLowerCase().split(/\s+/).filter(Boolean);
  const saved = f.status === "saved" ? new Set(bookmarks) : undefined;
  const hits: { entry: SearchEntry; tier: number }[] = [];
  for (const entry of indexedLessons()) {
    const l = entry.lesson;
    const cat = entry.category;
    if (f.level !== "all" && l.level !== f.level) continue;
    if (f.status === "todo" && done[l.id]) continue;
    if (f.status === "done" && !done[l.id]) continue;
    if (f.status === "saved" && !saved?.has(l.id)) continue;
    if (f.duration === "short" && l.minutes > 9) continue;
    if (f.duration === "medium" && l.minutes < 10) continue;
    if (f.group && f.group !== "all" && (f.group === "intro" ? cat?.id !== INTRO : cat === undefined || groupOf(cat.id) !== f.group)) continue;
    if (words.length && !words.every((w) => entry.text.includes(w))) continue;
    hits.push({ entry, tier: matchTier(entry, words) });
  }
  // Kategori dulu, baru materi di dalamnya. Urutan pilihan filter berlaku di dalam kategorinya.
  hits.sort((a, b) => {
    if (a.tier !== b.tier) return a.tier - b.tier;
    if (a.entry.rank !== b.entry.rank) return a.entry.rank - b.entry.rank;
    const x = a.entry.lesson, y = b.entry.lesson;
    if (f.sort === "shortest" && x.minutes !== y.minutes) return x.minutes - y.minutes;
    if (f.sort === "title") { const byTitle = x.title.localeCompare(y.title, "id"); if (byTitle) return byTitle; }
    return a.entry.order - b.entry.order;
  });
  return hits.map((h) => h.entry.lesson);
}
/** Isi kategori tidak berubah selama aplikasi berjalan, jadi cukup dicari sekali. */
const inside = new Map<Category, Lesson[]>();
export const lessonsIn = (category: Category): Lesson[] => {
  let list = inside.get(category);
  if (!list) inside.set(category, list = lessons.filter((l) => categoryOf(l) === category));
  return list;
};
