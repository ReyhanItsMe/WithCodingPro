import type { Block, Check, Exercise, Lesson, Mode, Trouble } from "../../../src/lib/types";

/** Pembantu singkat supaya file materi berisi tulisan, bukan struktur data. */
export const p = (text: string): Block => ({ t: "p", text });
export const h = (text: string): Block => ({ t: "h", text });
export const code = (source: string): Block => ({ t: "code", lang: "html", code: source });
/** Kode yang langsung diikuti hasilnya di browser. */
export const demo = (source: string): Block => ({ t: "demo", code: source });
/** Bedah kode: setiap potongan diikuti penjelasannya. */
export const parts = (...items: [string, string][]): Block => ({ t: "parts", items });
export const list = (...items: string[]): Block => ({ t: "list", items });
export const steps = (...items: string[]): Block => ({ t: "list", items, ordered: true });
export const note = (text: string): Block => ({ t: "note", text });
export const compare = (bad: string, good: string, why: string): Block => ({ t: "compare", lang: "html", bad, good, why });

export const trouble = (message: string, meaning: string, cause: string, fix: string): Trouble => ({ message, meaning, cause, fix });

type Dom = Omit<Extract<Check, { kind: "dom" }>, "kind" | "selector" | "label">;
export const dom = (selector: string, label: string, rest: Dom = {}): Check => ({ kind: "dom", selector, label, ...rest });
export const source = (pattern: string, label: string, absent = false): Check => ({ kind: "source", pattern, label, absent });

export const ex = (id: string, mode: Mode, title: string, brief: string, starter: string, solution: string, mark: number[], checks: Check[], hints: string[], xp = 20): Exercise =>
  ({ id, mode, lang: "html", title, brief, starter, solution, mark, checks, hints, xp });

type Draft = Pick<Lesson, "id" | "title" | "summary" | "minutes" | "blocks" | "troubles" | "exercises"> & { sources: (keyof typeof SOURCES)[]; level?: Lesson["level"] };
export const chapter = (name: string, drafts: Draft[]): Lesson[] =>
  drafts.map(({ sources, level = "beginner", ...rest }) => ({ ...rest, track: "web", lang: "html", level, chapter: name, sources: sources.map((key) => SOURCES[key]) }));

const mdn = "https://developer.mozilla.org/en-US/docs";
const SOURCES = {
  basics: { label: "MDN: HTML basics", url: `${mdn}/Learn/Getting_started_with_the_web/HTML_basics` },
  documents: { label: "MDN: Structuring documents", url: `${mdn}/Learn_web_development/Core/Structuring_content/Structuring_documents` },
  elements: { label: "MDN: HTML elements reference", url: `${mdn}/Web/HTML/Reference/Elements` },
  attributes: { label: "MDN: HTML attribute reference", url: `${mdn}/Web/HTML/Reference/Attributes` },
  globals: { label: "MDN: Global attributes", url: `${mdn}/Web/HTML/Reference/Global_attributes` },
  categories: { label: "MDN: Content categories", url: `${mdn}/Web/HTML/Guides/Content_categories` },
  a11y: { label: "MDN: HTML and accessibility", url: `${mdn}/Learn_web_development/Core/Accessibility/HTML` },
  semantic: { label: "web.dev: Semantic HTML", url: "https://web.dev/learn/html/semantic-html" },
  headings: { label: "web.dev: Headings and sections", url: "https://web.dev/learn/html/headings-and-sections" },
  sections: { label: "WHATWG: Sections", url: "https://html.spec.whatwg.org/dev/sections.html" },
  obsolete: { label: "WHATWG: Obsolete features", url: "https://html.spec.whatwg.org/dev/obsolete.html" },
  diff: { label: "W3C: HTML5 differences from HTML4", url: "https://www.w3.org/TR/html5-diff/" },
  h101: { label: "W3C: Teknik H101", url: "https://www.w3.org/WAI/WCAG22/Techniques/html/H101" },
  w3schools: { label: "W3Schools: Semantic elements", url: "https://www.w3schools.com/html/html5_semantic_elements.asp" },
  w3docs: { label: "W3Docs: Semantic elements", url: "https://www.w3docs.com/learn-html/semantic-elements-in-html5" },
  sitepoint: { label: "SitePoint: Semantic elements", url: "https://www.sitepoint.com/html/semantic-elements/" },
  scrimba: { label: "Scrimba: Semantic HTML", url: "https://docs.scrimba.com/html/semantic-html" },
  codermantra: { label: "CoderMantra: Semantic elements", url: "https://www.codermantra.com/html-semantic-elements/" },
  vscode: { label: "Unduh VS Code", url: "https://code.visualstudio.com/download" },
  vscodeLinux: { label: "VS Code di Linux", url: "https://code.visualstudio.com/docs/setup/linux" },
  acode: { label: "Acode", url: "https://acode.app" },
  validator: { label: "W3C: Pemeriksa HTML", url: "https://validator.w3.org/" },
  invoker: { label: "MDN: Invoker Commands API", url: `${mdn}/Web/API/Invoker_Commands_API` },
  button: { label: "MDN: Elemen button", url: `${mdn}/Web/HTML/Reference/Elements/button` },
  dialog: { label: "MDN: Elemen dialog", url: `${mdn}/Web/HTML/Reference/Elements/dialog` },
  details: { label: "MDN: Elemen details", url: `${mdn}/Web/HTML/Reference/Elements/details` },
  script: { label: "MDN: Elemen script", url: `${mdn}/Web/HTML/Reference/Elements/script` },
  form: { label: "MDN: Elemen form", url: `${mdn}/Web/HTML/Reference/Elements/form` },
  iframe: { label: "MDN: Elemen iframe", url: `${mdn}/Web/HTML/Reference/Elements/iframe` },
  hiddenuntil: { label: "MDN: Atribut hidden", url: `${mdn}/Web/HTML/Reference/Global_attributes/hidden` },
  beforematch: { label: "MDN: Kejadian beforematch", url: `${mdn}/Web/API/Element/beforematch_event` },
  enterkeyhint: { label: "MDN: Atribut enterkeyhint", url: `${mdn}/Web/HTML/Reference/Global_attributes/enterkeyhint` },
  referrer: { label: "MDN: Kebijakan referrer", url: `${mdn}/Web/Security/Practical_implementation_guides/Referrer_policy` },
  jsonld: { label: "Schema.org: Article", url: "https://schema.org/Article" },
  modules: { label: "MDN: JavaScript modules", url: `${mdn}/Web/JavaScript/Guide/Modules` },
  rel: { label: "MDN: Atribut rel", url: `${mdn}/Web/HTML/Reference/Attributes/rel` },
  link: { label: "MDN: Elemen link", url: `${mdn}/Web/HTML/Reference/Elements/link` },
  manifest: { label: "MDN: Web App Manifest", url: `${mdn}/Web/Progressive_web_apps/Manifest` },
  breadcrumb: { label: "W3C: Pola breadcrumb (APG)", url: "https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/" },
  devtools: { label: "MDN: Peralatan pengembang", url: `${mdn}/Tools` },
  ghpages: { label: "GitHub Docs: GitHub Pages", url: "https://docs.github.com/en/pages" },
  netlify: { label: "Netlify Docs", url: "https://docs.netlify.com/" },
} as const;
