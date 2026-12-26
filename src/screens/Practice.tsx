import { ArrowRight, Braces, Check, File, FileCode, FileImage, FileJson, FilePlus2, FileText, FileType, Folder, FolderPlus, Home, Lightbulb, PanelLeft, Play, RotateCcw, Save, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { NotFound } from "../App";
import { exerciseById, lessons, projects } from "../../content";
import { CodeEditor } from "../components/CodeEditor";
import { Broken, LiveFrame, Preview, UnknownClasses } from "../components/Preview";
import { CodeBlock, ModeTag, Rich, Spinner, TopBar } from "../components/ui";
import { t } from "../lib/i18n";
import { takeDraft } from "../lib/draft";
import { usePage, usesReact } from "../lib/libs";
import { createProjectFile, initProjectRoot, makeProjectDir, readProjectBytes, readProjectText, saveText, scanProject, serveProject, stageProjectBytes, stageWebProject, writeProjectText } from "../lib/native";
import { go } from "../lib/router";
import { evaluate, isReact, type Evaluation } from "../lib/runner";
import { previewDoc } from "../lib/preview";
import { playSfx } from "../lib/sfx";
import { useStore } from "../lib/store";
import type { Exercise, Lang, Lib } from "../lib/types";
import { lessonOpen, nextAfter, passed as lessonPassed } from "../lib/access";
import { LockedLesson } from "./Gate";

export type Tab = "brief" | "editor" | "result";

function Tabs<T extends string>({ value, items, onPick, className = "" }: { value: T; items: [T, string][]; onPick: (v: T) => void; className?: string }) {
  return (
    <div role="tablist" className={`flex flex-none border-b border-raised bg-canvas ${className}`}>
      {items.map(([id, label]) => (
        <button key={id} role="tab" aria-selected={value === id} onClick={() => { playSfx("click"); onPick(id); }}
          className={`tab min-h-11 flex-1 text-[14px] font-semibold ${value === id ? "is-on text-ink" : "text-muted"}`}>{label}</button>
      ))}
    </div>
  );
}

const Output = ({ lines }: { lines: string[] }) => <pre className="code-scroll rounded-lg border border-raised bg-editor p-3 font-mono text-[13.5px] whitespace-pre-wrap">{lines.join("\n")}</pre>;
export const ErrorText = ({ error }: { error: string }) => <p className="rounded-lg bg-danger/14 p-3 font-mono text-[13.5px] break-words text-danger">{error === "timeout" ? t("practice.timeout") : error}</p>;

export function Checks({ result }: { result: Evaluation }) {
  return (
    <ul className="anim-stagger space-y-3">
      {result.checks.map((c, i) => (
        <li key={i} className="flex gap-3">
          {c.ok ? <Check size={19} className="mt-0.5 flex-none text-ok" /> : <X size={19} className="mt-0.5 flex-none text-danger" />}
          <span className="min-w-0">
            <span className="block">{c.label}</span>
            {!c.ok && c.detail && !result.error && <span className="block font-mono text-[13px] break-words text-muted">{t("practice.got", { value: c.detail })}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** HP: satu panel per tab. Desktop: petunjuk dan hasil di kiri, editor di kanan. */
export function Workspace({ tab, setTab, brief, editor, result, action }: { tab: Tab; setTab: (t: Tab) => void; brief: ReactNode; editor: ReactNode; result: ReactNode; action?: ReactNode }) {
  const hide = (name: Tab) => (tab === name ? "" : "hidden lg:block");
  return (
    <>
      <Tabs className="lg:hidden" value={tab} onPick={setTab} items={[["brief", t("practice.brief")], ["editor", t("practice.editor")], ["result", t("practice.result")]]} />
      <div className="flex min-h-0 min-w-0 flex-1 lg:grid lg:grid-cols-[minmax(320px,2fr)_3fr]">
        <div className={`min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden lg:border-r lg:border-raised ${tab === "editor" ? "hidden lg:block" : ""}`}>
          <div className={`panel min-w-0 p-5 ${hide("brief")}`}>{brief}</div>
          <div className={`panel min-w-0 p-5 lg:border-t lg:border-raised ${hide("result")}`} aria-live="polite">{result}</div>
        </div>
        <div className={`min-h-0 min-w-0 flex-1 flex-col ${tab === "editor" ? "flex" : "hidden lg:flex"}`}>{editor}</div>
      </div>
      {action ? <footer className="flex flex-none gap-2 border-t border-raised bg-canvas p-3">{action}</footer> : null}
    </>
  );
}

/** Bahasa lain tidak bisa dijalankan di dalam aplikasi, jadi hanya tulisannya yang diperiksa. */
const RUNS: string[] = ["javascript", "html", "css", "json"];
function PlainPreview({ html, css, lib }: { html: string; css?: string; lib?: Lib }) {
  const files = usePage(lib, { html, css });
  if (!files) return null;
  return files.error ? <Broken text={files.error} /> : <><Preview doc={previewDoc(html, files.css)} />{lib === "tailwind" && <UnknownClasses html={html} css={css} />}</>;
}

export const checkExercise = (x: Exercise, code: string): Promise<Evaluation> => evaluate(x.checks, x.lang, code, x.lang === "css" ? undefined : x.html, undefined, x.files);
/** Halaman, berkas, dan kode awal yang menyertai soal. */
export function Given({ x }: { x: Exercise }) {
  return (
    <>
      {x.lang === "javascript" && x.html && <div className="min-w-0"><p className="mb-2 text-[13px] text-muted">{t("practice.page")}</p><CodeBlock code={x.html} lang="html" /></div>}
      {Object.entries(x.files ?? {}).map(([name, text]) => <div key={name} className="min-w-0"><p className="mb-2 text-[13px] text-muted">{t("practice.file", { name })}</p><CodeBlock code={text} lang={/js$/.test(name) ? "javascript" : name.endsWith(".json") ? "json" : "text"} /></div>)}
      <div className="min-w-0 lg:hidden"><CodeBlock code={x.starter} lang={x.lang} /></div>
    </>
  );
}

export function PracticeScreen({ id }: { id: string }) {
  const entry = exerciseById.get(id);
  const s = useStore();
  if (!entry) return <NotFound />;
  return lessonOpen(s, entry.lesson) ? <ExerciseView entry={entry} /> : <LockedLesson lesson={entry.lesson} />;
}

function ExerciseView({ entry }: { entry: NonNullable<ReturnType<typeof exerciseById.get>> }) {
  const { exercise: x, lesson } = entry;
  const id = x.id;
  const s = useStore();
  const { finishExercise, finishLesson } = s;
  const [tab, setTab] = useState<Tab>("brief");
  const [code, setCode] = useState(x.starter);
  const [round, setRound] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [hints, setHints] = useState(0);
  const [solution, setSolution] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ value: Evaluation; code: string; xp: number; opened: boolean } | null>(null);
  const bannerRef = useRef<HTMLDivElement>(null);
  // Animasi banner diputar ulang di nodanya sendiri (bukan diganti key-nya), supaya hasil percobaan lama tidak tertinggal di atas hasil baru.
  useEffect(() => {
    const el = bannerRef.current;
    if (!el || !result) return;
    el.classList.remove("anim-celebrate", "anim-shake");
    void el.offsetWidth;
    el.classList.add(result.value.passed ? "anim-celebrate" : "anim-shake");
  }, [attempt, result]);
  const exIndex = lesson.exercises.indexOf(x);
  const next = lesson.exercises[exIndex + 1];
  const nextLesson = nextAfter(s, lessons, lesson);

  const check = async () => {
    setBusy(true);
    const value = await checkExercise(x, code);
    const opened = value.passed && !lessonPassed(s, lesson);
    const xp = value.passed ? finishExercise(id, hints, solution) : 0;
    if (value.passed) {
      // Satu latihan benar sudah menuntaskan materi. Sisanya boleh dikerjakan kapan saja.
      finishLesson(lesson.id);
      playSfx("success");
    } else {
      playSfx("error");
    }
    setAttempt((n) => n + 1);
    setResult({ value, code, xp, opened });
    setBusy(false);
    setTab("result");
    (document.activeElement as HTMLElement | null)?.blur();
  };
  const reset = () => {
    playSfx("click");
    setCode(x.starter);
    setRound(round + 1);
    setResult(null);
    setTab("editor");
  };
  // replace: true agar tombol Back tidak mengembalikan user ke latihan yang baru selesai.
  const goAfterPass = (target: string) => {
    playSfx("nav");
    go(target, true);
  };
  const passed = result?.value.passed === true && result.code === code;

  const brief = (
    <div className="min-w-0 space-y-5">
      <div className="flex items-center gap-3"><ModeTag mode={x.mode} /><span className="tabular text-[13px] text-muted">{t("common.xp", { n: x.xp })}</span></div>
      <p className="text-[17px] break-words"><Rich text={x.brief} /></p>
      <Given x={x} />
      {hints > 0 && (
        <ol className="space-y-2">
          {x.hints.slice(0, hints).map((h) => (
            <li key={h} className="anim-pop flex gap-3 rounded-lg bg-warn/8 p-3">
              <Lightbulb size={18} className="mt-1 flex-none text-warn" />
              <span className="min-w-0 break-words"><Rich text={h} /></span>
            </li>
          ))}
        </ol>
      )}
      {solution ? (
        <div className="min-w-0">
          <p className="mb-2 font-semibold">{t("practice.solution_title")}</p>
          <CodeBlock code={x.solution} lang={x.lang} />
        </div>
      ) : (
        <div>
          <button
            className="btn btn-side w-full"
            onClick={() => {
              playSfx("hint");
              if (hints < x.hints.length) setHints(hints + 1);
              else setSolution(true);
            }}
          >
            {hints < x.hints.length ? t("practice.hint", { n: hints + 1, total: x.hints.length }) : t("practice.solution")}
          </button>
          <p className="mt-2 text-[13px] text-muted">{t(hints < x.hints.length ? "practice.hint_cost" : "practice.solution_cost")}</p>
        </div>
      )}
    </div>
  );

  const output = !result ? <p className="text-soft">{t("practice.none")}</p> : (
    <div key={round} className="min-w-0 space-y-5">
      <div ref={bannerRef} className={`rounded-xl border p-4 ${result.value.passed ? "anim-celebrate border-ok/40 bg-ok/8" : "anim-shake border-danger/40 bg-danger/8"}`}>
        <h2 className={`text-[21px] font-semibold ${result.value.passed ? "text-ok" : "text-danger"}`}>{t(result.value.passed ? "practice.pass" : "practice.fail")}</h2>
        {result.value.passed && <p className="tabular text-soft">{result.xp ? <span className="anim-pop inline-block">{t("practice.xp", { xp: result.xp })}</span> : t("practice.again")}</p>}
        {result.opened && nextLesson && <p className="mt-1 text-soft">{t("gate.opened", { title: nextLesson.title })}</p>}
      </div>
      {result.value.error && <ErrorText error={result.value.error} />}
      <Checks result={result.value} />
      {result.value.logs.length > 0 && <div className="min-w-0"><p className="mb-2 text-[13px] text-muted">{t("practice.output")}</p><Output lines={result.value.logs} /></div>}
      {x.lang === "javascript" && x.html && !result.value.error && <LiveFrame key={attempt} js={result.code} html={x.html} guard />}
      {x.lang === "html" && (lesson.lib === "bootstrap" ? <LiveFrame key={attempt} js="" html={result.code} lib="bootstrap" /> : <PlainPreview html={result.code} lib={lesson.lib} />)}
      {isReact(x.lang) && x.html && !result.value.error && <LiveFrame key={attempt} js={result.code} html={x.html} lib={lesson.lib === "tailwind" ? "react-tailwind" : "react"} guard />}
      {(!RUNS.includes(x.lang) || (x.lang === "javascript" && x.checks.every((c) => c.kind === "source"))) && !(isReact(x.lang) && x.html) && <p className="text-[14px] text-muted">{t("practice.source_only")}</p>}
      {x.lang === "css" && <PlainPreview html={x.html ?? ""} css={result.code} lib={lesson.lib} />}
      {passed && (
        next ? (
          <div className="flex gap-2">
            <button className="btn btn-side flex-none px-3!" aria-label={t("practice.to_lesson")} onClick={() => goAfterPass(`lesson/${lesson.id}`)}>{t("lesson.practice_back")}</button>
            <button className="btn btn-main flex-1" onClick={() => goAfterPass(`practice/${next.id}`)}><span className="truncate">{t("practice.next_short")}</span><ArrowRight size={17} className="flex-none" /></button>
          </div>
        ) : (
          <div className="grid w-full grid-cols-3 gap-2">
            <button className="btn btn-side min-w-0 px-2! text-[13px]" onClick={() => goAfterPass(`lesson/${lesson.id}`)}><span className="truncate">{t("practice.to_lesson_short")}</span></button>
            <button className="btn btn-side min-w-0 px-2! text-[13px]" onClick={() => goAfterPass("home")}><Home size={16} className="flex-none" /><span className="truncate">{t("nav.home")}</span></button>
            <button className="btn btn-main min-w-0 px-2! text-[13px]" onClick={() => goAfterPass(nextLesson ? `lesson/${nextLesson.id}` : "tracks")}><span className="truncate">{nextLesson ? t("practice.next_lesson") : t("nav.tracks")}</span><ArrowRight size={16} className="flex-none" /></button>
          </div>
        )
      )}
    </div>
  );

  return (
    <div className="flex h-full min-w-0 flex-col">
      <TopBar title={x.title} back={`lesson/${lesson.id}`} replace>
        <button className="icon-btn" aria-label={t("practice.reset")} onClick={reset}><RotateCcw size={19} /></button>
        {passed ? (
          next ? (
            <button className="btn btn-main" onClick={() => goAfterPass(`practice/${next.id}`)}><span className="hidden min-[420px]:inline">{t("practice.next_short")}</span><ArrowRight size={17} /></button>
          ) : (
            <button className="btn btn-main" onClick={() => goAfterPass(nextLesson ? `lesson/${nextLesson.id}` : "tracks")}><span className="hidden min-[420px]:inline">{nextLesson ? t("practice.next_short") : t("nav.tracks")}</span><ArrowRight size={17} /></button>
          )
        ) : (
          <button className="btn btn-main" disabled={busy} aria-label={t("practice.check")} onClick={() => void check()}>{busy ? <Spinner /> : <Check size={16} />}<span className="hidden min-[420px]:inline">{t("practice.check_short")}</span></button>
        )}
      </TopBar>
      <Workspace tab={tab} setTab={setTab} brief={brief} result={output}
        editor={<CodeEditor key={round} initial={x.starter} lang={x.lang} onChange={setCode} mark={{ lines: x.mark, mode: x.mode }} />} />
    </div>
  );
}

export function ProjectScreen({ id }: { id: string }) {
  const project = projects.find((p) => p.id === id);
  const { projects: all, saveProject, finishProject } = useStore();
  const saved = all[id];
  const [tab, setTab] = useState<Tab>("brief");
  const [first] = useState(saved?.code ?? project?.starter ?? "");
  const [result, setResult] = useState<Evaluation | null>(null);
  const [note, setNote] = useState<string | null>(null);
  if (!project) return <NotFound />;
  const index = Math.min(saved?.step ?? 0, project.steps.length - 1);
  const step = project.steps[index];
  const code = saved?.code ?? first;
  const last = index === project.steps.length - 1;
  const move = (n: number) => { playSfx("click"); saveProject(id, { step: n, code }); setResult(null); setTab("brief"); };
  const check = async () => {
    const res = await evaluate(step.checks, "html", code);
    playSfx(res.passed ? "success" : "error");
    setResult(res);
    setTab("result");
  };
  const save = () => {
    playSfx("click");
    return saveText(project.fileName, `<!doctype html>\n<html lang="id">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${project.title}</title>\n${code}\n</html>\n`)
      .then((ok) => setNote(ok ? t("project.saved") : null), () => setNote(t("project.save_failed")));
  };
  return (
    <div className="flex h-full min-w-0 flex-col">
      <TopBar title={project.title} back="projects" replace />
      <Workspace tab={tab} setTab={setTab}
        brief={<div className="min-w-0 space-y-5">
          <p className="tabular text-[13px] text-muted">{t("project.step", { n: index + 1, total: project.steps.length })}</p>
          <h2 key={index} className="anim-rise text-[21px] font-semibold">{step.title}</h2>
          <p className="text-[16px] break-words"><Rich text={step.body} /></p>
          <div className="min-w-0"><p className="mb-2 text-[13px] text-muted">{t("project.sample")}</p><CodeBlock code={step.sample} lang="html" /></div>
          {index > 0 && <button className="btn btn-ghost px-0!" onClick={() => move(index - 1)}>{t("project.prev")}</button>}
        </div>}
        result={<div className="min-w-0 space-y-5">
          {result ? <Checks result={result} /> : <p className="text-soft">{t("practice.none")}</p>}
          <Preview doc={previewDoc(code)} />
          {saved?.done && (
            <div className="card anim-celebrate space-y-3 border-ok/40 p-4">
              <h2 className="text-[19px] font-semibold text-ok">{t("project.done")}</h2>
              <p className="text-soft">{t("project.done_body")}</p>
              <div className="flex flex-wrap gap-2">
                <button className="btn btn-side flex-1" onClick={() => void save()}>{t("project.export")}</button>
                <button className="btn btn-main flex-1" onClick={() => { playSfx("nav"); go("projects", true); }}>{t("projects.back_ideas")}</button>
              </div>
              {note && <p className="text-soft">{note}</p>}
            </div>
          )}
        </div>}
        editor={<CodeEditor initial={first} lang="html" onChange={(value) => { saveProject(id, { code: value }); setResult(null); }} />}
        action={result?.passed && !(last && saved?.done)
          ? <button className="btn btn-main flex-1" onClick={() => { if (last) { finishProject(id); playSfx("complete"); } else move(index + 1); }}>{t(last ? "project.finish" : "common.next")}</button>
          : tab === "brief"
            ? <button className="btn btn-main flex-1" onClick={() => { playSfx("click"); setTab("editor"); }}>{t("practice.editor")}</button>
            : <button className="btn btn-main flex-1" onClick={() => void check()}>{t("project.check")}</button>} />
    </div>
  );
}

/* ---------- Editor Coba: workspace WithCodingPro/sandbox, sidebar berkas, tab, putar ke localhost aplikasi ---------- */

interface PFile {
  path: string;
  rel: string;
  name: string;
  dir: boolean;
  text: boolean;
  content: string;
  loaded: boolean;
  dirty: boolean;
  diskPath?: string;
  url?: string;
}

const IMAGE_EXTS = ["png", "jpg", "jpeg", "gif", "webp", "svg", "avif", "bmp", "ico"];
const TEXT_LANGS: Record<string, Lang> = { html: "html", htm: "html", css: "css", js: "javascript", mjs: "javascript", jsx: "jsx", tsx: "tsx", json: "json", md: "text", txt: "text" };
const extOf = (name: string) => name.split(".").pop()?.toLowerCase() ?? "";
const isImageName = (name: string) => IMAGE_EXTS.includes(extOf(name));
const isTextName = (name: string) => extOf(name) in TEXT_LANGS;
const parentRel = (rel: string) => {
  const i = Math.max(rel.lastIndexOf("/"), rel.lastIndexOf("\\"));
  return i >= 0 ? rel.slice(0, i) : "";
};
const lastSeg = (p: string) => p.split(/[\\/]/).filter(Boolean).pop() ?? p;
const relOfPath = (root: string, p: string) => (p.startsWith(root) ? p.slice(root.length).replace(/^[\\/]/, "") : p);

function fileIcon(name: string, dir = false) {
  if (dir) return <Folder size={16} className="flex-none text-warn" />;
  const ext = extOf(name);
  if (ext === "html" || ext === "htm") return <FileCode size={16} className="flex-none text-danger" />;
  if (ext === "css") return <FileType size={16} className="flex-none text-info" />;
  if (ext === "js" || ext === "mjs" || ext === "jsx" || ext === "tsx") return <Braces size={16} className="flex-none text-warn" />;
  if (ext === "json") return <FileJson size={16} className="flex-none text-ok" />;
  if (IMAGE_EXTS.includes(ext)) return <FileImage size={16} className="flex-none text-muted" />;
  if (ext === "md" || ext === "txt") return <FileText size={16} className="flex-none text-soft" />;
  return <File size={16} className="flex-none text-muted" />;
}

const templateFor = (ext: string) =>
  ext === "html"
    ? "<!doctype html>\n<html lang=\"id\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>Proyekku</title>\n<link rel=\"stylesheet\" href=\"style.css\">\n</head>\n<body>\n\n<script src=\"script.js\"></script>\n</body>\n</html>\n"
    : ext === "css" ? "/* style.css */\n"
    : ext === "js" ? "// script.js\n"
    : "# Judul Proyek\n\nTulis dokumentasi proyekmu di sini.\n";

/** Markdown sederhana menjadi satu halaman HTML statis untuk pratinjau localhost. */
function mdToHtml(md: string, title: string) {
  const esc = (x: string) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const inline = (x: string) => esc(x).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  const out: string[] = [];
  let inList = false;
  let inCode = false;
  let codeBuf: string[] = [];
  const closeList = () => { if (inList) { out.push("</ul>"); inList = false; } };
  for (const line of md.split("\n")) {
    if (line.trim().startsWith("```")) {
      if (inCode) { out.push(`<pre><code>${esc(codeBuf.join("\n"))}</code></pre>`); codeBuf = []; inCode = false; }
      else { closeList(); inCode = true; }
      continue;
    }
    if (inCode) { codeBuf.push(line); continue; }
    const h = line.match(/^(#{1,6})\s+(.*)$/);
    if (h) { closeList(); out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`); continue; }
    if (/^\s*---\s*$/.test(line)) { closeList(); out.push("<hr>"); continue; }
    const item = line.match(/^\s*[-*]\s+(.*)$/);
    if (item) {
      if (!inList) { out.push("<ul>"); inList = true; }
      out.push(`<li>${inline(item[1])}</li>`);
      continue;
    }
    closeList();
    if (line.trim()) out.push(`<p>${inline(line)}</p>`);
  }
  if (inCode) out.push(`<pre><code>${esc(codeBuf.join("\n"))}</code></pre>`);
  closeList();
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title><style>body{font-family:system-ui,sans-serif;max-width:760px;margin:24px auto;padding:0 16px;line-height:1.65;color:#111}pre{background:#f3f3f3;padding:12px;overflow:auto;border-radius:8px}code{background:#f3f3f3;padding:1px 5px;border-radius:4px}pre code{background:none;padding:0}</style></head><body>${out.join("\n")}</body></html>`;
}

export function SandboxScreen() {
  const s = useStore();
  const [draft] = useState(takeDraft);
  const lib = draft?.lib;
  const [folderRoot, setFolderRoot] = useState<string | null>(null);
  const folderName = "sandbox";
  const [files, setFiles] = useState<PFile[]>(() => {
    const make = (name: string, content: string): PFile => ({ path: name, rel: name, name, dir: false, text: true, content, loaded: true, dirty: false });
    const js = make("script.js", draft?.javascript ?? t("sandbox.sample_js"));
    const css = make("style.css", draft?.css ?? t("sandbox.sample_css"));
    const html = make("index.html", draft?.html ?? t("sandbox.sample_html"));
    return lib === "node" ? [js] : usesReact(lib) ? [css, js] : [html, css, js];
  });
  const [tabs, setTabs] = useState<string[]>(["script.js"]);
  const [active, setActive] = useState("script.js");
  const [sidebar, setSidebar] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [savedFlash, setSavedFlash] = useState(false);
  const [selectedDir, setSelectedDir] = useState("");
  const [createKind, setCreateKind] = useState<"file" | "folder" | null>(null);
  const [draftName, setDraftName] = useState("");
  const [draftExt, setDraftExt] = useState("html");
  const current = files.find((f) => f.path === active);
  const hasIndex = files.some((f) => !f.dir && f.rel === "index.html");
  const currentMd = !!current && !current.dir && extOf(current.name) === "md";
  const canPlay = !lib && (hasIndex || currentMd);

  useEffect(() => {
    if (!note) return;
    const id = setTimeout(() => setNote(null), 2600);
    return () => clearTimeout(id);
  }, [note]);
  useEffect(() => {
    if (!savedFlash) return;
    const id = setTimeout(() => setSavedFlash(false), 1400);
    return () => clearTimeout(id);
  }, [savedFlash]);

  const patch = (path: string, patchFile: Partial<PFile>) => setFiles((prev) => prev.map((f) => (f.path === path ? { ...f, ...patchFile } : f)));

  const applyEntries = (root: string, entries: { name: string; path: string; dir: boolean }[], keepOpen: boolean) => {
    const mapped: PFile[] = entries.map((e) => {
      const rel = relOfPath(root, e.path);
      const old = files.find((f) => f.diskPath === e.path);
      return old ?? { path: e.path, rel, name: e.name, dir: e.dir, text: !e.dir && isTextName(e.name), content: "", loaded: false, dirty: false, diskPath: e.dir ? undefined : e.path };
    });
    setFiles(mapped);
    if (!keepOpen) {
      const first = mapped.find((f) => !f.dir && f.rel === "index.html") ?? mapped.find((f) => !f.dir && f.text) ?? mapped.find((f) => !f.dir);
      setTabs(first ? [first.path] : []);
      setActive(first?.path ?? "");
      if (first) void openFile(first);
    } else {
      setTabs((prev) => prev.filter((p) => mapped.some((f) => f.path === p)));
      if (!mapped.some((f) => f.path === active)) {
        const first = mapped.find((f) => !f.dir && f.text);
        setActive(first?.path ?? "");
        if (first) setTabs((prev) => (prev.includes(first.path) ? prev : [...prev, first.path]));
      }
    }
  };

  const initWorkspace = async () => {
    const root = await initProjectRoot();
    if (!root) return;
    setFolderRoot(root);
    let entries = await scanProject(root);
    const hasFiles = entries.some((e) => !e.dir);
    if (!hasFiles) {
      for (const f of files) if (!f.dir && f.text) await createProjectFile(root, f.name, f.content);
      entries = await scanProject(root);
    }
    applyEntries(root, entries, false);
  };
  useEffect(() => { void initWorkspace(); }, []);

  const refresh = async () => {
    if (!folderRoot) return;
    applyEntries(folderRoot, await scanProject(folderRoot), true);
  };

  const openFile = async (file: PFile) => {
    playSfx("click");
    if (!file.text && !isImageName(file.name)) {
      setNote(t("sandbox.external_only"));
      return;
    }
    if (!tabs.includes(file.path)) setTabs([...tabs, file.path]);
    setActive(file.path);
    if (file.loaded || !file.diskPath) return;
    if (file.text) {
      const text = await readProjectText(file.diskPath);
      if (text !== null) patch(file.path, { content: text, loaded: true });
    } else {
      const bytes = await readProjectBytes(file.diskPath);
      if (bytes) {
        const ext = extOf(file.name);
        const mime = ext === "svg" ? "image/svg+xml" : `image/${ext === "jpg" ? "jpeg" : ext}`;
        patch(file.path, { url: URL.createObjectURL(new Blob([bytes.buffer as ArrayBuffer], { type: mime })), loaded: true });
      }
    }
  };

  const closeTab = (path: string) => {
    playSfx("click");
    const next = tabs.filter((p) => p !== path);
    setTabs(next);
    if (active === path) setActive(next[next.length - 1] ?? "");
  };

  const save = async () => {
    const f = current;
    if (!f || !f.text || !f.loaded) return;
    playSfx("click");
    const ok = f.diskPath ? await writeProjectText(f.diskPath, f.content) : await saveText(f.name, f.content);
    if (ok) {
      patch(f.path, { dirty: false });
      setSavedFlash(true);
      setNote(t("sandbox.saved"));
    } else {
      setNote(t("project.save_failed"));
      playSfx("error");
    }
  };

  const play = async () => {
    playSfx("click");
    setNote(null);
    try {
      let dir: string | null = null;
      if (folderRoot) {
        for (const f of files) if (f.dirty && f.diskPath && f.text) await writeProjectText(f.diskPath, f.content);
        if (currentMd && current) {
          const md = current.loaded ? current.content : (await readProjectText(current.diskPath ?? "")) ?? "";
          const rootTexts: { name: string; text: string }[] = [];
          for (const f of files) {
            if (f.dir || !f.text || parentRel(f.rel) !== "" || f.name === "index.html") continue;
            rootTexts.push({ name: f.name, text: f.loaded ? f.content : (await readProjectText(f.diskPath ?? "")) ?? "" });
          }
          dir = await stageWebProject([...rootTexts, { name: "index.html", text: mdToHtml(md, current.name) }]);
          if (!dir) throw new Error("local");
          for (const f of files) {
            if (!f.dir && isImageName(f.name) && parentRel(f.rel) === "" && f.diskPath) {
              const bytes = await readProjectBytes(f.diskPath);
              if (bytes) await stageProjectBytes(f.name, bytes);
            }
          }
        } else {
          dir = folderRoot;
        }
      } else {
        dir = await stageWebProject(files.filter((f) => f.text).map((f) => ({ name: f.name, text: f.content })));
      }
      if (!dir) throw new Error("local");
      const url = await serveProject(dir, s.previewPort);
      if (!url) throw new Error("local");
      playSfx("success");
      go("localprev/index.html");
    } catch {
      setNote(t("sandbox.play_failed"));
      playSfx("error");
    }
  };

  const createItem = async () => {
    if (!folderRoot || !createKind) return;
    const clean = draftName.trim();
    if (!clean) return;
    playSfx("click");
    const parentAbs = selectedDir ? `${folderRoot}/${selectedDir}` : folderRoot;
    const ok = createKind === "folder"
      ? await makeProjectDir(parentAbs, clean)
      : await createProjectFile(parentAbs, `${clean}.${draftExt}`, templateFor(draftExt));
    if (!ok) {
      setNote(t("sandbox.exists"));
      return;
    }
    setCreateKind(null);
    setDraftName("");
    await refresh();
  };

  const langFor = (f: PFile): Lang => (usesReact(lib) && f.name === "script.js" ? "tsx" : TEXT_LANGS[extOf(f.name)] ?? "text");
  const crumbParent = (f: PFile) => {
    const p = parentRel(f.rel);
    return p ? lastSeg(p) : folderName;
  };

  const rows = (parent: string, depth: number): ReactNode[] =>
    files
      .filter((f) => parentRel(f.rel) === parent)
      .sort((a, b) => Number(b.dir) - Number(a.dir) || a.name.localeCompare(b.name))
      .flatMap((f) => {
        const selected = f.dir && selectedDir === f.rel;
        const row = (
          <button key={f.path} onClick={() => { playSfx("click"); if (f.dir) setSelectedDir(f.rel); else { void openFile(f); setSidebar(false); } }}
            style={{ paddingLeft: 8 + depth * 18 }}
            className={`flex min-h-10 w-full items-center gap-2 rounded-lg px-2 text-left text-[14px] ${f.dir ? `font-semibold ${selected ? "bg-raised text-ink" : "text-soft"}` : active === f.path ? "bg-raised font-semibold text-ink" : "text-muted"}`}>
            {fileIcon(f.name, f.dir)}
            <span className="min-w-0 flex-1 truncate">{f.name}</span>
            {f.dirty && <span className="size-1.5 flex-none rounded-full bg-warn" />}
          </button>
        );
        return f.dir ? [row, ...rows(f.rel, depth + 1)] : [row];
      });

  return (
    <div className="relative flex h-full min-w-0 flex-col">
      <h1 className="sr-only">{t("sandbox.title")}</h1>
      <header className="flex flex-none items-center gap-1 border-b border-raised bg-surface px-2 py-1.5">
        <button className="icon-btn" aria-label={t("sandbox.project")} onClick={() => { playSfx("click"); setSidebar(true); }}><PanelLeft size={19} /></button>
        <p className="min-w-0 flex-1 truncate px-1 font-mono text-[13px] text-soft" title={current ? `${folderName}/${current.rel}` : folderName}>
          {current ? `.../${crumbParent(current)}/${current.name}` : `.../${folderName}`}
        </p>
        <button className="icon-btn disabled:opacity-40" aria-label={t("sandbox.play")} disabled={!canPlay} onClick={() => void play()}><Play size={19} /></button>
        <button className="icon-btn disabled:opacity-40" aria-label={t("sandbox.save")} disabled={!current?.text} onClick={() => void save()}>{savedFlash ? <Check size={18} className="text-ok" /> : <Save size={18} />}</button>
      </header>

      <div role="tablist" aria-label={t("sandbox.files")} className="scroll-x flex-none items-center gap-1 border-b border-raised bg-canvas px-2 py-1.5">
        {tabs.map((p) => {
          const f = files.find((x) => x.path === p);
          if (!f) return null;
          const on = p === active;
          return (
            <span key={p} className={`inline-flex flex-none items-center gap-1 rounded-lg py-1 pl-2.5 pr-1 text-[13px] ${on ? "bg-raised font-semibold text-ink" : "text-muted"}`}>
              <button role="tab" aria-selected={on} className="inline-flex max-w-36 items-center gap-1.5" onClick={() => { playSfx("click"); setActive(p); }}>
                {fileIcon(f.name)}
                {f.dirty && <span className="size-1.5 flex-none rounded-full bg-warn" />}
                <span className="truncate">{f.name}</span>
              </button>
              <button className="icon-btn size-6!" aria-label={t("common.close")} onClick={() => closeTab(p)}><X size={13} /></button>
            </span>
          );
        })}
        {tabs.length === 0 && <span className="px-2 text-[13px] text-muted">{t("sandbox.pick_file")}</span>}
      </div>
      {note && <p aria-live="polite" className="anim-pop flex-none border-b border-raised bg-surface px-3 py-1.5 text-[13px] text-soft">{note}</p>}

      {current ? (
        current.text ? (
          current.loaded ? (
            <CodeEditor key={current.path} initial={current.content} lang={langFor(current)} onChange={(v) => patch(current.path, { content: v, dirty: true })} />
          ) : (
            <div className="flex flex-1 items-center justify-center"><Spinner /></div>
          )
        ) : current.url ? (
          <div className="min-h-0 flex-1 overflow-auto p-3"><img src={current.url} alt={current.name} className="mx-auto max-h-full rounded-lg object-contain" /></div>
        ) : (
          <div className="flex flex-1 items-center justify-center"><Spinner /></div>
        )
      ) : (
        <div className="flex flex-1 items-center justify-center p-6 text-center text-muted">{t("sandbox.pick_file")}</div>
      )}

      {sidebar && (
        <>
          <button aria-hidden tabIndex={-1} className="anim-fade-in absolute inset-0 z-10 bg-black/50" onClick={() => setSidebar(false)} />
          <aside className="anim-slide-in absolute inset-y-0 left-0 z-20 flex w-72 max-w-[85%] flex-col border-r border-raised bg-surface shadow-xl">
            <div className="flex flex-none items-center gap-2 border-b border-raised px-3 py-2.5">
              <Folder size={17} className="flex-none text-warn" />
              <p className="min-w-0 flex-1 truncate font-semibold">{folderName}</p>
              <button className="icon-btn" aria-label={t("sandbox.new_file")} onClick={() => { playSfx("click"); setCreateKind("file"); }}><FilePlus2 size={17} /></button>
              <button className="icon-btn" aria-label={t("sandbox.new_folder")} onClick={() => { playSfx("click"); setCreateKind("folder"); }}><FolderPlus size={17} /></button>
              <button className="icon-btn" aria-label={t("common.close")} onClick={() => { playSfx("click"); setSidebar(false); }}><X size={17} /></button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-2">{rows("", 0)}</div>
            <p className="flex-none truncate border-t border-raised px-3 py-2 font-mono text-[11px] text-muted" title={folderRoot ?? ""}>
              {folderRoot ? `WithCodingPro/sandbox${selectedDir ? `/${selectedDir}` : ""}` : "sandbox"}
            </p>
          </aside>
        </>
      )}

      {createKind && (
        <div className="anim-fade-in absolute inset-0 z-30 flex items-center justify-center bg-black/50 p-4" onClick={() => setCreateKind(null)}>
          <div className="anim-pop w-full max-w-sm space-y-3 rounded-2xl bg-surface p-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-[17px] font-semibold">{createKind === "file" ? t("sandbox.new_file") : t("sandbox.new_folder")}</h2>
            <p className="truncate font-mono text-[12px] text-muted">sandbox/{selectedDir}</p>
            <input autoFocus value={draftName} onChange={(e) => setDraftName(e.target.value)} placeholder={createKind === "file" ? "index" : t("sandbox.new_folder")}
              onKeyDown={(e) => { if (e.key === "Enter") void createItem(); }}
              className="field" aria-label={t("sandbox.new_file")} />
            {createKind === "file" && (
              <div className="flex flex-wrap gap-2">
                {["html", "css", "js", "md"].map((ext) => (
                  <button key={ext} className="chip" aria-pressed={draftExt === ext} onClick={() => { playSfx("toggle"); setDraftExt(ext); }}>{ext}</button>
                ))}
              </div>
            )}
            <div className="flex gap-2">
              <button className="btn btn-side flex-1" onClick={() => setCreateKind(null)}>{t("common.cancel")}</button>
              <button className="btn btn-main flex-1" disabled={!draftName.trim()} onClick={() => void createItem()}>{t("sandbox.create")}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
