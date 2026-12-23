import type { Lesson } from "../../../src/lib/types";
import { readLessons } from "./kit";

const read = (files: Record<string, string>, level: Lesson["level"]) => Object.keys(files).sort().flatMap((name) => readLessons(files[name], { track: "frontend", lang: "javascript", level }));

/** Nama file menentukan urutan belajar. */
export const jsLessons = read(import.meta.glob<string>("./*.md", { query: "?raw", import: "default", eager: true }), "beginner");
export const jsAdvancedLessons = read(import.meta.glob<string>("../jslanjut/*.md", { query: "?raw", import: "default", eager: true }), "intermediate");
