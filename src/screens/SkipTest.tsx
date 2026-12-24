import { ArrowRight, Check, X } from "lucide-react";
import { useState } from "react";
import { categories } from "../../content";
import { NotFound } from "../App";
import { CodeEditor } from "../components/CodeEditor";
import { ModeTag, Rich, Spinner, TopBar } from "../components/ui";
import { buildTest, categoryOpen, chaptersOf, gradeTest, hasChapterTest, hasTest, introDone, needRight, needsOf, nextIn, testUnits, type Grade, type Question, type SkipTest } from "../lib/access";
import { categoryOf } from "../lib/filters";
import { t } from "../lib/i18n";
import { SKIP_XP } from "../lib/progress";
import type { Evaluation } from "../lib/runner";
import { playSfx } from "../lib/sfx";
import { useStore } from "../lib/store";
import { checkExercise, Checks, ErrorText, Given, Workspace, type Tab } from "./Practice";

/** Kesempatan memeriksa setiap soal, supaya salah ketik tidak langsung menggugurkan. */
const TRIES = 2;

function QuestionView({ question: { exercise: x }, n, total, onDone }: { question: Question; n: number; total: number; onDone: (ok: boolean) => void }) {
  const [tab, setTab] = useState<Tab>("brief");
  const [code, setCode] = useState(x.starter);
  const [busy, setBusy] = useState(false);
  const [tries, setTries] = useState(0);
  const [result, setResult] = useState<Evaluation | null>(null);
  const ended = result?.passed || tries >= TRIES;
  const check = async () => {
    setBusy(true);
    const value = await checkExercise(x, code);
    playSfx(value.passed ? "success" : "error");
    setResult(value);
    setTries(tries + 1);
    setBusy(false);
    setTab("result");
    (document.activeElement as HTMLElement | null)?.blur();
  };
  const next = (ok: boolean) => { playSfx("click"); onDone(ok); };
  return (
    <Workspace tab={tab} setTab={setTab}
      brief={<div className="min-w-0 space-y-5">
        <div className="flex items-center gap-3"><ModeTag mode={x.mode} /><span className="tabular text-[13px] text-muted">{t("test.number", { n, total })}</span></div>
        <p className="text-[17px] break-words"><Rich text={x.brief} /></p>
        <Given x={x} />
      </div>}
      editor={<CodeEditor initial={x.starter} lang={x.lang} onChange={setCode} mark={{ lines: x.mark, mode: x.mode }} />}
      result={!result ? <p className="text-soft">{t("practice.none")}</p> : (
        <div key={tries} className="min-w-0 space-y-5">
          <div className={`rounded-xl border p-4 ${result.passed ? "border-ok/40 bg-ok/8" : "border-danger/40 bg-danger/8"}`}>
            <h2 className={`text-[21px] font-semibold ${result.passed ? "text-ok" : "text-danger"}`}>{t(result.passed ? "practice.pass" : "practice.fail")}</h2>
            {!result.passed && <p className="text-soft">{t(ended ? "test.no_tries" : "test.one_more")}</p>}
          </div>
          {result.error && <ErrorText error={result.error} />}
          <Checks result={result} />
        </div>
      )}
      action={ended ? (
        <button className="btn btn-main flex-1" onClick={() => next(result?.passed === true)}>{t(n === total ? "test.see_result" : "test.next")}<ArrowRight size={17} className="flex-none" /></button>
      ) : (
        <>
          <button className="btn btn-side flex-none" disabled={busy} onClick={() => next(false)}>{t("test.unknown")}</button>
          {tab === "brief" && <button className="btn btn-main flex-1 lg:hidden" onClick={() => { playSfx("click"); setTab("editor"); }}>{t("practice.editor")}</button>}
          <button className={`btn btn-main flex-1 ${tab === "brief" ? "hidden! lg:inline-flex!" : ""}`} disabled={busy} onClick={() => void check()}>{busy && <Spinner />}{t(busy ? "practice.checking" : "practice.check")}</button>
        </>
      )} />
  );
}

export function SkipTestScreen({ id, chapter }: { id: string; chapter?: string }) {
  const s = useStore();
  const [test, setTest] = useState<SkipTest | null>(null);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [outcome, setOutcome] = useState<{ grade: Grade; xp: number } | null>(null);
  const category = categories.find((c) => c.id === id);
  const part = chapter === undefined ? undefined : category && chaptersOf(category)[Number(chapter) - 1];
  if (!category || (chapter !== undefined && !part)) return <NotFound />;
  const name = part ? part[0] : category.name;
  const units = testUnits(s, category, part?.[0]);
  const allowed = introDone(s) && (part ? hasChapterTest(s, category, part[1]) : hasTest(category));

  const start = () => { playSfx("click"); setAnswers([]); setOutcome(null); setTest(buildTest(units, s.asked)); };
  const answer = (ok: boolean) => {
    if (!test) return;
    const all = [...answers, ok];
    setAnswers(all);
    if (all.length < test.questions.length) return;
    const grade = gradeTest(test, all);
    const xp = s.finishTest(grade.skip, test.questions.map((q) => q.exercise.id));
    playSfx(grade.passed ? "complete" : "error");
    setOutcome({ grade, xp });
  };

  const next = nextIn(s, category);
  const body = () => {
    if (outcome && test) {
      const { grade, xp } = outcome;
      const unlocked = part ? [] : categories.filter((c) => needsOf(c).includes(category) && categoryOpen(s, c));
      return (
        <div className="space-y-6">
          <div className={`rounded-xl border p-4 ${grade.passed ? "anim-celebrate border-ok/40 bg-ok/8" : "border-warn/40 bg-warn/8"}`}>
            <h2 className={`text-[22px] font-semibold ${grade.passed ? "text-ok" : "text-warn"}`}>{t(grade.passed ? "test.passed" : "test.failed", { name })}</h2>
            <p className="tabular mt-1 text-soft">{t("test.score", { right: grade.right, total: test.questions.length })}{xp > 0 && ` ${t("practice.xp", { xp })}`}</p>
          </div>
          {grade.weak.length > 0 && (
            <section>
              <h2 className="text-[18px] font-semibold">{t(grade.passed ? "test.weak_passed" : "test.weak")}</h2>
              <ul className="mt-2 divide-y divide-raised">{grade.weak.map((u) => <li key={u.name} className="flex gap-3 py-2.5"><X size={19} className="mt-0.5 flex-none text-warn" /><span className="min-w-0">{u.name}</span></li>)}</ul>
              {!grade.passed && grade.skip.length > 0 && <p className="mt-2 flex gap-3 text-soft"><Check size={19} className="mt-0.5 flex-none text-ok" /><span>{t("test.kept")}</span></p>}
            </section>
          )}
          {grade.passed ? (
            <div className="grid gap-2 sm:grid-cols-2">
              {unlocked.map((c, i) => <a key={c.id} href={`#/category/${c.id}`} onClick={() => playSfx("nav")} className={`btn ${i === 0 ? "btn-main" : "btn-side"}`}>{t("test.open", { name: c.name })}</a>)}
              {part && next && <a href={`#/lesson/${next.id}`} onClick={() => playSfx("nav")} className="btn btn-main min-w-0"><span className="truncate">{t("test.go_on", { title: next.title })}</span></a>}
              <a href={`#/category/${category.id}`} onClick={() => playSfx("nav")} className="btn btn-side">{t("test.back", { name: category.name })}</a>
            </div>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {next && <a href={`#/lesson/${next.id}`} onClick={() => playSfx("nav")} className="btn btn-main min-w-0"><span className="truncate">{t("test.learn", { title: next.title })}</span></a>}
              {allowed && units.length > 0 && <button className="btn btn-side" onClick={start}>{t("test.retry")}</button>}
              <a href={`#/category/${(next && categoryOf(next) || category).id}`} onClick={() => playSfx("nav")} className="btn btn-ghost">{t("test.see_list")}</a>
            </div>
          )}
        </div>
      );
    }
    if (units.length === 0 || !allowed) return (
      <div className="space-y-4">
        <p className="text-soft">{t(units.length === 0 ? "test.nothing" : "test.not_yet", { name })}</p>
        <a href={`#/category/${category.id}`} onClick={() => playSfx("nav")} className="btn btn-main">{t("test.back", { name: category.name })}</a>
      </div>
    );
    const total = buildTest(units, []).questions.length;
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-[22px] leading-snug font-semibold">{t(part ? "test.intro_part" : "test.intro", { name })}</h2>
          <p className="mt-2 text-soft">{t(part ? "test.intro_chapter" : "test.intro_category")}</p>
        </div>
        <ul className="list-disc space-y-2 pl-5 marker:text-muted">
          <li>{t("test.rule_pass", { total, right: needRight(total) })}</li>
          <li>{t("test.rule_tries", { n: TRIES })}</li>
          <li>{t("test.rule_fail")}</li>
          <li>{t("test.rule_xp", { n: SKIP_XP })}</li>
          <li>{t("test.rule_leave")}</li>
        </ul>
        <button className="btn btn-main w-full sm:w-auto" onClick={start}>{t("test.start")}</button>
      </div>
    );
  };

  const running = test && !outcome;
  return (
    <div className="flex h-full min-w-0 flex-col">
      <TopBar title={t("test.title", { name })} back={`category/${category.id}`} replace />
      {running ? <QuestionView key={`${test.questions[0].exercise.id}/${answers.length}`} question={test.questions[answers.length]} n={answers.length + 1} total={test.questions.length} onDone={answer} /> : (
        <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto"><div className="anim-page mx-auto w-full max-w-3xl px-5 pt-6 pb-12 md:px-8">{body()}</div></div>
      )}
    </div>
  );
}
