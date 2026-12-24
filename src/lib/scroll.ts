import { useCallback, useRef } from "react";

/* Posisi gulir setiap layar selama aplikasi terbuka, supaya kembali ke daftar tidak mulai dari atas lagi. */
const kept = new Map<string, { top: number; left: number }>();
let now = "";
let before = "";

/** Mencatat layar yang sedang dibuka. Aman dipanggil berulang untuk layar yang sama. */
export function visit(route: string): void {
  if (route === now) return;
  before = now;
  now = route;
}
/** Nama layar sebelum yang sekarang, misalnya `home`. */
export const cameFrom = (): string => before.split("/")[0];

export const keepScroll = (key: string, el: HTMLElement): void => { kept.set(key, { top: el.scrollTop, left: el.scrollLeft }); };
export const keptScroll = (key: string): { top: number; left: number } => kept.get(key) ?? { top: 0, left: 0 };

/** Ref untuk wadah yang digulir sendiri. Posisinya dipulihkan begitu wadahnya terpasang. */
export function useKeptScroll(key: string): (el: HTMLElement | null) => void {
  const stop = useRef<(() => void) | null>(null);
  return useCallback((el: HTMLElement | null) => {
    stop.current?.();
    stop.current = null;
    if (!el) return;
    const { top, left } = keptScroll(key);
    el.scrollTop = top;
    el.scrollLeft = left;
    const save = () => keepScroll(key, el);
    el.addEventListener("scroll", save, { passive: true });
    stop.current = () => el.removeEventListener("scroll", save);
  }, [key]);
}
