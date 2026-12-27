import { readLessons } from "../js/kit";

const S = (label: string, url: string) => ({ label, url });

const SOURCES = {
  "md-panduan": S("GitHub: Basic writing and formatting syntax", "https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax"),
  "md-readme": S("CommonMark Help", "https://commonmark.org/help/"),
};

const files = import.meta.glob<string>("./*.md", { query: "?raw", import: "default", eager: true });
export const markdownLessons = Object.keys(files).sort().flatMap((name) => readLessons(files[name], { track: "web", lang: "text", level: "beginner", category: "markdown" }, SOURCES));
