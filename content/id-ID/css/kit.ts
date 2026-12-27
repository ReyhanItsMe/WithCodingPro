import type { Block, Check, Exercise, Lesson, Mode } from "../../../src/lib/types";

export { h, list, note, p, parts, steps, trouble } from "../html/kit";

export const code = (source: string): Block => ({ t: "code", lang: "css", code: source.trim() });
export const html = (source: string): Block => ({ t: "code", lang: "html", code: source.trim() });
/** CSS dan HTML yang langsung diikuti hasilnya. `widths` menambah pilihan lebar layar. */
export const demo = (css: string, body: string, widths?: number[]): Block => ({ t: "demo", css: css.trim(), code: body.trim(), widths });
export const compare = (bad: string, good: string, why: string): Block => ({ t: "compare", lang: "css", bad: bad.trim(), good: good.trim(), why });

/** Mengubah potongan CSS menjadi pola yang tidak peduli spasi dan jenis tanda kutip. */
const loose = (text: string, selector = false): string => {
  const parts = text.trim().match(/[\w.#%\\-]+|\s+|[^\s\w]/g) ?? [];
  return parts.map((part, i) => {
    if (/^\s+$/.test(part)) return /^[\w.#%*-]/.test(parts[i - 1]) && /^[\w.#%*:[-]/.test(parts[i + 1]) ? "\\s+" : "\\s*";
    if (/^["']$/.test(part)) return `["']`;
    const safe = part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return /^[\w.#%\\-]+$/.test(part) || (selector && !/^[>+~,]$/.test(part)) ? safe : `\\s*${safe}\\s*`;
  }).join("");
};
type Some = string | string[];
const any = (texts: Some, selector = false) => `(?:${[texts].flat().map((x) => loose(x, selector)).join("|")})`;
const block = (selector: Some, decl: Some) => `(?:^|[\\s,;{}])${any(selector, true)}\\s*(?:,[^{}]*)?\\{(?:[^{}]*[;\\s])?${any(decl)}\\s*[;}]`;

/** Deklarasi ada di aturan dengan selector ini. Larik berarti salah satu boleh. */
export const rule = (selector: Some, decl: Some, label: string): Check => ({ kind: "source", pattern: block(selector, decl), label });
/** Sama seperti `rule`, tetapi di dalam `@media`, `@keyframes`, dan sejenisnya. */
export const within = (at: Some, selector: Some, decl: Some, label: string): Check => ({ kind: "source", pattern: `${any(at)}\\s*\\{[\\s\\S]*?${block(selector, decl)}`, label });
/** Potongan ini ada di mana saja. */
export const has = (text: Some, label: string): Check => ({ kind: "source", pattern: any(text), label });
export const lacks = (text: Some, label: string): Check => ({ kind: "source", pattern: any(text), label, absent: true });
export const css = (selector: string, prop: string, values: string[], label: string): Check => ({ kind: "css", selector, prop, values, label });

export const ex = (id: string, mode: Mode, title: string, brief: string, body: string, starter: string, solution: string, mark: number[], checks: Check[], hints: string[], xp = 20): Exercise =>
  ({ id, mode, lang: "css", title, brief, html: body.trim(), starter: starter.trim(), solution: solution.trim(), mark, checks, hints, xp });

type Draft = Pick<Lesson, "id" | "title" | "summary" | "minutes" | "blocks" | "troubles" | "exercises"> & { sources: (keyof typeof SOURCES)[]; level?: Lesson["level"] };
export const chapter = (name: string, drafts: Draft[]): Lesson[] =>
  drafts.map(({ sources, level = "beginner", ...rest }) => ({ ...rest, track: "web", lang: "css", level, chapter: name, sources: sources.map((key) => SOURCES[key]) }));

const mdn = "https://developer.mozilla.org/en-US/docs";
const learn = `${mdn}/Learn_web_development/Core`;
const guide = `${mdn}/Web/CSS/Guides`;
const ref = `${mdn}/Web/CSS/Reference`;
export const SOURCES = {
  css: { label: "MDN: CSS", url: `${mdn}/Web/CSS` },
  what: { label: "MDN: What is CSS?", url: `${learn}/Styling_basics/What_is_CSS` },
  start: { label: "MDN: Getting started with CSS", url: `${learn}/Styling_basics/Getting_started` },
  snapshot: { label: "W3C: CSS Snapshot 2026", url: "https://www.w3.org/TR/css-2026/" },
  baseline: { label: "web.dev: Baseline", url: "https://web.dev/baseline" },
  webdev: { label: "web.dev: Learn CSS", url: "https://web.dev/learn/css" },
  design: { label: "web.dev: Learn Responsive Design", url: "https://web.dev/learn/design" },
  selectors: { label: "MDN: CSS selectors", url: `${guide}/Selectors` },
  pseudoClass: { label: "MDN: Pseudo-classes", url: `${ref}/Selectors/Pseudo-classes` },
  pseudoElement: { label: "MDN: Pseudo-elements", url: `${ref}/Selectors/Pseudo-elements` },
  conflicts: { label: "MDN: Handling conflicts", url: `${learn}/Styling_basics/Handling_conflicts` },
  specificity: { label: "MDN: Specificity", url: `${guide}/Cascade/Specificity` },
  layers: { label: "MDN: Cascade layers", url: `${learn}/Styling_basics/Cascade_layers` },
  units: { label: "MDN: Values and units", url: `${learn}/Styling_basics/Values_and_units` },
  color: { label: "MDN: Color values", url: `${ref}/Values/color_value` },
  contrast: { label: "W3C: Contrast (Minimum)", url: "https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html" },
  text: { label: "MDN: Text and font styling", url: `${learn}/Text_styling/Fundamentals` },
  fonts: { label: "MDN: Web fonts", url: `${learn}/Text_styling/Web_fonts` },
  box: { label: "MDN: The box model", url: `${learn}/Styling_basics/Box_model` },
  borders: { label: "MDN: Backgrounds and borders", url: `${learn}/Styling_basics/Backgrounds_and_borders` },
  filter: { label: "MDN: filter", url: `${ref}/Properties/filter` },
  flex: { label: "MDN: Flexbox", url: `${learn}/CSS_layout/Flexbox` },
  flexTricks: { label: "CSS-Tricks: Guide to Flexbox", url: "https://css-tricks.com/snippets/css/a-guide-to-flexbox/" },
  grid: { label: "MDN: CSS grid layout", url: `${learn}/CSS_layout/Grids` },
  gridTricks: { label: "CSS-Tricks: Guide to Grid", url: "https://css-tricks.com/complete-guide-css-grid-layout/" },
  position: { label: "MDN: Positioning", url: `${learn}/CSS_layout/Positioning` },
  stacking: { label: "MDN: Stacking context", url: `${guide}/Positioned_layout/Stacking_context` },
  variables: { label: "MDN: Using custom properties", url: `${guide}/Cascading_variables/Using_custom_properties` },
  property: { label: "MDN: @property", url: `${ref}/At-rules/@property` },
  clamp: { label: "web.dev: min(), max(), dan clamp()", url: "https://web.dev/articles/min-max-clamp" },
  lightDark: { label: "MDN: light-dark()", url: `${ref}/Values/color_value/light-dark` },
  media: { label: "MDN: Using media queries", url: `${guide}/Media_queries/Using` },
  container: { label: "MDN: Container queries", url: `${guide}/Containment/Container_queries` },
  supports: { label: "MDN: @supports", url: `${ref}/At-rules/@supports` },
  transform: { label: "MDN: Using transforms", url: `${guide}/Transforms/Using` },
  transition: { label: "MDN: Using transitions", url: `${guide}/Transitions/Using` },
  animation: { label: "MDN: Using animations", url: `${guide}/Animations/Using` },
  fast: { label: "web.dev: High-performance CSS animations", url: "https://web.dev/articles/animations-guide" },
  reduced: { label: "MDN: prefers-reduced-motion", url: `${ref}/At-rules/@media/prefers-reduced-motion` },
  scroll: { label: "MDN: Scroll-driven animations", url: `${guide}/Scroll-driven_animations` },
  starting: { label: "MDN: @starting-style", url: `${ref}/At-rules/@starting-style` },
  nesting: { label: "MDN: Using CSS nesting", url: `${guide}/Nesting/Using` },
  has: { label: "MDN: :has()", url: `${ref}/Selectors/:has` },
  properties: { label: "MDN: Daftar properti CSS", url: `${ref}/Properties` },
  validator: { label: "W3C: Pemeriksa CSS", url: "https://jigsaw.w3.org/css-validator/" },
  counterStyle: { label: "MDN: @counter-style", url: `${ref}/At-rules/@counter-style` },
  counter: { label: "MDN: counter-increment", url: `${ref}/Properties/counter-increment` },
  columns: { label: "MDN: column-count", url: `${ref}/Properties/column-count` },
  writingMode: { label: "MDN: writing-mode", url: `${ref}/Properties/writing-mode` },
  logical: { label: "MDN: inset-inline-start", url: `${ref}/Properties/inset-inline-start` },
  pageRule: { label: "MDN: @page", url: `${ref}/At-rules/@page` },
  borderImage: { label: "MDN: border-image", url: `${ref}/Properties/border-image` },
  backgroundClip: { label: "MDN: background-clip", url: `${ref}/Properties/background-clip` },
  imageSet: { label: "MDN: image-set()", url: `${ref}/Values/image/image-set` },
  linearF: { label: "MDN: linear()", url: `${ref}/Values/easing-function/linear` },
  offsetPath: { label: "MDN: offset-path", url: `${ref}/Properties/offset-path` },
  viewTimeline: { label: "MDN: view-timeline", url: `${ref}/Properties/view-timeline` },
  scrollPad: { label: "MDN: scroll-padding", url: `${ref}/Properties/scroll-padding-top` },
  touchAction: { label: "MDN: touch-action", url: `${ref}/Properties/touch-action` },
  caret: { label: "MDN: caret-color", url: `${ref}/Properties/caret-color` },
  resize: { label: "MDN: resize", url: `${ref}/Properties/resize` },
  textDecoThick: { label: "MDN: text-decoration-thickness", url: `${ref}/Properties/text-decoration-thickness` },
  textBoxTrim: { label: "MDN: text-box-trim", url: `${ref}/Properties/text-box-trim` },
  textBoxEdge: { label: "MDN: text-box-edge", url: `${ref}/Properties/text-box-edge` },
  mathCalc: { label: "MDN: calc() dan fungsi matematika", url: `${ref}/Values/calc` },
  styleQuery: { label: "MDN: Container style queries", url: `${guide}/Containment/Container_queries` },
  anchorPos: { label: "MDN: Anchor positioning", url: `${guide}/Anchor_positioning/Using` },
  viewTransitions: { label: "MDN: View transitions", url: `${guide}/View_transitions` },
  interpolate: { label: "MDN: interpolate-size", url: `${ref}/Properties/interpolate-size` },
  fieldSizing: { label: "MDN: field-sizing", url: `${ref}/Properties/field-sizing` },
  contentVis: { label: "MDN: content-visibility", url: `${ref}/Properties/content-visibility` },
  appearanceProp: { label: "MDN: appearance", url: `${ref}/Properties/appearance` },
  htmlSelect: { label: "MDN: Elemen select", url: `${mdn}/Web/HTML/Reference/Elements/select` },
  ifFunction: { label: "MDN: if()", url: `${ref}/Values/if` },
  siblingIndex: { label: "MDN: sibling-index()", url: `${ref}/Values/sibling-index` },
  containerRule: { label: "MDN: @container", url: `${ref}/At-rules/@container` },
  displayProp: { label: "MDN: display", url: `${ref}/Properties/display` },
} as const;
