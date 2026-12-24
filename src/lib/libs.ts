import { useEffect, useMemo, useState } from "react";
import type { Lib } from "./types";

export interface LibFiles { css: string; js: string }
interface Page { html: string; css?: string; js?: string }

/** Pustaka untuk pratinjau. Ikut di dalam aplikasi, supaya contoh tetap tampil tanpa internet. */
const LOAD: Record<Lib, () => Promise<LibFiles>> = {
  bootstrap: async () => {
    const [css, js] = await Promise.all([import("bootstrap/dist/css/bootstrap.min.css?raw"), import("bootstrap/dist/js/bootstrap.bundle.min.js?raw")]);
    return { css: `${css.default}\nbody{padding:16px}`, js: js.default };
  },
  react: async () => ({ css: "body{padding:4px}", js: (await import("virtual:react-kit")).default }),
  node: async () => ({ css: "", js: (await import("virtual:node-kit")).default }),
  tailwind: async () => ({ css: "", js: "" }),
  "react-tailwind": async () => ({ css: "", js: (await import("virtual:react-kit")).default }),
};
export const usesTailwind = (lib?: Lib) => lib === "tailwind" || lib === "react-tailwind";
export const usesReact = (lib?: Lib) => lib === "react" || lib === "react-tailwind";
const cache = new Map<Lib, LibFiles>();

export async function loadLib(lib: Lib): Promise<LibFiles> {
  const files = cache.get(lib) ?? await LOAD[lib]();
  cache.set(lib, files);
  return files;
}

/** CSS dan JavaScript lengkap untuk satu halaman contoh. CSS Tailwind disusun dari kelas yang dipakai halaman itu. */
export async function pageFiles(lib: Lib | undefined, page: Page): Promise<LibFiles> {
  if (!lib) return { css: page.css ?? "", js: "" };
  const files = await loadLib(lib);
  if (usesTailwind(lib)) return { css: await (await import("./tailwind")).tailwindPage(page.html, page.css, page.js), js: files.js };
  return { css: `${files.css}\n${page.css ?? ""}`, js: files.js };
}

/** Null selama berkasnya masih dimuat. `error` berisi pesan jika CSS Tailwind salah tulis. */
export function usePage(lib: Lib | undefined, { html, css, js }: Page): (LibFiles & { error?: string }) | null {
  const [files, setFiles] = useState<(LibFiles & { error?: string }) | null>(null);
  /** Objeknya harus tetap sama, sebab `LiveFrame` memuat ulang halamannya setiap kali objek ini berganti. */
  const plain = useMemo(() => ({ css: css ?? "", js: "" }), [css]);
  useEffect(() => {
    if (!lib) return;
    let gone = false;
    pageFiles(lib, { html, css, js }).then((x) => { if (!gone) setFiles(x); }, (e: unknown) => { if (!gone) setFiles({ css: "", js: "", error: e instanceof Error ? e.message : String(e) }); });
    return () => { gone = true; };
  }, [lib, html, css, js]);
  return lib ? files : plain;
}
