import { ArrowRight, Bookmark, Check, ChevronRight, ExternalLink, Home, Lightbulb, Lock, Pencil, RotateCcw, SlidersHorizontal } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { NotFound } from "../App";
import { lessonById, lessons, tracks } from "../../content";
import { CollapsingSearch } from "../components/CollapsingSearch";
import { PinButton, Pinned } from "../components/Pinned";
import { Console, Demo, LiveFrame, Near } from "../components/Preview";
import { CodeBlock, ModeTag, Page, Rich, TopBar } from "../components/ui";
import { categoryOf, countActiveFilters, findLessons, useFilterStore } from "../lib/filters";
import { setDraft, type Draft } from "../lib/draft";
import { t } from "../lib/i18n";
import { openLink } from "../lib/native";
import { go } from "../lib/router";
import { usesReact } from "../lib/libs";
import { playSfx } from "../lib/sfx";
import { useStore } from "../lib/store";
import type { Block, Lib } from "../lib/types";
import { cleared, introDone, isIntro, lessonOpen, nextAfter, nextFor, orderedCategories, passed } from "../lib/access";
import { Celebration, nextUpLesson } from "../components/Mascot";
import { markCelebrated } from "../lib/mascot";
import { CategoryCard } from "./Category";
import { LockedLesson } from "./Gate";

export function TracksScreen() {
  const store = useStore();
  const { lessons: done, bookmarks } = store;
  const filters = useFilterStore();
  const { query, status, level, duration, sort, group, setFilter, resetFilters } = filters;
  const activeCount = countActiveFilters(filters);
  const filtered = activeCount > 0 || query.trim() !== "";
  const matches = useMemo(() => (filtered ? findLessons(filters, done, bookmarks) : []), [filtered, filters, done, bookmarks]);
  const found = filters.sort === "default" && introDone(store) ? [...matches.filter((l) => !isIntro(categoryOf(l))), ...matches.filter((l) => isIntro(categoryOf(l)))] : matches;
  /** Hasil dirender bertahap: menggambar ratusan baris sekaligus membuat pencarian terasa lambat. */
  const PAGE = 60;
  const [visible, setVisible] = useState(PAGE);
  useEffect(() => setVisible(PAGE), [query, status, level, duration, sort, group]);
  const sections: { category?: ReturnType<typeof categoryOf>; items: typeof shown }[] = [];
  const shown = found.slice(0, visible);
  const byCategory = new Map<string, (typeof sections)[number]>();
  for (const l of shown) {
    const category = categoryOf(l);
    const key = category?.id ?? "lainnya";
    let section = byCategory.get(key);
    if (!section) { section = { category, items: [] }; byCategory.set(key, section); sections.push(section); }
    section.items.push(l);
  }

  return (
    <Page title={t("tracks.title")}>
      <CollapsingSearch value={query} onChange={(text) => setFilter({ query: text })} />

      <div className="scroll-x -mx-5 mt-4 px-5 md:mx-0 md:px-0">
        <button
          className={`chip inline-flex items-center gap-2 ${activeCount > 0 ? "border-info! text-info" : ""}`}
          onClick={() => { playSfx("nav"); go("filter"); }}
        >
          <SlidersHorizontal size={15} />
          {activeCount > 0 ? t("tracks.filter_count", { n: activeCount }) : t("tracks.filter_btn")}
        </button>
        <button className="chip" aria-pressed={status === "todo"} onClick={() => { playSfx("toggle"); setFilter({ status: status === "todo" ? "all" : "todo" }); }}>{t("tracks.todo")}</button>
        <button className="chip inline-flex items-center gap-2" onClick={() => { playSfx("nav"); go("saved"); }}><Bookmark size={15} />{t("saved.title")}{bookmarks.length > 0 && <span className="tabular text-muted">{bookmarks.length}</span>}</button>
      </div>

      {!filtered ? (
        <>
          <Pinned />
          <h2 className="mt-7 mb-3 text-[18px] font-semibold">{t("category.title")}</h2>
          <div className="anim-stagger grid gap-4 sm:grid-cols-2">
            {orderedCategories(store).map((x) => <CategoryCard key={x.id} category={x} />)}
          </div>
          <section className="mt-8">
            <h2 className="text-[18px] font-semibold">{t("tracks.upcoming")}</h2>
            <p className="mt-1 text-[14px] text-muted">{tracks.filter((x) => !x.ready).map((x) => x.name).join(", ")}</p>
          </section>
        </>
      ) : (
        <>
          {sections.map((section) => (
            <section key={section.category?.id ?? "lainnya"} className="mt-5">
              <h2 className="mb-1 text-[14px] font-semibold text-muted">{section.category?.name}</h2>
              <ul className="anim-stagger">
                {section.items.map((l) => (
                  <li key={l.id} className="border-b border-raised last:border-0">
                    <a href={`#/lesson/${l.id}`} onClick={() => playSfx("nav")} className="flex min-h-18 items-center gap-3 py-3">
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{l.title}</span>
                        <span className="block text-[14px] leading-snug text-soft">{l.summary}</span>
                        <span className="text-[13px] text-muted">{t("common.minutes", { n: l.minutes })}</span>
                      </span>
                      {done[l.id]
                        ? <Check size={20} className="flex-none text-ok" aria-label={t("common.done")} />
                        : lessonOpen(store, l) ? <ChevronRight size={18} className="flex-none text-muted" /> : <Lock size={17} className="flex-none text-muted" aria-label={t("gate.locked")} />}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {found.length > visible && (
            <button className="btn btn-ghost mt-3 w-full" onClick={() => { playSfx("click"); setVisible((n) => n + PAGE); }}>
              {t("tracks.more_results", { shown: visible, total: found.length })}
            </button>
          )}
          {found.length === 0 && <p className="mt-4 text-soft">{t("tracks.empty")}</p>}
          <button className="btn btn-ghost mt-2 px-0!" onClick={() => { playSfx("click"); resetFilters(); }}>{t("tracks.clear")}</button>
        </>
      )}
    </Page>
  );
}

function TryButton({ draft }: { draft: Draft }) {
  return (
    <button onClick={() => { playSfx("nav"); setDraft(draft); go("sandbox"); }} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-line px-3 text-[13px] text-soft">
      <Pencil size={14} />{t("lesson.try")}
    </button>
  );
}

function LiveBlock({ js, html, css, lib, react }: { js: string; html: string; css?: string; lib?: Lib; react?: "jsx" | "tsx" }) {
  const [run, setRun] = useState(0);
  return (
    <div className="min-w-0 space-y-2">
      {!react && <CodeBlock code={html} lang="html" />}
      {css && <CodeBlock code={css} lang="css" />}
      {js && <CodeBlock code={js} lang={react ?? "javascript"} />}
      <div className="flex min-h-10 flex-wrap items-center gap-2">
        <p className="mr-auto text-[13px] font-semibold text-muted">{t("lesson.result")}</p>
        <button onClick={() => { playSfx("click"); setRun((n) => n + 1); }} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-line px-3 text-[13px] text-soft"><RotateCcw size={14} />{t("lesson.replay")}</button>
        <TryButton draft={{ javascript: js, html, css: css ?? "", lib }} />
      </div>
      {lib ? <Near><LiveFrame key={run} js={js} html={html} css={css} lib={lib} /></Near> : <LiveFrame key={run} js={js} html={html} css={css} lib={lib} />}
    </div>
  );
}

function BlockView({ block, lib }: { block: Block; lib?: Lib }) {
  switch (block.t) {
    case "p": return <p className="max-w-[68ch] text-[16px] break-words"><Rich text={block.text} /></p>;
    case "h": return <h2 className="pt-3 text-[19px] font-semibold">{block.text}</h2>;
    case "code": return !block.out ? <CodeBlock code={block.code} lang={block.lang} /> : (
      <div className="min-w-0 space-y-2">
        <CodeBlock code={block.code} lang={block.lang} />
        <Console text={block.out} title={t("lesson.output")} />
      </div>
    );
    case "demo": return (
      <div className="min-w-0 space-y-2">
        {block.css && <CodeBlock code={block.css} lang="css" />}
        <CodeBlock code={block.code} lang="html" />
        <Demo code={block.code} css={block.css} widths={block.widths} lib={lib} />
        {lib && !usesReact(lib) && <TryButton draft={{ javascript: "", html: block.code, css: block.css ?? "", lib }} />}
      </div>
    );
    case "run": return (
      <div className="min-w-0 space-y-2">
        <CodeBlock code={block.code} lang="javascript" />
        {block.out && <Console text={block.out} />}
        <TryButton draft={{ javascript: block.code, lib: lib === "node" ? lib : undefined }} />
      </div>
    );
    case "live": return <LiveBlock js={block.js} html={block.html} css={block.css} lib={!block.react ? lib : lib === "tailwind" ? "react-tailwind" : "react"} react={block.react} />;
    case "parts": return (
      <dl className="min-w-0 divide-y divide-raised border-y border-raised">
        {block.items.map(([part, about]) => (
          <div key={part} className="grid min-w-0 gap-1 py-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-5">
            <dt className="min-w-0 font-mono text-[13.5px] leading-relaxed break-words text-info">{part}</dt>
            <dd className="min-w-0 text-[15px] leading-relaxed break-words text-soft"><Rich text={about} /></dd>
          </div>
        ))}
      </dl>
    );
    case "list": {
      const List = block.ordered ? "ol" : "ul";
      return <List className={`max-w-[68ch] space-y-2 pl-6 text-[16px] marker:text-muted ${block.ordered ? "list-decimal" : "list-disc"}`}>{block.items.map((x) => <li key={x} className="pl-1 break-words"><Rich text={x} /></li>)}</List>;
    }
    case "note": return (
      <p className="flex max-w-[68ch] items-start gap-3 rounded-xl border border-raised bg-surface p-3.5 text-[15px]">
        <Lightbulb size={18} className="mt-0.5 flex-none text-warn" /><span className="min-w-0 break-words"><Rich text={block.text} /></span>
      </p>
    );
    case "compare": return (
      <div className="grid min-w-0 grid-cols-1 gap-3 [&>*]:min-w-0">
        <div>
          <p className="mb-1.5 text-[13px] font-semibold text-danger">{t("lesson.wrong")}</p>
          <CodeBlock code={block.bad} lang={block.lang} />
        </div>
        <div>
          <p className="mb-1.5 text-[13px] font-semibold text-ok">{t("lesson.right")}</p>
          <CodeBlock code={block.good} lang={block.lang} />
        </div>
        <p className="max-w-[68ch] text-soft break-words"><Rich text={block.why} /></p>
      </div>
    );
  }
}

export function LessonScreen({ id }: { id: string }) {
  const lesson = lessonById.get(id);
  const store = useStore();
  const { lessons: done, exercises, bookmarks, toggleBookmark, finishLesson, openLesson } = store;
  const open = lesson !== undefined && lessonOpen(store, lesson);
  useEffect(() => { if (open) openLesson(id); }, [open, id, openLesson]);
  const scroller = useRef<HTMLDivElement>(null);
  const [party, setParty] = useState<null | { label: string; target: string }>(null);
  if (!lesson) return <NotFound />;
  if (!open) return <LockedLesson lesson={lesson} />;
  const category = categoryOf(lesson);
  const saved = bookmarks.includes(id);
  const intro = isIntro(category);
  const after = nextAfter(store, lessons, lesson);
  // Sesudah perkenalan, langkah berikutnya mengikuti jalur pilihan pengguna.
  const nextLesson = intro && !(after && isIntro(categoryOf(after))) ? nextFor(store, lessons, store.tracks) : after;
  /** Sudah dibaca, tetapi belum ada latihan yang benar. */
  const todo = passed(store, lesson) ? undefined : lesson.exercises[0];

  const reread = () => {
    playSfx("click");
    scroller.current?.scrollTo({ top: 0, behavior: "smooth" });
  };
  const goNext = () => {
    playSfx("nav");
    go(todo ? `practice/${todo.id}` : nextLesson ? `lesson/${nextLesson.id}` : "tracks", true);
  };
  const goHome = () => {
    playSfx("nav");
    go("home", true);
  };

  const finish = () => {
    const cat = categoryOf(lesson);
    const clears = cat ? cleared({ ...store, lessons: { ...done, [id]: "selesai" } }, cat) : false;
    if (clears && cat) markCelebrated(cat.id);
    finishLesson(id);
    playSfx("complete");
    const first = lesson.exercises.find((x) => !exercises[x.id]);
    if (first) setParty({ label: t("lesson.practice"), target: `practice/${first.id}` });
    else if (intro && after && isIntro(categoryOf(after)) && !done[after.id]) setParty({ label: t("common.next"), target: `lesson/${after.id}` });
    else if (clears && cat) {
      const up = nextUpLesson(store, cat.id);
      setParty(up ? { label: t("mascot.next_material"), target: `lesson/${up.id}` } : { label: t("nav.tracks"), target: "tracks" });
    } else if (nextLesson) setParty({ label: t("common.next"), target: `lesson/${nextLesson.id}` });
    else setParty({ label: t("nav.tracks"), target: "tracks" });
  };

  return (
    <div className="flex h-full min-w-0 flex-col">
      <TopBar title={lesson.title} back={category ? `category/${category.id}` : "tracks"} replace>
        <PinButton id={id} />
        <button
          className="icon-btn"
          aria-pressed={saved}
          aria-label={t(saved ? "lesson.unsave" : "lesson.save")}
          onClick={() => { playSfx("toggle"); toggleBookmark(id); }}
        >
          <Bookmark size={20} className={saved ? "anim-pop" : ""} fill={saved ? "currentColor" : "none"} />
        </button>
      </TopBar>
      <div ref={scroller} className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden">
        <article className="anim-page mx-auto w-full max-w-3xl min-w-0 space-y-5 px-5 pt-6 pb-12 md:px-8">
          {intro && !done[id] && (
            <p className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-raised pb-3 text-[14.5px] text-soft">
              {t("lesson.intro_known")}
              <button className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-info" onClick={finish}><Check size={17} />{t("lesson.intro_finish")}</button>
            </p>
          )}
          {lesson.blocks.map((block, i) => <div key={i} className="anim-reveal min-w-0"><BlockView block={block} lib={lesson.lib} /></div>)}
          {lesson.troubles.length > 0 && <section className="anim-reveal min-w-0 pt-4">
            <h2 className="mb-2 text-[19px] font-semibold">{t("lesson.trouble")}</h2>
            {lesson.troubles.map((x) => (
              <details key={x.message} className="border-b border-raised" onToggle={() => playSfx("click")}>
                <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-3 py-3 font-mono text-[13.5px] leading-snug text-danger"><span className="min-w-0 break-words">{x.message}</span><ChevronRight size={17} className="chevron flex-none text-muted" /></summary>
                <dl className="space-y-2 pb-4 text-soft">
                  {(["meaning", "cause", "fix"] as const).map((k) => (
                    <div key={k}>
                      <dt className="text-[13px] text-muted">{t(`lesson.${k}`)}</dt>
                      <dd className="break-words"><Rich text={x[k]} /></dd>
                    </div>
                  ))}
                </dl>
              </details>
            ))}
          </section>}
          {lesson.exercises.length > 0 && <section className="anim-reveal min-w-0 pt-4">
            <h2 className="mb-3 text-[19px] font-semibold">{t("lesson.practice")}</h2>
            <ul className="card anim-stagger divide-y divide-raised overflow-hidden">
              {lesson.exercises.map((x) => (
                <li key={x.id}>
                  <a
                    href={`#/practice/${x.id}`}
                    onClick={() => playSfx("nav")}
                    className="flex min-h-16 items-center gap-3 px-4 py-3"
                  >
                    <ModeTag mode={x.mode} />
                    <span className="min-w-0 flex-1 font-semibold">{x.title}</span>
                    {exercises[x.id]
                      ? <Check size={19} className="flex-none text-ok" aria-label={t("common.done")} />
                      : <span className="tabular flex-none text-[13px] text-muted">{t("common.xp", { n: x.xp })}</span>}
                  </a>
                </li>
              ))}
            </ul>
          </section>}

          {lesson.sources && (
            <section className="anim-reveal min-w-0">
              <h2 className="mb-1 text-[15px] font-semibold">{t("lesson.sources")}</h2>
              <ul>
                {lesson.sources.map((x) => (
                  <li key={x.url}><button className="inline-flex min-h-10 items-center gap-2 text-left text-[14px] text-info" onClick={() => { playSfx("click"); openLink(x.url); }}>{x.label}<ExternalLink size={14} className="flex-none" /></button></li>
                ))}
              </ul>
            </section>
          )}

          {done[id] ? (
            <div className="card anim-celebrate space-y-4 border-ok/40 p-4">
              <div className="flex items-center gap-2.5">
                <span className="grid size-7 place-items-center rounded-full bg-ok/15 text-ok"><Check size={17} strokeWidth={2.6} /></span>
                <div>
                  <p className="font-semibold text-ok">{t("lesson.finished")}</p>
                  <p className="text-[13px] text-muted">{todo ? t("gate.one_exercise") : nextLesson ? t("lesson.next_hint", { title: nextLesson.title }) : t("lesson.all_hint")}</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button className="btn btn-side min-w-0 px-2! text-[13px]" onClick={reread}>
                  <RotateCcw size={16} className="flex-none" />
                  <span className="truncate">{t("lesson.reread")}</span>
                </button>
                <button className="btn btn-side min-w-0 px-2! text-[13px]" onClick={goHome}>
                  <Home size={16} className="flex-none" />
                  <span className="truncate">{t("nav.home")}</span>
                </button>
                <button className="btn btn-main min-w-0 px-2! text-[13px]" onClick={goNext}>
                  <span className="truncate">{todo ? t("lesson.practice") : nextLesson ? t("common.next") : t("nav.tracks")}</span>
                  <ArrowRight size={16} className="flex-none" />
                </button>
              </div>
            </div>
          ) : (
            <button className="btn btn-main w-full sm:w-auto" onClick={finish}>{t(intro ? "lesson.intro_finish" : "lesson.finish")}</button>
          )}
        </article>
      </div>
      {party && (
        <Celebration
          title={t("mascot.lesson_done", { title: lesson.title })}
          body={t("mascot.lesson_done_body")}
          primaryLabel={party.label}
          onPrimary={() => { playSfx("nav"); setParty(null); go(party.target, true); }}
          onClose={() => setParty(null)}
        />
      )}
    </div>
  );
}
