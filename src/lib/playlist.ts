/** Aturan urutan lagu. Fungsi murni supaya mudah diuji. */
export interface Track {
  id: string;
  name: string;
}

export const titleOf = (name: string): string => name.replace(/\.[^.]+$/, "").replace(/_/g, " ").trim() || name;

/** Mempertahankan urutan buatan pengguna, membuang lagu yang hilang, dan menambahkan lagu baru di akhir. */
export function mergeOrder(order: string[], tracks: Track[]): string[] {
  const found = new Set(tracks.map((x) => x.id));
  const known = new Set(order);
  const added = tracks.filter((x) => !known.has(x.id)).sort((a, b) => a.name.localeCompare(b.name, "id", { numeric: true }));
  return [...order.filter((id) => found.has(id)), ...added.map((x) => x.id)];
}

export function moveItem<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

export function shuffled<T>(list: T[], random: () => number = Math.random): T[] {
  const next = [...list];
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

/** Antrean acak: lagu yang sedang diputar di depan, sisanya diacak tanpa pengulangan. */
export const shuffleFrom = (order: string[], current: string | null): string[] =>
  current && order.includes(current) ? [current, ...shuffled(order.filter((id) => id !== current))] : shuffled(order);

export function step(queue: string[], current: string | null, direction: 1 | -1): string | null {
  if (queue.length === 0) return null;
  const index = current ? queue.indexOf(current) : -1;
  if (index < 0) return queue[0];
  return queue[(index + direction + queue.length) % queue.length];
}

export function clock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}
