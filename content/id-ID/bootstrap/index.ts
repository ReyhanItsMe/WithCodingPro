import { readLessons } from "../js/kit";

const docs = "https://getbootstrap.com/docs/5.3";
const PAGES: Record<string, string> = {
  "getting-started": "introduction contents javascript accessibility download",
  layout: "breakpoints containers grid columns gutters",
  content: "reboot typography images tables",
  utilities: "flex spacing colors background text borders shadows display position sizing overflow api object-fit",
  helpers: "stacks visually-hidden stretched-link ratio",
  components: "buttons button-group card list-group badge alerts progress spinners placeholders navbar navs-tabs breadcrumb pagination collapse accordion dropdowns modal offcanvas tooltips popovers toasts carousel scrollspy",
  forms: "form-control select checks-radios range input-group floating-labels layout validation",
  customize: "overview sass css-variables color color-modes components optimize",
};
/** Kuncinya bagian terakhir alamat dokumentasi, misalnya `grid`. */
const SOURCES = Object.fromEntries(Object.entries(PAGES).flatMap(([section, names]) => names.split(" ").map((name) => {
  const title = name.replace(/-/g, " ");
  return [name, { label: `Bootstrap: ${title[0].toUpperCase()}${title.slice(1)}`, url: `${docs}/${section}/${name}/` }];
})));

const files = import.meta.glob<string>("./*.md", { query: "?raw", import: "default", eager: true });
/** Nama file menentukan urutan belajar. */
export const bootstrapLessons = Object.keys(files).sort().flatMap((name) => readLessons(files[name], { track: "web", lang: "html", level: "beginner", category: "bootstrap", lib: "bootstrap" }, SOURCES));
