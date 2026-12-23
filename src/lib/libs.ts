import { useEffect, useState } from "react";
import type { Lib } from "./types";

export interface LibFiles { css: string; js: string }

/** Pustaka untuk pratinjau. Ikut di dalam aplikasi, supaya contoh tetap tampil tanpa internet. */
const LOAD: Record<Lib, () => Promise<LibFiles>> = {
  bootstrap: async () => {
    const [css, js] = await Promise.all([import("bootstrap/dist/css/bootstrap.min.css?raw"), import("bootstrap/dist/js/bootstrap.bundle.min.js?raw")]);
    return { css: `${css.default}\nbody{padding:16px}`, js: js.default };
  },
  tailwind: async () => ({ css: `${(await import("../tailwind-lesson.css?inline")).default}\nbody{padding:16px}`, js: "" }),
};
const cache = new Map<Lib, LibFiles>();
const NONE: LibFiles = { css: "", js: "" };

/** Null selama berkasnya masih dimuat. */
export function useLib(lib?: Lib): LibFiles | null {
  const [, refresh] = useState(0);
  useEffect(() => {
    if (!lib || cache.has(lib)) return;
    let gone = false;
    void LOAD[lib]().then((files) => { cache.set(lib, files); if (!gone) refresh((n) => n + 1); });
    return () => { gone = true; };
  }, [lib]);
  return lib ? cache.get(lib) ?? null : NONE;
}
