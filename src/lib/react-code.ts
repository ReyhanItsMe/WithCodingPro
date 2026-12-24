import { transform } from "sucrase";

/** Mengubah JSX, TypeScript, dan `import` menjadi JavaScript biasa. Nomor barisnya tetap sama. */
export function compileReact(code: string): string {
  const out = transform(code, { transforms: ["jsx", "typescript", "imports"], jsxRuntime: "automatic", production: true, disableESTransforms: true }).code;
  // Kurung kurawal menjaga nama di kode pengguna tidak bentrok dengan pemeriksaan latihan.
  return `const exports = {}; {${out}\n}__mount(exports.default);`;
}
