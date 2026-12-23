import { css, cssLanguage } from "@codemirror/lang-css";
import { html, htmlLanguage } from "@codemirror/lang-html";
import { javascript, javascriptLanguage } from "@codemirror/lang-javascript";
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

export const parserFor = (lang: Lang) =>
  (lang === "html" ? htmlLanguage : lang === "css" ? cssLanguage : javascriptLanguage).parser;
export const languageFor = (lang: Lang) => (lang === "html" ? html() : lang === "css" ? css() : javascript());
export const LANG_LABEL: Record<Lang, [string, string]> = {
  javascript: ["JavaScript", "#FCD34D"], html: ["HTML", "#F472B6"], css: ["CSS", "#C4A7F7"], json: ["JSON", "#86EFAC"],
};
