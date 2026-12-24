import { fileURLToPath } from "node:url";
import { builtinModules } from "node:module";
import { build, type Plugin } from "vite";

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url));
/** Express meminta modul bawaan Node.js. Di sini semuanya diambil dari `src/node-kit`. */
const borrow = (): Plugin => ({
  name: "node-kit-borrow", enforce: "pre",
  resolveId: (id) => {
    const name = id.replace(/^node:/, "");
    if (builtinModules.includes(name)) return `\0node:${name}`;
    return id === "iconv-lite" || id === "debug" ? `\0stub:${id}` : undefined;
  },
  load: (id) => {
    if (id.startsWith("\0node:")) return `module.exports = self.__require(${JSON.stringify(id.slice(6))});`;
    if (/zod\/v4\/locales\/index\.js$/.test(id)) return `export { default as en } from "./en.js"; export { default as id } from "./id.js";`;
    // Hanya UTF-8 yang dibutuhkan di sini. Tabel huruf lain membuat ukurannya jauh lebih besar.
    if (id === "\0stub:iconv-lite") return `module.exports = { encodingExists: (x) => /^utf-?8$/i.test(x), getDecoder: () => { const d = new TextDecoder(); return { write: (x) => d.decode(x, { stream: true }), end: () => d.decode() }; } };`;
    return id === "\0stub:debug" ? `module.exports = () => Object.assign(() => {}, { enabled: false });` : undefined;
  },
});

async function bundle(entry: string, plugins: Plugin[] = []): Promise<string> {
  const result = await build({
    configFile: false, logLevel: "error", plugins,
    define: { "process.env.NODE_ENV": JSON.stringify("test"), global: "globalThis" },
    build: { write: false, minify: true, target: ["chrome111", "safari16.4"], lib: { entry: at(entry), formats: ["iife"], name: "__kit" } },
  });
  const [output] = Array.isArray(result) ? result : [result];
  if (!("output" in output)) throw new Error("Tiruan Node.js tidak terbentuk");
  return output.output[0].code;
}

/** `import("virtual:node-kit")` dan `import("virtual:node-packages")` menghasilkan kode sebagai teks. */
export function nodeKit(): Plugin {
  const made: Record<string, Promise<string>> = {};
  const MAKE: Record<string, () => Promise<string>> = { "virtual:node-kit": () => bundle("src/node-kit/index.ts"), "virtual:node-packages": () => bundle("src/node-kit/packages.ts", [borrow()]) };
  return {
    name: "node-kit",
    resolveId: (id) => (id in MAKE ? `\0${id}` : undefined),
    load: async (id) => { const name = id.slice(1); return id[0] === "\0" && name in MAKE ? `export default ${JSON.stringify(await (made[name] ??= MAKE[name]()))}` : undefined; },
  };
}
