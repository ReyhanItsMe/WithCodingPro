import { fileURLToPath } from "node:url";
import { build, type Plugin } from "vite";

/** Versi pengembangan React, supaya peringatannya ikut tampil di konsol contoh. */
export async function buildReactKit(): Promise<string> {
  const result = await build({
    configFile: false, logLevel: "error", mode: "development",
    define: { "process.env.NODE_ENV": JSON.stringify("development") },
    build: { write: false, minify: true, target: ["chrome111", "safari16.4"], lib: { entry: fileURLToPath(new URL("src/react-kit.ts", import.meta.url)), formats: ["iife"], name: "__kit" } },
  });
  const [output] = Array.isArray(result) ? result : [result];
  if (!("output" in output)) throw new Error("Pustaka React tidak terbentuk");
  return output.output[0].code;
}

/** `import("virtual:react-kit")` menghasilkan kode pustaka sebagai teks. */
export function reactKit(): Plugin {
  let code: Promise<string> | undefined;
  return {
    name: "react-kit",
    resolveId: (id) => (id === "virtual:react-kit" ? "\0react-kit" : undefined),
    load: async (id) => (id === "\0react-kit" ? `export default ${JSON.stringify(await (code ??= buildReactKit()))}` : undefined),
  };
}
