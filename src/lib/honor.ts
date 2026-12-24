import { lessons } from "../../content";
import { dayKey } from "./progress";
import type { Data } from "./store";

/** Gelar untuk yang tidak pernah absen dan menuntaskan setiap materi yang dibaca. Nama ada di `honor.*`. */
export const HONORS = [
  { id: "spark", days: 3 },
  { id: "steady", days: 7 },
  { id: "disciplined", days: 14 },
  { id: "unstoppable", days: 30 },
  { id: "legend", days: 100 },
] as const;

type Source = Pick<Data, "days" | "lessons" | "exercises">;

/** Hari yang berisi kegiatan belajar. Data lama belum punya `days`, jadi tanggal materi dan latihan ikut dihitung. */
export const activeDays = (s: Source): Set<string> => new Set([...s.days, ...Object.values(s.lessons), ...Object.values(s.exercises).map((x) => x.day)]);

/** Hari berturut-turut tanpa absen dan tanpa bantuan freeze. Hari ini belum dihitung absen. */
export function perfectRun(days: Set<string>, now = new Date()): number {
  const at = (back: number) => dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - back));
  let back = days.has(at(0)) ? 0 : 1;
  let run = 0;
  while (days.has(at(back))) { run += 1; back += 1; }
  return run;
}

export interface HonorState {
  run: number;
  /** Materi yang dibaca dan semua latihannya selesai. */
  finished: number;
  read: number;
  current: (typeof HONORS)[number] | null;
  next: (typeof HONORS)[number] | null;
}
export function honorState(s: Source, now = new Date()): HonorState {
  const run = perfectRun(activeDays(s), now);
  // Perkenalan tidak punya latihan, jadi tidak ikut dihitung.
  const opened = lessons.filter((l) => s.lessons[l.id] && l.exercises.length > 0);
  const finished = opened.filter((l) => l.exercises.every((x) => s.exercises[x.id])).length;
  const tidy = opened.length > 0 && finished === opened.length;
  const reached = HONORS.filter((h) => run >= h.days);
  return { run, finished, read: opened.length, current: tidy ? reached.at(-1) ?? null : null, next: HONORS[tidy ? reached.length : Math.max(0, reached.length - 1)] ?? null };
}
