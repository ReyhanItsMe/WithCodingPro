import type { Lang } from "./types";

export type TokenLang = Extract<Lang, "php" | "go" | "rust" | "java" | "cpp" | "sql" | "bash" | "powershell" | "cmd" | "yaml" | "ini" | "nginx" | "dockerfile">;
type Kind = "comment" | "string" | "number" | "keyword" | "type" | "function" | "variable" | "operator" | "text";

const words = (list: string, flags = "") => new RegExp(`(?:${list.trim().split(/\s+/).join("|")})\\b`, `y${flags}`);
const STRING = /"(?:\\.|[^"\\])*"?|'(?:\\.|[^'\\])*'?/y;
const NUMBER = /\d[\d_]*(?:\.\d+)?/y;
const CALL = /[\p{L}_][\p{L}\p{N}_]*!?(?=\s*\()/uy;
const TYPE = /[A-Z][\p{L}\p{N}_]*/uy;
const WORD = /[\p{L}_][\p{L}\p{N}_]*/uy;
const OPERATOR = /[^\p{L}\p{N}_\s"'`$#]/uy;
const SLASH = /\/\/.*|\/\*.*?(?:\*\/|$)/y;

const PLAIN = /[\p{L}\p{N}_./:@^~*-]+/uy;
const HASH = /#.*/y;

/** Aturan pertama yang cocok menang. */
const RULES: Record<TokenLang, [Kind, RegExp][]> = {
  php: [["comment", /\/\/.*|#(?!\[).*|\/\*.*?(?:\*\/|$)/y], ["string", STRING], ["keyword", /<\?php|<\?=|\?>/y], ["variable", /\$\w+/y],
    ["keyword", words("abstract as break case catch class const continue declare default do echo else elseif enum extends final finally fn for foreach function if implements include instanceof interface match namespace new private protected public readonly require require_once return static switch throw trait try use while yield", "i")],
    ["number", words("true false null", "i")], ["type", words("int string bool float array void mixed self never")], ["function", CALL], ["type", TYPE], ["number", NUMBER], ["text", WORD], ["operator", OPERATOR]],
  go: [["comment", SLASH], ["string", /`[^`]*`?/y], ["string", STRING],
    ["keyword", words("break case chan const continue default defer else fallthrough for func go goto if import interface map package range return select struct switch type var")],
    ["number", words("true false nil iota")], ["type", words("int int64 string bool error float64 byte rune any")], ["function", CALL], ["type", TYPE], ["number", NUMBER], ["text", WORD], ["operator", OPERATOR]],
  rust: [["comment", SLASH], ["type", /'[a-z_]+\b(?!')/y], ["string", STRING], ["keyword", /#!?\[[^\]]*\]/y],
    ["keyword", words("as async await break const continue crate else enum extern fn for if impl in let loop match mod move mut pub ref return self static struct super trait type unsafe use where while")],
    ["number", words("true false")], ["type", words("u8 u16 u32 u64 usize i8 i16 i32 i64 isize f32 f64 bool char str Self")], ["function", CALL], ["function", /[a-z_]+!/y], ["type", TYPE], ["number", NUMBER], ["text", WORD], ["operator", OPERATOR]],
  java: [["comment", SLASH], ["string", /"""|"(?:\\.|[^"\\])*"?|'(?:\\.|[^'\\])*'?/y], ["keyword", /@[A-Za-z]\w*/y],
    ["keyword", words("abstract break case catch class continue default do else enum extends final finally for if implements import instanceof interface new package permits private protected public record return sealed static super switch this throw throws try var while yield")],
    ["number", words("true false null")], ["type", words("int long double float boolean char byte short void")], ["function", CALL], ["type", TYPE], ["number", NUMBER], ["text", WORD], ["operator", OPERATOR]],
  cpp: [["comment", SLASH], ["keyword", /#\s*(?:include|define|pragma|ifdef|ifndef|if|endif|else)\b/y], ["string", STRING],
    ["keyword", words("auto break case catch class const constexpr continue default delete do else enum explicit for friend if inline namespace new noexcept nullptr operator override private protected public return sizeof static struct switch template this throw try typename using virtual while")],
    ["number", words("true false")], ["type", words("int long double float bool char void unsigned short size_t string vector map unordered_map set array optional unique_ptr shared_ptr string_view")], ["function", CALL], ["type", TYPE], ["number", NUMBER], ["text", WORD], ["operator", OPERATOR]],
  sql: [["comment", /--.*|#.*|\/\*.*?(?:\*\/|$)/y], ["string", STRING], ["string", /`[^`]*`?/y],
    ["keyword", words("select from where and or not insert into values update set delete create table database drop alter add column index unique primary foreign key references on join left right inner outer group by having order asc desc limit offset as is in like between distinct exists begin commit rollback start transaction use show explain default auto_increment check constraint cascade restrict union all case when then else end if with", "i")],
    ["number", words("null true false current_timestamp", "i")], ["type", words("int bigint varchar char text decimal boolean date datetime timestamp unsigned enum json", "i")], ["function", CALL], ["number", NUMBER], ["text", WORD], ["operator", OPERATOR]],
  bash: [["comment", /#.*/y], ["string", STRING], ["variable", /\$\w+/y], ["type", /--?[\w-]+/y],
    ["function", words("npm npx node php composer go cargo rustc rustup mysql git cd mkdir curl docker")], ["number", /\d[\d.]*\b/y], ["text", /[\p{L}\p{N}_./:@^~*-]+/uy], ["operator", OPERATOR]],
  powershell: [["comment", /<#.*?(?:#>|$)|#.*/y], ["string", /"(?:`.|[^"`])*"?|'[^']*'?/y], ["variable", /\$(?:\w+(?::\w+)?|\{[^}]*\})/y],
    ["keyword", words("begin break catch continue do else elseif end finally foreach for function if in param process return switch throw try until while", "i")],
    ["function", /[A-Za-z]+-[A-Za-z]+/y], ["type", /-[A-Za-z]\w*|\[[\w.]+\]/y], ["number", /\d[\d.]*(?:[KMG]B)?\b/iy], ["text", /[\p{L}\p{N}_./:\\@~*-]+/uy], ["operator", OPERATOR]],
  cmd: [["comment", /(?:rem\b|::).*/iy], ["string", /"[^"]*"?/y], ["variable", /%%?~?\w+%?|%\*|%~\w+/y], ["type", /\/[A-Za-z][\w:]*|--?[\w-]+/y],
    ["keyword", words("if else for in do not exist goto call exit echo set setlocal endlocal defined errorlevel equ neq gtr lss pause", "i")],
    ["function", words("dir cd md mkdir rd rmdir copy move ren del type findstr tree where cls start robocopy tasklist taskkill ipconfig ping netstat curl git npm node", "i")], ["number", /\d[\d.]*\b/y], ["text", /[\p{L}\p{N}_.:\\@~*-]+/uy], ["operator", OPERATOR]],
  yaml: [["comment", HASH], ["string", STRING], ["keyword", /[\w.-]+(?=:(?:\s|$))/y], ["variable", /\$\{\{.*?\}\}/y], ["number", /\d[\d.]*\b/y], ["text", PLAIN], ["operator", OPERATOR]],
  ini: [["comment", HASH], ["type", /\[[^\]]*\]/y], ["keyword", /[A-Za-z]+(?==)/y], ["string", STRING], ["text", PLAIN], ["operator", OPERATOR]],
  nginx: [["comment", HASH], ["string", STRING], ["variable", /\$\w+/y], ["keyword", /[a-z_]+(?=[ ][^;{]*[;{])/y], ["text", PLAIN], ["operator", OPERATOR]],
  dockerfile: [["comment", HASH], ["string", STRING], ["keyword", words("FROM AS WORKDIR COPY RUN ENV USER EXPOSE CMD ENTRYPOINT ARG")], ["type", /--[\w-]+/y], ["text", PLAIN], ["operator", OPERATOR]],
};
const CLASS: Record<Kind, string> = { comment: "tk-comment", string: "tk-string", number: "tk-number", keyword: "tk-keyword", type: "tk-type", function: "tk-function", variable: "tk-attr", operator: "tk-operator", text: "" };

export const isTokenLang = (lang: Lang): lang is TokenLang => lang in RULES;

/** Memecah kode menjadi potongan berwarna. Gabungan semua potongan selalu sama dengan kode aslinya. */
export function tokenize(code: string, lang: TokenLang): { text: string; cls: string; from: number }[] {
  const out: { text: string; cls: string; from: number }[] = [];
  let at = 0;
  while (at < code.length) {
    let text = code[at];
    let cls = "";
    for (const [kind, rule] of RULES[lang]) {
      rule.lastIndex = at;
      const found = rule.exec(code)?.[0];
      if (found) { text = found; cls = CLASS[kind]; break; }
    }
    const last = out.at(-1);
    if (last && last.cls === cls) last.text += text;
    else out.push({ text, cls, from: at });
    at += text.length;
  }
  return out;
}
