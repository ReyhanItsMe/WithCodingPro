import { readLessons } from "../js/kit";
import { SOURCES } from "./sources";

const files = import.meta.glob<string>("./*.md", { query: "?raw", import: "default", eager: true });
/** Nama file menentukan urutan belajar. */
export const reactLessons = Object.keys(files).sort().flatMap((name) => readLessons(files[name], { track: "frontend", lang: "jsx", level: /0[6-9]|1[0-2]/.test(name) ? "intermediate" : "beginner", category: "react" }, SOURCES));
