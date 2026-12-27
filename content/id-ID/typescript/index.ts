import { readLessons } from "../js/kit";

const S = (label: string, url: string) => ({ label, url });
const handbook = (label: string, page: string) => S(`TypeScript Handbook: ${label}`, `https://www.typescriptlang.org/docs/handbook/${page}`);

const SOURCES = {
  "ts-handbook-intro": handbook("Introduction", "intro.html"),
  "ts-everyday": handbook("Types on Everyday Types", "2/everyday-types.html"),
  "ts-functions": handbook("Functions", "functions.html"),
  "ts-objects": handbook("Objects", "2/objects.html"),
  "ts-interfaces": handbook("Interfaces", "interfaces.html"),
  "ts-unions": handbook("Unions and Intersections", "unions-and-intersections.html"),
  "ts-literals": handbook("Literal Types", "literal-types.html"),
  "ts-narrowing": handbook("Narrowing", "2/narrowing.html"),
  "ts-advanced": handbook("Advanced Types", "advanced-types.html"),
  "ts-enums": handbook("Enums", "enums.html"),
  "ts-classes": handbook("Classes", "classes.html"),
  "ts-generics": handbook("Generics", "generics.html"),
  "ts-utility": handbook("Utility Types", "utility-types.html"),
  "ts-modules": handbook("Modules", "modules.html"),
  "ts-dom": handbook("DOM Manipulation", "dom-manipulation.html"),
  "ts-decl": handbook("Declaration Files", "declaration-files/introduction.html"),
  "ts-compat": handbook("Type Compatibility", "type-compatibility.html"),
  "ts-tsconfig": S("Referensi tsconfig", "https://www.typescriptlang.org/tsconfig/"),
};

const files = import.meta.glob<string>("./*.md", { query: "?raw", import: "default", eager: true });
export const typescriptLessons = Object.keys(files).sort().flatMap((name) => readLessons(files[name], { track: "frontend", lang: "tsx", level: "beginner", category: "typescript" }, SOURCES));
