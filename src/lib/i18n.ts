import id from "../../locales/id-ID/ui.json";

type Tree = { [key: string]: string | number | Tree };
const fallback = id as Tree;
// Tambahkan bahasa baru di sini; kunci yang belum diterjemahkan memakai id-ID.
const locales: Record<string, Tree> = { "id-ID": fallback };
const active = "id-ID";
/** Untuk format tanggal. */
export const locale = active;

function lookup(tree: Tree | undefined, key: string): string | undefined {
  let node: Tree[string] | undefined = tree;
  for (const part of key.split(".")) {
    if (typeof node !== "object") return undefined;
    node = node[part];
  }
  return typeof node === "string" ? node : undefined;
}

export function t(key: string, vars: Record<string, string | number> = {}): string {
  const text = lookup(locales[active], key) ?? lookup(fallback, key) ?? key;
  return text.replace(/\{(\w+)\}/g, (match, name) => String(vars[name] ?? match));
}

/** Menyusun nama menjadi "A, B, dan C". */
export const listOf = (names: string[]): string => new Intl.ListFormat(locale).format(names);
