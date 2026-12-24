// Memastikan versi di semua manifest sama. Argumen opsional: tag rilis (mis. v0.1.0).
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const versions = {
  "package.json": JSON.parse(read("package.json")).version,
  "tauri.conf.json": JSON.parse(read("src-tauri/tauri.conf.json")).version,
  "Cargo.toml": read("src-tauri/Cargo.toml").match(/^version = "(.+)"/m)?.[1],
};
// MSI hanya menerima angka, jadi versinya ditulis tanpa akhiran.
const msi = JSON.parse(read("src-tauri/tauri.conf.json")).bundle.windows.wix.version;
if (msi !== versions["package.json"].split("-")[0]) {
  console.error(`Versi MSI ${msi} tidak cocok dengan ${versions["package.json"]}`);
  process.exit(1);
}
if (!new RegExp(`^## ${versions["package.json"].replaceAll(".", "\\.")}( |$)`, "m").test(read("CHANGELOG.md"))) {
  console.error(`CHANGELOG.md belum punya bagian ${versions["package.json"]}`);
  process.exit(1);
}
const tag = process.argv[2];
if (tag) versions.tag = tag.replace(/^v/, "");
if (new Set(Object.values(versions)).size !== 1) {
  console.error("Versi tidak sinkron:", versions);
  process.exit(1);
}
console.log("Versi sinkron:", versions["package.json"]);
