import { javascriptLanguage } from "@codemirror/lang-javascript";

/** Menyisipkan `__tick()` di setiap perulangan, supaya perulangan tanpa akhir di iframe tidak membekukan aplikasi. */
export function guardLoops(code: string): string {
  const inserts: [number, string][] = [];
  javascriptLanguage.parser.parse(code).iterate({
    enter: ({ name, node }) => {
      if (!/^(For|While|Do)Statement$/.test(name)) return;
      const body = name === "DoStatement" ? node.firstChild?.nextSibling : node.lastChild;
      if (!body) return;
      if (body.name === "Block") inserts.push([body.from + 1, "__tick();"]);
      else if (/Statement|Declaration/.test(body.name)) inserts.push([body.from, "{__tick();"], [body.to, "}"]);
    },
  });
  let out = code;
  for (const [at, text] of inserts.sort((a, b) => b[0] - a[0])) out = out.slice(0, at) + text + out.slice(at);
  return out;
}
