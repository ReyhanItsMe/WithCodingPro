import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { categories, exerciseById } from "../../content";
import { INTRO } from "../../content/id-ID/categories";
import { openedBefore, openedCategories } from "./access";
import { BADGES, badgeXp, dayKey, exerciseXp, LESSON_XP, levelOf, PROJECT_XP, SKIP_XP, touchStreak, type Streak } from "./progress";
import { activeDays } from "./honor";
import { doneCategories } from "./stats";
import type { DeviceMode } from "./types";

export interface Done {
  day: string;
  xp: number;
  clean: boolean;
}
/** Data diri. Semua opsional, string kosong berarti tidak diisi. */
export interface Profile {
  bio: string;
  dream: string;
  birthday: string;
  city: string;
  job: string;
  school: string;
  hobby: string;
  contact: string;
}
export const PROFILE_FIELDS = ["bio", "dream", "birthday", "city", "job", "school", "hobby", "contact"] as const satisfies readonly (keyof Profile)[];

export interface Data {
  onboarded: boolean;
  /** Hari pertama memakai aplikasi. Kosong di data lama. */
  joined: string;
  name: string;
  profile: Profile;
  device: DeviceMode;
  tracks: string[];
  goal: number;
  /** Hari libur seminggu: 0 = Minggu sampai 6 = Sabtu. Absen di hari ini tidak memutus streak. */
  holidays: number[];
  fontSize: number;
  previewPort: number;
  navHidden: boolean;
  ligatures: boolean;
  animations: boolean;
  sfx: boolean;
  sfxVolume: number;
  language: string;
  reminder: boolean;
  /** Mencari versi baru setiap aplikasi dibuka. */
  autoUpdate: boolean;
  xp: number;
  streak: Streak;
  /** Hari yang berisi kegiatan belajar, untuk kalender dan gelar. */
  days: string[];
  lessons: Record<string, string>;
  exercises: Record<string, Done>;
  projects: Record<string, { code: string; step: number; done: boolean }>;
  bookmarks: string[];
  /** Id materi dan kategori yang disematkan, yang terbaru di depan. */
  pinned: string[];
  /** Materi yang dilewati lewat tes, dengan tanggalnya. */
  skipped: Record<string, string>;
  /** Materi dan kategori yang pernah terbuka, supaya tidak terkunci lagi. */
  opened: string[];
  /** Latihan yang pernah muncul di tes lompat, supaya tes ulang memakai soal lain. */
  asked: string[];
  badges: Record<string, string>;
  minutes: Record<string, number>;
  offlineLesson: boolean;
}
interface Actions {
  set: (patch: Partial<Data>) => void;
  finishLesson: (id: string) => void;
  finishExercise: (id: string, hints: number, sawSolution: boolean) => number;
  openLesson: (id: string) => void;
  /** Mengembalikan XP yang didapat. */
  finishTest: (skip: string[], asked: string[]) => number;
  saveProject: (id: string, patch: { code?: string; step?: number }) => void;
  finishProject: (id: string) => void;
  toggleBookmark: (id: string) => void;
  togglePin: (id: string) => void;
  addMinute: () => void;
  restore: (raw: string) => boolean;
  reset: () => void;
}

export const initial: Data = {
  onboarded: false, joined: "", name: "",
  profile: { bio: "", dream: "", birthday: "", city: "", job: "", school: "", hobby: "", contact: "" },
  device: "mobile", tracks: ["web"], goal: 15, holidays: [], fontSize: 14, previewPort: 5790, navHidden: false, ligatures: false,
  animations: true, sfx: true, sfxVolume: 50, language: "id-ID", reminder: false, autoUpdate: true,
  xp: 0, streak: { current: 0, longest: 0, lastDay: null, freezes: 1 }, days: [],
  lessons: {}, exercises: {}, projects: {}, bookmarks: [], pinned: [], skipped: {}, opened: [], asked: [], badges: {}, minutes: {}, offlineLesson: false,
};

export function computeBadgeFacts(next: Pick<Data, "lessons" | "exercises" | "projects" | "offlineLesson" | "minutes" | "days" | "goal" | "skipped" | "xp">, longest: number, now = new Date()) {
  const done = Object.entries(next.exercises);
  const minutes = Object.values(next.minutes);
  const days = activeDays(next);
  const sunday = (key: string) => { const [y, m, d] = key.split("-").map(Number); return dayKey(new Date(y, m - 1, d + 1)); };
  return {
    lessons: Object.keys(next.lessons).length,
    exercises: done.length,
    modes: new Set(done.map(([id]) => exerciseById.get(id)?.exercise.mode).filter(Boolean)).size,
    projects: Object.values(next.projects).filter((p) => p.done).length,
    longest,
    offline: next.offlineLesson,
    noHelp: done.filter(([, d]) => d.clean).length,
    allExercises: [...exerciseById.keys()].every((id) => next.exercises[id]),
    totalExercises: exerciseById.size,
    minutes: minutes.reduce((a, b) => a + b, 0),
    bestDay: Math.max(0, ...minutes),
    activeDays: days.size,
    goalDays: minutes.filter((n) => n >= next.goal).length,
    weekends: [...days].filter((d) => new Date(`${d}T00:00:00`).getDay() === 6 && days.has(sunday(d))).length,
    skipped: Object.keys(next.skipped).length,
    categories: doneCategories(next.lessons).filter((id) => id !== INTRO),
    totalCategories: categories.length - 1,
    level: levelOf(next.xp).index + 1,
    hour: now.getHours(),
  };
}

/** Memberi lencana yang syaratnya sudah terpenuhi. Bonus XP-nya bisa menaikkan level, jadi diperiksa sampai tidak ada yang baru. */
function award(next: Data, longest: number): Pick<Data, "xp" | "badges"> {
  const badges = { ...next.badges };
  let xp = next.xp;
  for (let more = true; more;) {
    more = false;
    const facts = computeBadgeFacts({ ...next, xp }, longest);
    for (const badge of BADGES) {
      if (badges[badge.id] || !badge.earned(facts)) continue;
      badges[badge.id] = dayKey();
      xp += badge.xp;
      more = true;
    }
  }
  return { xp, badges };
}

/** Menggabungkan progres baru dengan streak hari ini dan lencana yang baru terbuka. */
function advance(state: Data, patch: Partial<Data>): Partial<Data> {
  const next = { ...state, ...patch };
  const today = dayKey();
  const streak = touchStreak(next.streak, today, next.holidays);
  const { xp, badges } = award(next, streak.longest);
  const days = next.days.includes(today) ? next.days : [...next.days, today];
  const opened = [...new Set([...next.opened, ...openedCategories(next)])];
  return { ...patch, xp, streak, badges, days, opened };
}

/** Data versi 1 mencatat lencana tanpa menambahkan bonus XP-nya. */
export const addMissedBadgeXp = <T extends Pick<Data, "xp" | "badges">>(data: T): T => ({ ...data, xp: data.xp + badgeXp(data.badges) });

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
/** Versi data tersimpan dan file cadangan. */
const SCHEMA = 3;
const OPTIONAL_PREFS = new Set(["animations", "sfx", "sfxVolume", "language", "profile", "days", "skipped", "opened", "asked", "pinned", "autoUpdate", "joined", "holidays"]);

/** Memeriksa isi backup sebelum menimpa progres. */
export function parseBackup(raw: string): Data | null {
  try {
    const file: unknown = JSON.parse(raw);
    if (!isRecord(file) || file.app !== "WithCodingPro" || ![1, 2, SCHEMA].includes(file.schema as number) || !isRecord(file.data)) return null;
    const data = file.data;
    for (const [key, sample] of Object.entries(initial)) {
      const value = data[key];
      if (value === undefined) {
        if (OPTIONAL_PREFS.has(key)) continue;
        return null;
      }
      if (key === "holidays") continue;
      if (Array.isArray(sample) ? !Array.isArray(value) || value.some((v) => typeof v !== "string") : typeof value !== typeof sample) return null;
      if (isRecord(sample) && !isRecord(value)) return null;
    }
    const merged = { ...initial, ...data } as Data;
    if (Object.values(merged.skipped).some((v) => typeof v !== "string")) return null;
    if (data.opened === undefined) merged.opened = openedBefore(merged);
    const { current, longest, lastDay, freezes } = merged.streak;
    if (![merged.xp, merged.goal, merged.fontSize, merged.previewPort, merged.sfxVolume, current, longest, freezes].every((n) => Number.isFinite(n) && n >= 0)) return null;
    if (lastDay !== null && !/^\d{4}-\d{2}-\d{2}$/.test(lastDay)) return null;
    if (!Array.isArray(merged.holidays) || merged.holidays.length > 6 || merged.holidays.some((d) => !Number.isInteger(d) || d < 0 || d > 6) || new Set(merged.holidays).size !== merged.holidays.length) return null;
    merged.holidays = [...merged.holidays].sort((a, b) => a - b);
    if (!["mobile", "desktop", "both"].includes(merged.device)) return null;
    if (Object.values(merged.projects).some((p) => !isRecord(p) || typeof p.code !== "string" || typeof p.step !== "number")) return null;
    if (Object.values(merged.exercises).some((e) => !isRecord(e))) return null;
    merged.profile = { ...initial.profile, ...merged.profile };
    if (Object.values(merged.profile).some((v) => typeof v !== "string")) return null;
    const restored = dataOf(merged);
    return file.schema === 1 ? addMissedBadgeXp(restored) : restored;
  } catch {
    return null;
  }
}

export const dataOf = (state: Data): Data =>
  Object.fromEntries(Object.keys(initial).map((k) => [k, state[k as keyof Data]])) as unknown as Data;
export const serialize = (state: Data): string =>
  JSON.stringify({ app: "WithCodingPro", schema: SCHEMA, exportedAt: new Date().toISOString(), data: dataOf(state) }, null, 2);

export const useStore = create<Data & Actions>()(
  persist(
    (set, get) => ({
      ...initial,
      set: (patch) => set(patch),
      finishLesson: (id) => {
        const s = get();
        if (s.lessons[id]) return;
        set(advance(s, { lessons: { ...s.lessons, [id]: dayKey() }, xp: s.xp + LESSON_XP, offlineLesson: s.offlineLesson || !navigator.onLine }));
      },
      finishExercise: (id, hints, sawSolution) => {
        const s = get();
        const entry = exerciseById.get(id);
        if (!entry || s.exercises[id]) {
          set(advance(s, {}));
          return 0;
        }
        const xp = exerciseXp(entry.exercise.xp, hints, sawSolution);
        const clean = hints === 0 && !sawSolution;
        set(advance(s, { exercises: { ...s.exercises, [id]: { day: dayKey(), xp, clean } }, xp: s.xp + xp }));
        return xp;
      },
      openLesson: (id) => set((s) => (s.opened.includes(id) ? s : { opened: [...s.opened, id] })),
      finishTest: (skip, asked) => {
        const s = get();
        const fresh = skip.filter((id) => !s.skipped[id]);
        const xp = fresh.length * SKIP_XP;
        const day = dayKey();
        set(advance(s, { skipped: { ...s.skipped, ...Object.fromEntries(fresh.map((id) => [id, day])) }, asked: [...new Set([...s.asked, ...asked])], xp: s.xp + xp }));
        return xp;
      },
      saveProject: (id, patch) =>
        set((s) => {
          const old = s.projects[id] ?? { code: "", step: 0, done: false };
          return { projects: { ...s.projects, [id]: { ...old, ...patch } } };
        }),
      finishProject: (id) => {
        const s = get();
        const project = s.projects[id];
        if (!project || project.done) return;
        set(advance(s, { projects: { ...s.projects, [id]: { ...project, done: true } }, xp: s.xp + PROJECT_XP }));
      },
      toggleBookmark: (id) =>
        set((s) => ({ bookmarks: s.bookmarks.includes(id) ? s.bookmarks.filter((b) => b !== id) : [...s.bookmarks, id] })),
      togglePin: (id) => set((s) => ({ pinned: s.pinned.includes(id) ? s.pinned.filter((x) => x !== id) : [id, ...s.pinned] })),
      addMinute: () => set((s) => {
        const minutes = { ...s.minutes, [dayKey()]: (s.minutes[dayKey()] ?? 0) + 1 };
        return { minutes, ...award({ ...s, minutes }, s.streak.longest) };
      }),
      restore: (raw) => {
        const data = parseBackup(raw);
        if (data) set(data);
        return data !== null;
      },
      reset: () => set(initial),
    }),
    {
      name: "withcodingpro", version: SCHEMA, storage: createJSONStorage(() => localStorage), partialize: (s) => dataOf(s),
      migrate: (saved, version) => {
        const data = (version < 2 ? addMissedBadgeXp(saved as Data) : saved) as Data & Actions;
        return version < 3 ? { ...data, opened: openedBefore({ ...initial, ...data }) } : data;
      },
    },
  ),
);
