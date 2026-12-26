import { ArrowRight, Check, Home, Lightbulb, RotateCcw, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { NotFound } from "../App";
import { exerciseById, lessons, projects } from "../../content";
import { CodeEditor } from "../components/CodeEditor";
import { Broken, LiveFrame, Preview, UnknownClasses } from "../components/Preview";
import { CodeBlock, ModeTag, Rich, Spinner, TopBar } from "../components/ui";
import { t } from "../lib/i18n";
import { takeDraft, usesPage } from "../lib/draft";
import { usePage, usesReact } from "../lib/libs";
import { usesNode } from "../lib/node-code";
import { saveText } from "../lib/native";
import { go } from "../lib/router";
import { evaluate, isReact, runJs, runNode, type Evaluation, type RunResult } from "../lib/runner";
import { previewDoc } from "../lib/preview";
import { playSfx } from "../lib/sfx";
import { useStore } from "../lib/store";
import type { Exercise, Lib } from "../lib/types";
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
export function Workspace({ tab, setTab, brief, editor, result, action }: { tab: Tab; setTab: (t: Tab) => void; brief: ReactNode; editor: ReactNode; result: ReactNode; action: ReactNode }) {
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
      <footer className="flex flex-none gap-2 border-t border-raised bg-canvas p-3">{action}</footer>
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
    </div>
  );

  return (
    <div className="flex h-full min-w-0 flex-col">
      <TopBar title={x.title} back={`lesson/${lesson.id}`} replace>
        <button className="icon-btn" aria-label={t("practice.reset")} onClick={reset}><RotateCcw size={19} /></button>
      </TopBar>
      <Workspace tab={tab} setTab={setTab} brief={brief} result={output}
        editor={<CodeEditor key={round} initial={x.starter} lang={x.lang} onChange={setCode} mark={{ lines: x.mark, mode: x.mode }} />}
        action={passed ? (
          next ? (
            <>
              <button className="btn btn-side flex-none px-3!" aria-label={t("practice.to_lesson")} onClick={() => goAfterPass(`lesson/${lesson.id}`)}>{t("lesson.practice_back")}</button>
              <button className="btn btn-main flex-1" onClick={() => goAfterPass(`practice/${next.id}`)}>
                <span className="truncate">{t("practice.next")}</span>
                <ArrowRight size={17} className="flex-none" />
              </button>
            </>
          ) : (
            <div className="grid w-full grid-cols-3 gap-2">
              <button className="btn btn-side min-w-0 px-2! text-[13px]" onClick={() => goAfterPass(`lesson/${lesson.id}`)}>
                <span className="truncate">{t("practice.to_lesson_short")}</span>
              </button>
              <button className="btn btn-side min-w-0 px-2! text-[13px]" onClick={() => goAfterPass("home")}>
                <Home size={16} className="flex-none" />
                <span className="truncate">{t("nav.home")}</span>
              </button>
              <button className="btn btn-main min-w-0 px-2! text-[13px]" onClick={() => goAfterPass(nextLesson ? `lesson/${nextLesson.id}` : "tracks")}>
                <span className="truncate">{nextLesson ? t("practice.next_lesson") : t("nav.tracks")}</span>
                <ArrowRight size={16} className="flex-none" />
              </button>
            </div>
          )
        ) : tab === "brief" ? (
          <>
            <button className="btn btn-main flex-1 lg:hidden" onClick={() => { playSfx("click"); setTab("editor"); }}>{t("practice.editor")}</button>
            <button className="btn btn-main hidden! flex-1 lg:inline-flex!" disabled={busy} onClick={() => void check()}>{t("practice.check")}</button>
          </>
        ) : (
          <button className="btn btn-main flex-1" disabled={busy} onClick={() => void check()}>{busy && <Spinner />}{t(busy ? "practice.checking" : "practice.check")}</button>
        )} />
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

const START = { javascript: t("sandbox.sample_js"), html: t("sandbox.sample_html"), css: t("sandbox.sample_css") };
export function SandboxScreen() {
  const [draft] = useState(takeDraft);
  const lib = draft?.lib;
  const [lang, setLang] = useState<keyof typeof START>(lib && !draft?.javascript ? "html" : "javascript");
  const [codes, setCodes] = useState(draft ? { javascript: draft.javascript, html: draft.html ?? START.html, css: draft.css ?? START.css } : START);
  /** Kode yang menyentuh halaman dijalankan bersama HTML dan CSS di tab sebelahnya. */
  const [page, setPage] = useState<{ n: number; js: string; html: string; css: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [run, setRun] = useState<RunResult | null>(null);
  const execute = async () => {
    playSfx("click");
    const node = lib === "node" || (!lib && usesNode(codes.javascript));
    if (!node && (lib || usesPage(codes.javascript))) {
      setRun(null);
      setPage((old) => ({ n: (old?.n ?? 0) + 1, js: codes.javascript, html: codes.html, css: codes.css }));
      return;
    }
    setPage(null);
    setBusy(true);
    const out = await (node ? runNode(codes.javascript, [], 1000) : runJs(codes.javascript, [], 1000));
    setRun(out);
    setBusy(false);
    playSfx(out.error || out.timedOut ? "error" : "success");
  };
  return (
    <div className="flex h-full min-w-0 flex-col">
      <h1 className="sr-only">{t("sandbox.title")}</h1>
      <Tabs value={lang} onPick={setLang} items={lib === "node" ? [["javascript", "Node.js"]] : usesReact(lib) ? [["javascript", "JSX"], ["css", "CSS"]] : [["javascript", "JS"], ["html", "HTML"], ["css", "CSS"]]} />
      <CodeEditor key={lang} initial={codes[lang]} lang={usesReact(lib) && lang === "javascript" ? "tsx" : lang} onChange={(value) => setCodes((c) => ({ ...c, [lang]: value }))} />
      <div className="max-h-[42%] flex-none overflow-x-hidden overflow-y-auto border-t border-raised p-3" aria-live="polite">
        {lang === "javascript" ? (
          <div className="space-y-3">
            <button className="btn btn-main w-full" disabled={busy} onClick={() => void execute()}>{busy && <Spinner />}{t(busy ? "sandbox.running" : "sandbox.run")}</button>
            {page && <LiveFrame key={page.n} js={page.js} html={page.html} css={page.css} lib={lib} guard />}
            {run && (run.logs.length ? <div className="anim-rise"><Output lines={run.logs} /></div> : !run.error && !run.timedOut && <p className="text-muted">{t("sandbox.empty")}</p>)}
            {run?.error && <ErrorText error={run.error} />}
            {run?.timedOut && <ErrorText error="timeout" />}
          </div>
        ) : lib && lib !== "node" ? <LiveFrame js={codes.javascript} html={codes.html} css={codes.css} lib={lib} guard /> : <div className="space-y-2"><Preview doc={previewDoc(codes.html, codes.css)} /><p className="text-[13px] text-muted">{t("sandbox.web_note")}</p></div>}
      </div>
    </div>
  );
}
