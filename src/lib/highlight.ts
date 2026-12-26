import { parser as cssParser } from "@lezer/css";
import { configureNesting, parser as htmlParser } from "@lezer/html";
import { parser as javascriptParser } from "@lezer/javascript";
import { tagHighlighter, tags as t } from "@lezer/highlight";
import type { Lang } from "./types";

export const highlighter = tagHighlighter([
  { tag: [t.keyword, t.controlKeyword, t.modifier, t.definitionKeyword, t.operatorKeyword, t.documentMeta], class: "tk-keyword" },
  { tag: [t.function(t.variableName), t.function(t.propertyName), t.macroName], class: "tk-function" },
  { tag: [t.string, t.special(t.string), t.attributeValue], class: "tk-string" },
  { tag: [t.number, t.bool, t.null, t.atom, t.unit, t.color], class: "tk-number" },
  { tag: [t.typeName, t.className, t.namespace], class: "tk-type" },
  { tag: [t.tagName], class: "tk-tag" },
  { tag: [t.attributeName, t.propertyName], class: "tk-attr" },
  { tag: [t.operator, t.punctuation, t.separator, t.bracket, t.angleBracket], class: "tk-operator" },
  { tag: [t.comment, t.lineComment, t.blockComment], class: "tk-comment" },
  { tag: [t.regexp, t.escape, t.invalid], class: "tk-special" },
]);

// Parser dipakai langsung (tanpa CodeMirror) agar editor hanya dimuat di layar latihan.
const htmlWithNesting = htmlParser.configure({
  wrap: configureNesting(
    [{ tag: "script", parser: javascriptParser }, { tag: "style", parser: cssParser }],
    [{ name: "style", parser: cssParser.configure({ top: "Styles" }) }],
  ),
});
const jsxParser = javascriptParser.configure({ dialect: "jsx" });
const tsxParser = javascriptParser.configure({ dialect: "jsx ts" });
export const parserFor = (lang: Lang) => (lang === "jsx" ? jsxParser : lang === "tsx" ? tsxParser : lang === "html" || lang === "xml" ? htmlWithNesting : lang === "css" ? cssParser : javascriptParser);
export const LANG_LABEL: Record<Lang, [string, string]> = {
  javascript: ["JavaScript", "#FCD34D"], html: ["HTML", "#F472B6"], css: ["CSS", "#C4A7F7"], json: ["JSON", "#86EFAC"],
  jsx: ["JSX", "#67E8F9"], tsx: ["TSX", "#93C5FD"], php: ["PHP", "#A5B4FC"], go: ["Go", "#7DD3FC"], rust: ["Rust", "#FDBA74"], java: ["Java", "#FCA5A5"], cpp: ["C++", "#93C5FD"], sql: ["SQL", "#93C5FD"], bash: ["Terminal", "#C9C9D2"], powershell: ["PowerShell", "#93C5FD"], cmd: ["Command Prompt", "#C9C9D2"], yaml: ["YAML", "#FCA5A5"], ini: ["Pengaturan", "#C9C9D2"], nginx: ["Nginx", "#86EFAC"], dockerfile: ["Dockerfile", "#7DD3FC"], xml: ["XML", "#F472B6"], python: ["Python", "#FACC15"], text: ["Teks", "#C9C9D2"],
};
