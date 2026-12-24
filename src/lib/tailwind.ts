import { __unstable__loadDesignSystem, compile } from "tailwindcss";
import base from "tailwindcss/index.css?raw";

/**
 * Kompiler Tailwind asli, sama seperti yang dipakai Vite. Berjalan di dalam aplikasi, jadi kelas apa pun
 * yang diketik di editor langsung berlaku tanpa internet. Tidak memakai `eval`.
 */
const options = {
  loadStylesheet: async (id: string, from: string) => {
    if (id !== "tailwindcss") throw new Error(`"${id}" tidak tersedia di pratinjau ini`);
    return { path: id, base: from, content: base };
  },
  loadModule: async (id: string, from: string) => {
    if (id !== "@tailwindcss/typography") throw new Error(`Plugin "${id}" tidak tersedia di pratinjau ini`);
    return { path: id, base: from, module: (await import("@tailwindcss/typography")).default };
  },
};
/** Aplikasi memberi jarak tepi pada contoh. Ditaruh di layer `base`, supaya kelas pada `body` tetap menang. */
const PAGE = "@layer base{body{padding:16px}}";
const whole = (css: string) => (/@(import|reference)\s+["']tailwindcss/.test(css) ? css : `@import "tailwindcss";\n${css}`);

/** Kelas di HTML dibaca dari atributnya. Di JavaScript, semua kata di dalam tulisan dicoba seperti yang dilakukan Tailwind. */
export function classesIn(html: string, js = ""): string[] {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const found = [...doc.querySelectorAll("[class]")].flatMap((el) => [...el.classList]);
  return [...new Set([...found, ...js.split(/[\s"'`<>;]+/)])].filter(Boolean);
}

const compilers = new Map<string, ReturnType<typeof compile>>();
/** Kompiler menambah kelas ke hasil sebelumnya, jadi CSS yang sama cukup disusun sekali. */
function compilerOf(css: string) {
  const old = compilers.get(css);
  if (old) return old;
  if (compilers.size > 20) compilers.delete([...compilers.keys()][0]);
  const fresh = compile(whole(css), options);
  compilers.set(css, fresh);
  return fresh;
}
export async function buildTailwind(css: string, classes: string[]): Promise<string> {
  try { return (await compilerOf(css)).build(classes); }
  catch (error) { compilers.delete(css); throw error; }
}
export const tailwindPage = async (html: string, css = "", js = "") => `${await buildTailwind(css, classesIn(html, js))}\n${PAGE}`;

/** CSS untuk satu kelas saja. Tidak memakai simpanan, supaya kelas lain tidak ikut terbaca. */
export const cssOf = async (css: string, name: string) => (await compile(whole(css), options)).build([name]);

/** Kelas di HTML yang tidak dikenal Tailwind dan tidak ada di CSS sendiri, biasanya karena salah ketik. */
export async function unknownClasses(html: string, css = ""): Promise<string[]> {
  const system = await __unstable__loadDesignSystem(whole(css), options);
  const names = classesIn(html).filter((x) => !/^(group|peer)(\/|$)|^(dark|not-prose|___)$/.test(x) && !css.includes(`.${x}`));
  return names.filter((_, i) => system.candidatesToCss([names[i]])[0] === null);
}
