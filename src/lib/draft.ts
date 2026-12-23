import type { Lib } from "./types";

/** Kode dari materi yang akan dibuka di layar Coba. */
export interface Draft { javascript: string; html?: string; css?: string; lib?: Lib }
let draft: Draft | null = null;
export const setDraft = (value: Draft) => { draft = value; };
export const takeDraft = (): Draft | null => { const value = draft; draft = null; return value; };

/** Kode yang memakai halaman harus dijalankan di iframe, karena worker tidak punya DOM. */
export const usesPage = (js: string) => /\b(document|window|localStorage|sessionStorage|customElements|HTML\w*Element|requestAnimationFrame|IntersectionObserver)\b/.test(js);
