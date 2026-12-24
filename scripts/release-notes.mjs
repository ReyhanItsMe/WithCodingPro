// Mencetak catatan satu versi dari CHANGELOG.md. Dipakai sebagai isi GitHub Release, yang lalu dibaca oleh popup di aplikasi.
import { readFileSync } from "node:fs";

const version = (process.argv[2] ?? "").replace(/^v/, "");
const text = readFileSync(new URL("../CHANGELOG.md", import.meta.url), "utf8");
const part = text.split(/^## /m).find((x) => x.split(/\s/, 1)[0] === version);
if (!part || !/^- /m.test(part)) {
  console.error(`CHANGELOG.md belum punya catatan untuk versi ${version}`);
  process.exit(1);
}
console.log(part.slice(part.indexOf("\n") + 1).trim());
