import { Check, Lightbulb, RotateCcw, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { NotFound } from "../App";
import { exerciseById, projects } from "../../content";
import { CodeEditor } from "../components/CodeEditor";
import { CodeBlock, ModeTag, Rich, TopBar } from "../components/ui";
import { t } from "../lib/i18n";
import { saveText } from "../lib/native";
import { go } from "../lib/router";
import { evaluate, previewDoc, runJs, type Evaluation, type RunResult } from "../lib/runner";
import { useStore } from "../lib/store";

type Tab = "brief" | "editor" | "result";

function Tabs<T extends string>({ value, items, onPick, className = "" }: { value: T; items: [T, string][]; onPick: (v: T) => void; className?: string }) {
  return (
    <div role="tablist" className={`flex flex-none border-b border-raised ${className}`}>
      {items.map(([id, label]) => (
        <button key={id} role="tab" aria-selected={value === id} onClick={() => onPick(id)}
          className={`min-h-11 flex-1 border-b-2 text-[14px] font-semibold ${value === id ? "border-ink text-ink" : "border-transparent text-muted"}`}>{label}</button>
      ))}
    </div>
  );
}

const Output = ({ lines }: { lines: string[] }) => <pre className="overflow-x-auto rounded-lg border border-raised bg-editor p-3 font-mono text-[13.5px] whitespace-pre-wrap">{lines.join("\n")}</pre>;
const Preview = ({ doc }: { doc: string }) => <iframe sandbox="" title={t("practice.preview")} srcDoc={doc} className="h-64 w-full rounded-lg border border-raised bg-ink" />;
const ErrorText = ({ error }: { error: string }) => <p className="rounded-lg bg-danger/14 p-3 font-mono text-[13.5px] break-words text-danger">{error === "timeout" ? t("practice.timeout") : error}</p>;

function Checks({ result }: { result: Evaluation }) {
  return (
    <ul className="space-y-3">
      {result.checks.map((c, i) => (
        <li key={i} className="flex gap-3">
          {c.ok ? <Check size={19} className="mt-0.5 flex-none text-ok" /> : <X size={19} className="mt-0.5 flex-none text-danger" />}
          <span className="min-w-0"><span className="block">{c.label}</span>{!c.ok && c.detail && !result.error && <span className="block font-mono text-[13px] break-words text-muted">{t("practice.got", { value: c.detail })}</span>}</span>
        </li>
      ))}
    </ul>
  );
}

/** HP: satu panel per tab. Desktop: petunjuk dan hasil di kiri, editor di kanan. */
function Workspace({ tab, setTab, brief, editor, result, action }: { tab: Tab; setTab: (t: Tab) => void; brief: ReactNode; editor: ReactNode; result: ReactNode; action: ReactNode }) {
  const hide = (name: Tab) => (tab === name ? "" : "hidden lg:block");
  return (
    <>
      <Tabs className="lg:hidden" value={tab} onPick={setTab} items={[["brief", t("practice.brief")], ["editor", t("practice.editor")], ["result", t("practice.result")]]} />
      <div className="flex min-h-0 flex-1 lg:grid lg:grid-cols-[minmax(320px,2fr)_3fr]">
        <div className={`min-h-0 min-w-0 flex-1 overflow-y-auto lg:border-r lg:border-raised ${tab === "editor" ? "hidden lg:block" : ""}`}>
          <div className={`p-5 ${hide("brief")}`}>{brief}</div>
          <div className={`p-5 lg:border-t lg:border-raised ${hide("result")}`} aria-live="polite">{result}</div>
        </div>
        <div className={`min-h-0 min-w-0 flex-1 flex-col ${tab === "editor" ? "flex" : "hidden lg:flex"}`}>{editor}</div>
      </div>
      <footer className="flex flex-none gap-2 border-t border-raised p-3">{action}</footer>
    </>
  );
}

export function PracticeScreen({ id }: { id: string }) {
  const entry = exerciseById.get(id);
  const finishExercise = useStore((s) => s.finishExercise);
  const [tab, setTab] = useState<Tab>("brief");
  const [code, setCode] = useState(entry?.exercise.starter ?? "");
  const [round, setRound] = useState(0);
  const [hints, setHints] = useState(0);
  const [solution, setSolution] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ value: Evaluation; code: string; xp: number } | null>(null);
  if (!entry) return <NotFound />;
  const { exercise: x, lesson } = entry;
  const next = lesson.exercises[lesson.exercises.indexOf(x) + 1];

  const check = async () => {
    setBusy(true);
    const value = await evaluate(x.checks, x.lang, code);
    setResult({ value, code, xp: value.passed ? finishExercise(id, hints, solution) : 0 });
    setBusy(false);
    setTab("result");
    (document.activeElement as HTMLElement | null)?.blur();
  };
  const reset = () => { setCode(x.starter); setRound(round + 1); setResult(null); setTab("editor"); };
  const passed = result?.value.passed === true && result.code === code;

  const brief = (
    <div className="space-y-5">
      <div className="flex items-center gap-3"><ModeTag mode={x.mode} /><span className="tabular text-[13px] text-muted">{t("common.xp", { n: x.xp })}</span></div>
      <p className="text-[17px]"><Rich text={x.brief} /></p>
      <div className="lg:hidden"><CodeBlock code={x.starter} lang={x.lang} /></div>
      {hints > 0 && <ol className="space-y-2">{x.hints.slice(0, hints).map((h) => <li key={h} className="flex gap-3 rounded-lg bg-warn/8 p-3"><Lightbulb size={18} className="mt-1 flex-none text-warn" /><span><Rich text={h} /></span></li>)}</ol>}
      {solution ? <div><p className="mb-2 font-semibold">{t("practice.solution_title")}</p><CodeBlock code={x.solution} lang={x.lang} /></div> : (
        <div>
          <button className="btn btn-side w-full" onClick={() => (hints < x.hints.length ? setHints(hints + 1) : setSolution(true))}>
            {hints < x.hints.length ? t("practice.hint", { n: hints + 1, total: x.hints.length }) : t("practice.solution")}
          </button>
          <p className="mt-2 text-[13px] text-muted">{t(hints < x.hints.length ? "practice.hint_cost" : "practice.solution_cost")}</p>
        </div>
      )}
    </div>
  );
  const output = !result ? <p className="text-soft">{t("practice.none")}</p> : (
    <div className="space-y-5">
      <div>
        <h2 className={`text-[21px] font-semibold ${result.value.passed ? "text-ok" : "text-danger"}`}>{t(result.value.passed ? "practice.pass" : "practice.fail")}</h2>
        {result.value.passed && <p className="tabular text-soft">{result.xp ? t("practice.xp", { xp: result.xp }) : t("practice.again")}</p>}
      </div>
      {result.value.error && <ErrorText error={result.value.error} />}
      <Checks result={result.value} />
      {result.value.logs.length > 0 && <div><p className="mb-2 text-[13px] text-muted">{t("practice.output")}</p><Output lines={result.value.logs} /></div>}
      {x.lang === "html" && <Preview doc={previewDoc(result.code)} />}
      {x.lang === "css" && <Preview doc={previewDoc(x.html ?? "", result.code)} />}
    </div>
  );
  return (
    <div className="flex h-full flex-col">
      <TopBar title={x.title} back={`lesson/${lesson.id}`}><button className="icon-btn" aria-label={t("practice.reset")} onClick={reset}><RotateCcw size={19} /></button></TopBar>
      <Workspace tab={tab} setTab={setTab} brief={brief} result={output}
        editor={<CodeEditor key={round} initial={x.starter} lang={x.lang} onChange={setCode} mark={{ lines: x.mark, mode: x.mode }} />}
        action={passed
          ? <button className="btn btn-main flex-1" onClick={() => go(next ? `practice/${next.id}` : `lesson/${lesson.id}`)}>{t(next ? "practice.next" : "practice.to_lesson")}</button>
          : tab === "brief"
            ? <><button className="btn btn-main flex-1 lg:hidden" onClick={() => setTab("editor")}>{t("practice.editor")}</button><button className="btn btn-main hidden! flex-1 lg:inline-flex!" disabled={busy} onClick={() => void check()}>{t("practice.check")}</button></>
            : <button className="btn btn-main flex-1" disabled={busy} onClick={() => void check()}>{t(busy ? "practice.checking" : "practice.check")}</button>} />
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
  const move = (n: number) => { saveProject(id, { step: n, code }); setResult(null); setTab("brief"); };
  const check = async () => { setResult(await evaluate(step.checks, "html", code)); setTab("result"); };
  const save = () => saveText(project.fileName, `<!doctype html>\n<html lang="id">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${project.title}</title>\n${code}\n</html>\n`)
    .then((ok) => setNote(ok ? t("project.saved") : null), () => setNote(t("project.save_failed")));
  return (
    <div className="flex h-full flex-col">
      <TopBar title={project.title} back="home" />
      <Workspace tab={tab} setTab={setTab}
        brief={<div className="space-y-5">
          <p className="tabular text-[13px] text-muted">{t("project.step", { n: index + 1, total: project.steps.length })}</p>
          <h2 className="text-[21px] font-semibold">{step.title}</h2>
          <p className="text-[16px]"><Rich text={step.body} /></p>
          <div><p className="mb-2 text-[13px] text-muted">{t("project.sample")}</p><CodeBlock code={step.sample} lang="html" /></div>
          {index > 0 && <button className="btn btn-ghost px-0!" onClick={() => move(index - 1)}>{t("project.prev")}</button>}
        </div>}
        result={<div className="space-y-5">
          {result ? <Checks result={result} /> : <p className="text-soft">{t("practice.none")}</p>}
          <Preview doc={previewDoc(code)} />
          {saved?.done && <div className="space-y-3"><h2 className="text-[19px] font-semibold text-ok">{t("project.done")}</h2><p className="text-soft">{t("project.done_body")}</p><button className="btn btn-side w-full" onClick={() => void save()}>{t("project.export")}</button>{note && <p className="text-soft">{note}</p>}</div>}
        </div>}
        editor={<CodeEditor initial={first} lang="html" onChange={(value) => { saveProject(id, { code: value }); setResult(null); }} />}
        action={result?.passed && !(last && saved?.done)
          ? <button className="btn btn-main flex-1" onClick={() => (last ? finishProject(id) : move(index + 1))}>{t(last ? "project.finish" : "common.next")}</button>
          : tab === "brief"
            ? <button className="btn btn-main flex-1" onClick={() => setTab("editor")}>{t("practice.editor")}</button>
            : <button className="btn btn-main flex-1" onClick={() => void check()}>{t("project.check")}</button>} />
    </div>
  );
}

const START = {
  javascript: 'const nama = "Rani";\nconsole.log("Halo, " + nama);\n',
  html: "<h1>Halo</h1>\n<p>Ini halaman pertamaku.</p>\n",
  css: "h1 {\n  color: rebeccapurple;\n}\n",
};
export function SandboxScreen() {
  const [lang, setLang] = useState<keyof typeof START>("javascript");
  const [codes, setCodes] = useState(START);
  const [busy, setBusy] = useState(false);
  const [run, setRun] = useState<RunResult | null>(null);
  const execute = async () => { setBusy(true); setRun(await runJs(codes.javascript, [], 1000)); setBusy(false); };
  return (
    <div className="flex h-full flex-col">
      <h1 className="sr-only">{t("sandbox.title")}</h1>
      <Tabs value={lang} onPick={setLang} items={[["javascript", "JS"], ["html", "HTML"], ["css", "CSS"]]} />
      <CodeEditor key={lang} initial={codes[lang]} lang={lang} onChange={(value) => setCodes((c) => ({ ...c, [lang]: value }))} />
      <div className="max-h-[42%] flex-none overflow-y-auto border-t border-raised p-3" aria-live="polite">
        {lang === "javascript" ? (
          <div className="space-y-3">
            <button className="btn btn-main w-full" disabled={busy} onClick={() => void execute()}>{t(busy ? "sandbox.running" : "sandbox.run")}</button>
            {run && (run.logs.length ? <Output lines={run.logs} /> : !run.error && !run.timedOut && <p className="text-muted">{t("sandbox.empty")}</p>)}
            {run?.error && <ErrorText error={run.error} />}
            {run?.timedOut && <ErrorText error="timeout" />}
          </div>
        ) : <div className="space-y-2"><Preview doc={previewDoc(codes.html, codes.css)} /><p className="text-[13px] text-muted">{t("sandbox.web_note")}</p></div>}
      </div>
    </div>
  );
}
