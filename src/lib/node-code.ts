import { transform } from "sucrase";
import { loadLib } from "./libs";

/** Kode yang memakai modul atau benda khusus Node.js. */
export const usesNode = (code: string) => /^\s*(import|export)\s|\bimport\s*\(|\bimport\.meta\b|\brequire\(|\bprocess\.|\bBuffer\./m.test(code);
const PACKAGES = /["'](express|zod)["']/;

const plain = (code: string) => transform(code, { transforms: ["typescript", "imports"], disableESTransforms: true }).code.replace(/\bimport\.meta\b/g, "__meta");

/** Mengubah `import` menjadi `require` buatan sendiri dan menghapus tipe TypeScript. Nomor barisnya tetap sama. */
export function compileNode(code: string, files: Record<string, string> = {}): string {
  const own = Object.entries(files).filter(([name]) => /\.[mc]?[jt]s$/.test(name));
  const modules = own.map(([name, text]) => `${JSON.stringify(name)}: (exports, module) => {${plain(text).replace(/^\s*\/\/.*$/gm, "").replace(/\n/g, " \u2028")}\u2028}`).join(",");
  return `const module = { exports: {} }; const exports = module.exports; __node(${JSON.stringify(files)}, {${modules}});${plain(code)}`;
}

/** Tiruan Node.js, ditambah Express dan Zod kalau kodenya memintanya. */
export async function nodeLib(code: string, files: Record<string, string> = {}): Promise<string> {
  const { js } = await loadLib("node");
  return [code, ...Object.values(files)].some((x) => PACKAGES.test(x)) ? `${js}\n${(await import("virtual:node-packages")).default}` : js;
}
