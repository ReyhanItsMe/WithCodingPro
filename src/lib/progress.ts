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

/** Jarak antarlevel bertambah 50 XP setiap naik. Tambah jumlahnya bersama nama di `levels.*` saat materi bertambah. */
export const LEVELS = Array.from({ length: 20 }, (_, n) => 25 * n * n + 75 * n);
export function levelOf(xp: number): { index: number; floor: number; next: number | null } {
  const index = LEVELS.findLastIndex((min) => xp >= min);
  return { index, floor: LEVELS[index], next: LEVELS[index + 1] ?? null };
}

export const LESSON_XP = 10;
/** Per materi yang dilewati lewat tes. Lebih kecil daripada belajar sungguhan. */
export const SKIP_XP = 2;
export const PROJECT_XP = 80;
export function exerciseXp(base: number, hintsUsed: number, sawSolution: boolean): number {
  if (sawSolution) return 5;
  return Math.max(5, Math.round(base * (1 - 0.2 * hintsUsed)));
}

export type Rarity = "bronze" | "silver" | "gold" | "legend";
export const BADGE_XP: Record<Rarity, number> = { bronze: 20, silver: 40, gold: 80, legend: 150 };

export interface BadgeFacts {
  lessons: number;
  exercises: number;
  modes: number;
  projects: number;
  longest: number;
  offline: boolean;
  noHelp: number;
  allExercises: boolean;
  totalExercises: number;
}
export interface BadgeDef {
  id: string;
  rarity: Rarity;
  xp: number;
  earned: (f: BadgeFacts) => boolean;
  progress: (f: BadgeFacts) => { value: number; target: number };
}
export const BADGES: BadgeDef[] = [
  { id: "first_lesson", rarity: "bronze", xp: BADGE_XP.bronze, earned: (f) => f.lessons >= 1, progress: (f) => ({ value: Math.min(1, f.lessons), target: 1 }) },
  { id: "first_exercise", rarity: "bronze", xp: BADGE_XP.bronze, earned: (f) => f.exercises >= 1, progress: (f) => ({ value: Math.min(1, f.exercises), target: 1 }) },
  { id: "offline", rarity: "bronze", xp: BADGE_XP.bronze, earned: (f) => f.offline, progress: (f) => ({ value: f.offline ? 1 : 0, target: 1 }) },
  { id: "all_modes", rarity: "silver", xp: BADGE_XP.silver, earned: (f) => f.modes >= 5, progress: (f) => ({ value: Math.min(5, f.modes), target: 5 }) },
  { id: "no_help", rarity: "silver", xp: BADGE_XP.silver, earned: (f) => f.noHelp >= 10, progress: (f) => ({ value: Math.min(10, f.noHelp), target: 10 }) },
  { id: "builder", rarity: "gold", xp: BADGE_XP.gold, earned: (f) => f.projects >= 1, progress: (f) => ({ value: Math.min(1, f.projects), target: 1 }) },
  { id: "streak_7", rarity: "gold", xp: BADGE_XP.gold, earned: (f) => f.longest >= 7, progress: (f) => ({ value: Math.min(7, f.longest), target: 7 }) },
  { id: "finisher", rarity: "legend", xp: BADGE_XP.legend, earned: (f) => f.allExercises, progress: (f) => ({ value: Math.min(f.totalExercises, f.exercises), target: Math.max(1, f.totalExercises) }) },
];

export const badgeXp = (badges: Record<string, string>): number =>
  BADGES.reduce((sum, badge) => sum + (badges[badge.id] ? badge.xp : 0), 0);
