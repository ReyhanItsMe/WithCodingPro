/** Angka untuk halaman Statistik. Fungsi murni supaya mudah diuji. */
import { categories, lessons } from "../../content";
import { lessonsIn } from "./filters";
import { activeDays } from "./honor";
import { locale, t } from "./i18n";
import { dayKey } from "./progress";
import type { Data } from "./store";

const parse = (key: string) => new Date(`${key}T00:00:00`);

/** Hari pertama memakai aplikasi. Data lama belum mencatatnya, jadi dicari dari kegiatan paling awal. */
export function firstDay(s: Pick<Data, "joined" | "days" | "lessons" | "exercises" | "minutes">, now = new Date()): Date {
  const today = dayKey(now);
  const keys = [s.joined, ...activeDays(s), ...Object.keys(s.minutes)].filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k) && k < today);
  return parse(keys.length ? keys.reduce((a, b) => (b < a ? b : a)) : today);
}
export const monthsBetween = (a: Date, b: Date): number => (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth();

export type Period = "week" | "month" | "year";
export interface Slot { key: string; label: string; name: string; minutes: number }
export interface Series { title: string; slots: Slot[]; total: number; /** Indeks tertinggi, atau -1 kalau semuanya nol. */ best: number; now: number }

const monday = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
const show = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString(locale, o);
export const bestOf = (slots: Slot[]): number => slots.reduce((best, x, i) => (x.minutes > (slots[best]?.minutes ?? 0) ? i : best), -1);

const daySlot = (minutes: Record<string, number>, date: Date, label: string): Slot =>
  ({ key: dayKey(date), label, name: show(date, { weekday: "long", day: "numeric", month: "long" }), minutes: minutes[dayKey(date)] ?? 0 });

/** Tujuh hari terakhir untuk Beranda. */
export const lastWeek = (minutes: Record<string, number>, now = new Date()): Slot[] =>
  Array.from({ length: 7 }, (_, i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6 + i)).map((d) => daySlot(minutes, d, show(d, { weekday: "short" })));

/** `shift` 0 berarti sekarang, -1 berarti satu minggu, bulan, atau tahun sebelumnya. */
export function seriesOf(minutes: Record<string, number>, period: Period, shift = 0, now = new Date()): Series {
  const today = dayKey(now);
  let title: string, slots: Slot[], here: string;
  if (period === "week") {
    const from = monday(now);
    from.setDate(from.getDate() + shift * 7);
    const days = Array.from({ length: 7 }, (_, i) => new Date(from.getFullYear(), from.getMonth(), from.getDate() + i));
    slots = days.map((d) => daySlot(minutes, d, show(d, { weekday: "short" })));
    title = `${show(days[0], { day: "numeric", month: "short" })} – ${show(days[6], { day: "numeric", month: "short", year: "numeric" })}`;
    here = today;
  } else if (period === "month") {
    const first = new Date(now.getFullYear(), now.getMonth() + shift, 1);
    const total = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    slots = Array.from({ length: total }, (_, i) => daySlot(minutes, new Date(first.getFullYear(), first.getMonth(), i + 1), i === 0 || (i + 1) % 5 === 0 ? String(i + 1) : ""));
    title = show(first, { month: "long", year: "numeric" });
    here = today;
  } else {
    const year = now.getFullYear() + shift;
    slots = Array.from({ length: 12 }, (_, i) => {
      const date = new Date(year, i, 1);
      const key = dayKey(date).slice(0, 7);
      return { key, label: show(date, { month: "narrow" }), name: show(date, { month: "long", year: "numeric" }), minutes: Object.entries(minutes).reduce((sum, [day, n]) => sum + (day.startsWith(key) ? n : 0), 0) };
    });
    title = String(year);
    here = today.slice(0, 7);
  }
  return { title, slots, total: slots.reduce((sum, x) => sum + x.minutes, 0), best: bestOf(slots), now: slots.findIndex((x) => x.key === here) };
}

/** Batas mundur, supaya tidak melewati hari pertama memakai aplikasi. */
export function oldestShift(period: Period, first: Date, now = new Date()): number {
  if (period === "week") return -Math.round((monday(now).getTime() - monday(first).getTime()) / 604_800_000);
  return period === "month" ? -monthsBetween(first, now) : first.getFullYear() - now.getFullYear();
}

export function duration(minutes: number): string {
  const [h, m] = [Math.floor(minutes / 60), minutes % 60];
  if (!h) return t("stats.min", { m });
  return m ? t("stats.hour_min", { h, m }) : t("stats.hour", { h });
}

/** Kategori yang semua materinya sudah dibaca, sama dengan tulisan Selesai di kartunya. */
export const doneCategories = (read: Record<string, string>): string[] => categories.filter((c) => lessonsIn(c).every((l) => read[l.id])).map((c) => c.id);
export const readLessons = (read: Record<string, string>): number => lessons.filter((l) => read[l.id]).length;
