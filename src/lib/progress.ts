/** Aturan XP, streak, dan lencana. Fungsi murni supaya mudah diuji. */
export interface Streak {
  current: number;
  longest: number;
  lastDay: string | null;
  freezes: number;
}

export const dayKey = (date = new Date()): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const dayNumber = (key: string): number => {
  const [y, m, d] = key.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 86_400_000;
};

export function touchStreak(streak: Streak, today: string): Streak {
  if (streak.lastDay === today) return streak;
  const gap = streak.lastDay ? dayNumber(today) - dayNumber(streak.lastDay) : Infinity;
  if (gap <= 0) return streak;
  const missed = gap - 1;
  const kept = missed <= streak.freezes;
  const current = kept ? streak.current + 1 : 1;
  const earned = current % 7 === 0 ? 1 : 0;
  return {
    current,
    longest: Math.max(streak.longest, current),
    lastDay: today,
    freezes: Math.min(2, (kept ? streak.freezes - missed : streak.freezes) + earned),
  };
}

/** Streak yang ditampilkan: nol jika sudah putus dan tidak tertolong freeze. */
export function visibleStreak(streak: Streak, today: string): number {
  if (!streak.lastDay) return 0;
  return dayNumber(today) - dayNumber(streak.lastDay) - 1 <= streak.freezes ? streak.current : 0;
}

export const LEVELS = [0, 100, 250, 450, 700];
export function levelOf(xp: number): { index: number; floor: number; next: number | null } {
  const index = LEVELS.findLastIndex((min) => xp >= min);
  return { index, floor: LEVELS[index], next: LEVELS[index + 1] ?? null };
}

export const LESSON_XP = 10;
export const PROJECT_XP = 80;
export function exerciseXp(base: number, hintsUsed: number, sawSolution: boolean): number {
  if (sawSolution) return 5;
  return Math.max(5, Math.round(base * (1 - 0.2 * hintsUsed)));
}

export type Rarity = "bronze" | "silver" | "gold" | "legend";
export interface BadgeFacts {
  lessons: number;
  exercises: number;
  modes: number;
  projects: number;
  longest: number;
  offline: boolean;
  noHelp: number;
  allExercises: boolean;
}
export const BADGES: { id: string; rarity: Rarity; earned: (f: BadgeFacts) => boolean }[] = [
  { id: "first_lesson", rarity: "bronze", earned: (f) => f.lessons >= 1 },
  { id: "first_exercise", rarity: "bronze", earned: (f) => f.exercises >= 1 },
  { id: "offline", rarity: "bronze", earned: (f) => f.offline },
  { id: "all_modes", rarity: "silver", earned: (f) => f.modes >= 5 },
  { id: "no_help", rarity: "silver", earned: (f) => f.noHelp >= 10 },
  { id: "builder", rarity: "gold", earned: (f) => f.projects >= 1 },
  { id: "streak_7", rarity: "gold", earned: (f) => f.longest >= 7 },
  { id: "finisher", rarity: "legend", earned: (f) => f.allExercises },
];
