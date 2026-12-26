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

/** Hari yang terlewat di antara dua tanggal, tanpa menghitung hari libur. */
export function missedDays(lastDay: string, today: string, holidays: number[] = []): number {
  let missed = 0;
  for (let d = dayNumber(lastDay) + 1; d < dayNumber(today); d++) if (!holidays.includes(new Date(d * 86_400_000).getUTCDay())) missed += 1;
  return missed;
}

export function touchStreak(streak: Streak, today: string, holidays: number[] = []): Streak {
  if (streak.lastDay === today) return streak;
  const gap = streak.lastDay ? dayNumber(today) - dayNumber(streak.lastDay) : Infinity;
  if (gap <= 0) return streak;
  const missed = streak.lastDay ? missedDays(streak.lastDay, today, holidays) : Infinity;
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

/** Streak yang ditampilkan: nol jika sudah putus dan tidak tertolong freeze. Hari libur tidak memutusnya. */
export function visibleStreak(streak: Streak, today: string, holidays: number[] = []): number {
  if (!streak.lastDay) return 0;
  return missedDays(streak.lastDay, today, holidays) <= streak.freezes ? streak.current : 0;
}

/** Naik ke level 2 butuh 500 XP, lalu jaraknya bertambah 20 XP setiap naik. Level 50 kira-kira setara menuntaskan hampir semua materi. Namanya ada di `levels.*`. */
export const LEVELS = Array.from({ length: 50 }, (_, n) => 10 * n * n + 490 * n);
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
  /** Jumlah menit belajar, dan menit di hari terbaik. */
  minutes: number;
  bestDay: number;
  activeDays: number;
  /** Hari yang mencapai target menit. */
  goalDays: number;
  /** Sabtu dan Minggu yang sama-sama dipakai belajar. */
  weekends: number;
  skipped: number;
  /** Id kategori yang semua materinya sudah dibaca, tanpa perkenalan. */
  categories: string[];
  totalCategories: number;
  level: number;
  /** Jam sekarang, untuk lencana waktu belajar. */
  hour: number;
}
export interface BadgeDef {
  id: string;
  rarity: Rarity;
  xp: number;
  earned: (f: BadgeFacts) => boolean;
  progress: (f: BadgeFacts) => { value: number; target: number };
}
const badge = (id: string, rarity: Rarity, count: (f: BadgeFacts) => number, target: number | ((f: BadgeFacts) => number)): BadgeDef => {
  const goal = (f: BadgeFacts) => Math.max(1, typeof target === "number" ? target : target(f));
  return { id, rarity, xp: BADGE_XP[rarity], earned: (f) => count(f) >= goal(f), progress: (f) => ({ value: Math.min(goal(f), count(f)), target: goal(f) }) };
};
/** Lencana bertingkat: `lessons_10`, `lessons_25`, dan seterusnya. */
const steps = (name: string, count: (f: BadgeFacts) => number, list: [number, Rarity][]): BadgeDef[] => list.map(([n, rarity]) => badge(`${name}_${n}`, rarity, count, n));
/** Kategori yang punya lencana sendiri. */
export const CATEGORY_BADGES: [string, Rarity][] = [
  ["html", "silver"], ["css", "silver"], ["bootstrap", "silver"], ["tailwind", "gold"], ["javascript", "silver"], ["javascript-lanjutan", "gold"], ["react", "gold"], ["frontend", "gold"],
  ["nodejs", "gold"], ["php", "silver"], ["database", "silver"], ["database-php", "silver"], ["backend", "gold"], ["fullstack-php", "legend"], ["git", "gold"], ["cli", "gold"], ["express", "gold"], ["java", "gold"],
];
export const BADGES: BadgeDef[] = [
  badge("first_lesson", "bronze", (f) => f.lessons, 1),
  badge("first_exercise", "bronze", (f) => f.exercises, 1),
  badge("offline", "bronze", (f) => Number(f.offline), 1),
  badge("dawn", "bronze", (f) => Number(f.hour >= 4 && f.hour < 6), 1),
  badge("night", "bronze", (f) => Number(f.hour >= 22 || f.hour < 2), 1),
  badge("jumper", "bronze", (f) => f.skipped, 1),
  badge("all_modes", "silver", (f) => f.modes, 5),
  badge("builder", "gold", (f) => f.projects, 1),
  ...steps("lessons", (f) => f.lessons, [[10, "bronze"], [25, "bronze"], [50, "silver"], [100, "silver"], [200, "gold"], [400, "gold"], [600, "legend"]]),
  ...steps("exercises", (f) => f.exercises, [[10, "bronze"], [50, "bronze"], [100, "silver"], [250, "silver"], [500, "gold"], [1000, "legend"]]),
  badge("no_help", "silver", (f) => f.noHelp, 10),
  ...steps("clean", (f) => f.noHelp, [[50, "silver"], [100, "gold"], [300, "legend"]]),
  ...steps("streak", (f) => f.longest, [[3, "bronze"], [7, "gold"], [14, "gold"], [30, "gold"], [60, "legend"], [100, "legend"], [365, "legend"]]),
  ...steps("days", (f) => f.activeDays, [[10, "bronze"], [30, "silver"], [100, "gold"]]),
  ...steps("time", (f) => Math.floor(f.minutes / 60), [[1, "bronze"], [10, "silver"], [50, "gold"], [100, "legend"]]),
  ...steps("focus", (f) => f.bestDay, [[30, "bronze"], [60, "silver"], [120, "gold"]]),
  ...steps("goal", (f) => f.goalDays, [[7, "silver"], [30, "gold"]]),
  ...steps("weekend", (f) => f.weekends, [[4, "silver"]]),
  ...steps("category", (f) => f.categories.length, [[1, "silver"], [3, "gold"], [5, "gold"], [10, "legend"]]),
  ...CATEGORY_BADGES.map(([id, rarity]) => badge(`cat_${id}`, rarity, (f) => Number(f.categories.includes(id)), 1)),
  ...steps("level", (f) => f.level, [[10, "silver"], [20, "gold"], [30, "gold"], [40, "legend"], [50, "legend"]]),
  badge("all_categories", "legend", (f) => f.categories.length, (f) => f.totalCategories),
  badge("finisher", "legend", (f) => (f.allExercises ? f.totalExercises : Math.min(f.exercises, f.totalExercises - 1)), (f) => f.totalExercises),
];

export const badgeXp = (badges: Record<string, string>): number =>
  BADGES.reduce((sum, badge) => sum + (badges[badge.id] ? badge.xp : 0), 0);
