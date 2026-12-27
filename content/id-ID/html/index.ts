import type { Lesson } from "../../../src/lib/types";
import intro from "./1-kenalan";
import text from "./2-teks";
import attributes from "./3-atribut";
import media from "./4-media";
import data from "./5-data";
import html5 from "./6-html5";
import closing from "./7-penutup";
import modern from "./8-modern";
import extra from "./9-pelengkap";

/** Urutan di sini adalah urutan belajar. */
export const htmlLessons: Lesson[] = [...intro, ...text, ...attributes, ...media, ...data, ...html5, ...closing, ...modern, ...extra];
