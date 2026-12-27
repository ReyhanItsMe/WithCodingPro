import type { Lesson } from "../../../src/lib/types";
import intro from "./1-kenalan";
import selectors from "./2-selector";
import values from "./3-teks";
import box from "./4-kotak";
import layout from "./5-tata-letak";
import variables from "./6-variabel";
import media from "./7-responsif";
import motion from "./8-gerak";
import modern from "./9-modern";
import latest from "./10-terbaru";

/** Urutan di sini adalah urutan belajar. */
export const cssLessons: Lesson[] = [...intro, ...selectors, ...values, ...box, ...layout, ...variables, ...media, ...motion, ...modern, ...latest];
