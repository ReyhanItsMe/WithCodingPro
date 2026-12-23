import { create } from "zustand";

export type TrackFilter = string;
export type LevelFilter = "all" | "beginner" | "intermediate";
export type StatusFilter = "all" | "todo" | "done" | "saved";
export type DurationFilter = "all" | "short" | "medium";
export type SortFilter = "default" | "shortest" | "title";

interface FilterState {
  query: string;
  track: TrackFilter;
  level: LevelFilter;
  status: StatusFilter;
  duration: DurationFilter;
  sort: SortFilter;
  setFilter: (patch: Partial<Omit<FilterState, "setFilter" | "resetFilters">>) => void;
  resetFilters: () => void;
}

const defaults = {
  query: "",
  track: "all" as TrackFilter,
  level: "all" as LevelFilter,
  status: "all" as StatusFilter,
  duration: "all" as DurationFilter,
  sort: "default" as SortFilter,
};

export const useFilterStore = create<FilterState>()((set) => ({
  ...defaults,
  setFilter: (patch) => set(patch),
  resetFilters: () => set(defaults),
}));

export function countActiveFilters(s: Pick<FilterState, "track" | "level" | "status" | "duration" | "sort">): number {
  let count = 0;
  if (s.track !== "all") count += 1;
  if (s.level !== "all") count += 1;
  if (s.status !== "all") count += 1;
  if (s.duration !== "all") count += 1;
  if (s.sort !== "default") count += 1;
  return count;
}
