/** Penanda maskot: sambutan sekali per materi, perayaan sekali per kategori, dan sapaan harian. */
import { dayKey, missedDays, visibleStreak, type Streak } from "./progress";

const listKey = (key: string): string[] => {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(value) ? value.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
};
const addToList = (key: string, id: string) => {
  try {
    const list = listKey(key);
    if (!list.includes(id)) localStorage.setItem(key, JSON.stringify([...list, id]));
  } catch {
    // Penyimpanan tidak tersedia; sambutan boleh muncul lagi lain kali.
  }
};

const INTRO = "withcodingpro-intro-seen";
/** Sambutan awal materi hanya muncul sekali per kategori. */
export const introSeen = (id: string): boolean => listKey(INTRO).includes(id);
export const markIntroSeen = (id: string) => addToList(INTRO, id);

const DONE = "withcodingpro-celebrated";
/** Perayaan tamat kategori hanya muncul sekali per kategori. */
export const celebratedIds = (): string[] => listKey(DONE);
export const markCelebrated = (id: string) => addToList(DONE, id);

/** Tanggal terakhir sapaan harian ditampilkan atau sengaja dilewati (hari libur/hari pertama). */
export const DAILY_KEY = "withcodingpro-daily-welcome";
const SAD_FOR = "withcodingpro-sad-for";
export const sadFor = (): string => {
  try {
    return localStorage.getItem(SAD_FOR) ?? "";
  } catch {
    return "";
  }
};
export const markSadFor = (lastDay: string) => {
  try {
    localStorage.setItem(SAD_FOR, lastDay);
  } catch {
    // Sama seperti di atas.
  }
};

const CONTENT_SEEN = "withcodingpro-content-seen";
/** Versi konten materi terakhir yang sudah diumumkan maskot. */
export const contentSeen = (): number => {
  try {
    return Number(localStorage.getItem(CONTENT_SEEN) ?? 0) || 0;
  } catch {
    return 0;
  }
};
export const markContentSeen = (version: number) => {
  try {
    if (version > contentSeen()) localStorage.setItem(CONTENT_SEEN, String(version));
  } catch {
    // Sama seperti di atas.
  }
};
/** Pengumuman materi baru hanya untuk pengguna lama yang belum melihat versi konten ini. */
export function contentUpdatePending(seen: number, latest: number, joined: string, today: string = dayKey()): boolean {
  return seen < latest && joined !== "" && joined !== today;
}

export interface DailySource {
  joined: string;
  days: string[];
  minutes: Record<string, number>;
  streak: Streak;
  holidays: number[];
}
export interface DailyNote {
  kind: "welcome" | "sad" | "update";
  /** Hari belajar yang terlewat (hari libur tidak dihitung), untuk sapaan sedih. */
  missed: number;
  streak: number;
}

/** Sapaan saat membuka aplikasi di hari baru. Putus streak disambut sedih sekali, setelahnya kembali semangat. */
export function dailyNote(s: DailySource, today: string = dayKey()): DailyNote | null {
  if (s.joined === today) return null;
  const activeToday = s.days.includes(today) || (s.minutes[today] ?? 0) > 0;
  const { lastDay, current } = s.streak;
  const streak = visibleStreak(s.streak, today, s.holidays);
  if (lastDay && lastDay !== today && current > 0 && streak === 0) {
    return sadFor() === lastDay
      ? { kind: "welcome", missed: 0, streak: 0 }
      : { kind: "sad", missed: missedDays(lastDay, today, s.holidays), streak: 0 };
  }
  if (!activeToday && s.holidays.includes(new Date(`${today}T00:00:00`).getDay())) return null;
  return { kind: "welcome", missed: 0, streak };
}
