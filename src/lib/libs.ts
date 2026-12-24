import { useEffect, useState } from "react";
import type { Lib } from "./types";

export interface LibFiles { css: string; js: string }

/** Pustaka untuk pratinjau. Ikut di dalam aplikasi, supaya contoh tetap tampil tanpa internet. */
const LOAD: Record<Lib, () => Promise<LibFiles>> = {
  bootstrap: async () => {
    const [css, js] = await Promise.all([import("bootstrap/dist/css/bootstrap.min.css?raw"), import("bootstrap/dist/js/bootstrap.bundle.min.js?raw")]);
    return { css: `${css.default}\nbody{padding:16px}`, js: js.default };
  },
  react: async () => ({ css: "body{padding:4px}", js: (await import("virtual:react-kit")).default }),
  tailwind: async () => ({ css: `${(await import("../tailwind-lesson.css?inline")).default}\nbody{padding:16px}`, js: "" }),
};
const cache = new Map<Lib, LibFiles>();
const NONE: LibFiles = { css: "", js: "" };

export async function loadLib(lib: Lib): Promise<LibFiles> {
  const files = cache.get(lib) ?? await LOAD[lib]();
  cache.set(lib, files);
  return files;
}

/** Null selama berkasnya masih dimuat. */
export function useLib(lib?: Lib): LibFiles | null {
  const [, refresh] = useState(0);
  useEffect(() => {
    if (!lib || cache.has(lib)) return;
    let gone = false;
    void loadLib(lib).then(() => { if (!gone) refresh((n) => n + 1); });
    return () => { gone = true; };
  }, [lib]);
  return lib ? cache.get(lib) ?? null : NONE;
}
