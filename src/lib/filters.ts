import { create } from "zustand";
import { categories, lessons } from "../../content";
import type { Category, Lesson } from "./types";

export type LevelFilter = "all" | "beginner" | "intermediate";
export type StatusFilter = "all" | "todo" | "done" | "saved";
export type DurationFilter = "all" | "short" | "medium";
export type SortFilter = "default" | "shortest" | "title";

interface Filters {
  query: string;
  level: LevelFilter;
  status: StatusFilter;
  duration: DurationFilter;
  sort: SortFilter;
}
interface FilterState extends Filters {
  setFilter: (patch: Partial<Filters>) => void;
  resetFilters: () => void;
}

const defaults: Filters = { query: "", level: "all", status: "all", duration: "all", sort: "default" };

export const useFilterStore = create<FilterState>()((set) => ({
  ...defaults,
  setFilter: (patch) => set(patch),
  resetFilters: () => set(defaults),
}));

export const countActiveFilters = (s: Omit<Filters, "query">): number =>
  [s.level !== "all", s.status !== "all", s.duration !== "all", s.sort !== "default"].filter(Boolean).length;

export function findLessons(f: Filters, done: Record<string, string>, bookmarks: string[]): Lesson[] {
  const words = f.query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = lessons.filter((l) => {
    const text = `${l.title} ${l.summary} ${l.lang} ${l.blocks.map((b) => ("text" in b ? b.text : "items" in b ? b.items.flat().join(" ") : "")).join(" ")} ${l.troubles.map((x) => x.message).join(" ")}`.toLowerCase();
    return (f.level === "all" || l.level === f.level)
      && (f.status === "all" || (f.status === "todo" ? !done[l.id] : f.status === "done" ? Boolean(done[l.id]) : bookmarks.includes(l.id)))
      && (f.duration === "all" || (f.duration === "short" ? l.minutes <= 9 : l.minutes >= 10))
      && words.every((w) => text.includes(w));
  });
  if (f.sort === "shortest") return found.sort((a, b) => a.minutes - b.minutes);
  if (f.sort === "title") return found.sort((a, b) => a.title.localeCompare(b.title, "id"));
  return found;
}

export const categoryOf = (lesson: Lesson): Category | undefined => categories.find((c) => (lesson.category ? c.id === lesson.category : c.has?.(lesson)));
/** Isi kategori tidak berubah selama aplikasi berjalan, jadi cukup dicari sekali. */
const inside = new Map<Category, Lesson[]>();
export const lessonsIn = (category: Category): Lesson[] => {
  let list = inside.get(category);
  if (!list) inside.set(category, list = lessons.filter((l) => categoryOf(l) === category));
  return list;
};
