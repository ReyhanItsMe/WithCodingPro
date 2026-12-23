import { ArrowRight, Bookmark, Check, ChevronRight, Home, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { useEffect, useRef } from "react";
import { NotFound } from "../App";
import { lessonById, lessons, tracks } from "../../content";
import { CodeBlock, ModeTag, Page, Rich, TopBar } from "../components/ui";
import { countActiveFilters, useFilterStore } from "../lib/filters";
import { t } from "../lib/i18n";
import { go, useRoute } from "../lib/router";
import { playSfx } from "../lib/sfx";
import { useStore } from "../lib/store";
import type { Block } from "../lib/types";

export function TracksScreen() {
  const [, routeTrack] = useRoute();
  const { lessons: done, bookmarks } = useStore();
  const { query, track, level, status, duration, sort, setFilter, resetFilters } = useFilterStore();

  useEffect(() => {
    if (routeTrack) setFilter({ track: routeTrack });
  }, [routeTrack, setFilter]);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const filteredList = lessons.filter((l) => {
    const text = `${l.title} ${l.summary} ${l.lang} ${l.blocks.map((b) => ("text" in b ? b.text : "")).join(" ")} ${l.troubles.map((x) => x.message).join(" ")}`.toLowerCase();
    const matchTrack = track === "all" || l.track === track;
    const matchLevel = level === "all" || l.level === level;
    const matchStatus =
      status === "all" ||
      (status === "todo" ? !done[l.id] : status === "done" ? Boolean(done[l.id]) : bookmarks.includes(l.id));
    const matchDuration =
      duration === "all" ||
      (duration === "short" ? l.minutes <= 9 : l.minutes >= 10);
    return matchTrack && matchLevel && matchStatus && matchDuration && words.every((w) => text.includes(w));
  });

  const found = [...filteredList].sort((a, b) => {
    if (sort === "shortest") return a.minutes - b.minutes;
    if (sort === "title") return a.title.localeCompare(b.title, "id");
    return 0;
  });

  const activeCount = countActiveFilters({ track, level, status, duration, sort });
  const filtered = activeCount > 0 || words.length > 0;
  const readyTracks = tracks.filter((x) => x.ready);

  return (
    <Page title={t("tracks.title")}>
      <label className="relative block">
        <Search size={18} className="absolute top-3.5 left-3.5 text-muted" />
        <input
          type="search"
          aria-label={t("tracks.search")}
          placeholder={t("tracks.search")}
          className="field pl-11!"
          value={query}
          onChange={(e) => setFilter({ query: e.target.value })}
        />
      </label>

      {/* Baris filter cepat dibatasi maksimal 2 baris; pilihan lengkap ada di halaman Filter */}
      <div className="mt-4 space-y-2">
        <div className="scroll-x -mx-5 px-5 md:mx-0 md:px-0">
          <button
            className="chip"
            aria-pressed={track === "all"}
            onClick={() => { playSfx("toggle"); setFilter({ track: "all" }); }}
          >
            {t("tracks.all")}
          </button>
          {readyTracks.map((x) => (
            <button
              key={x.id}
              className="chip"
              aria-pressed={track === x.id}
              onClick={() => { playSfx("toggle"); setFilter({ track: x.id }); }}
            >
              {x.name}
            </button>
          ))}
        </div>
        <div className="scroll-x -mx-5 px-5 md:mx-0 md:px-0">
          <button
            className={`chip inline-flex items-center gap-2 ${activeCount > 0 ? "border-info! text-info" : ""}`}
            onClick={() => { playSfx("nav"); go("filter"); }}
          >
            <SlidersHorizontal size={15} />
            {activeCount > 0 ? t("tracks.filter_count", { n: activeCount }) : t("tracks.filter_btn")}
          </button>
          {(["todo", "saved"] as const).map((x) => (
            <button
              key={x}
              className="chip"
              aria-pressed={status === x}
              onClick={() => { playSfx("toggle"); setFilter({ status: status === x ? "all" : x }); }}
            >
              {t(`tracks.${x}`)}
            </button>
          ))}
        </div>
      </div>

      <ul className="anim-stagger mt-4">
        {found.map((l) => (
          <li key={l.id} className="border-b border-raised last:border-0">
            <a
              href={`#/lesson/${l.id}`}
              onClick={() => playSfx("nav")}
              className="flex min-h-18 items-center gap-3 py-3"
            >
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{l.title}</span>
                <span className="block text-[14px] leading-snug text-soft">{l.summary}</span>
                <span className="text-[13px] text-muted">{t(`level.${l.level}`)}, {t("common.minutes", { n: l.minutes })}</span>
              </span>
              {done[l.id]
                ? <Check size={20} className="flex-none text-ok" aria-label={t("common.done")} />
                : <ChevronRight size={18} className="flex-none text-muted" />}
            </a>
          </li>
        ))}
      </ul>
      {found.length === 0 && <p className="mt-4 text-soft">{t("tracks.empty")}</p>}
      {filtered && (
        <button className="btn btn-ghost mt-2 px-0!" onClick={() => { playSfx("click"); resetFilters(); }}>
          {t("tracks.clear")}
        </button>
      )}
      {!filtered && (
        <section className="mt-8">
          <h2 className="text-[18px] font-semibold">{t("tracks.upcoming")}</h2>
          <p className="mt-1 text-[14px] text-muted">{tracks.filter((x) => !x.ready).map((x) => x.name).join(", ")}</p>
        </section>
      )}
    </Page>
  );
}

function BlockView({ block }: { block: Block }) {
  switch (block.t) {
    case "p": return <p className="max-w-[68ch] text-[16px] break-words"><Rich text={block.text} /></p>;
    case "h": return <h2 className="pt-3 text-[19px] font-semibold">{block.text}</h2>;
    case "code": return <CodeBlock code={block.code} lang={block.lang} />;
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
  const { lessons: done, exercises, bookmarks, toggleBookmark, finishLesson } = useStore();
  const scroller = useRef<HTMLDivElement>(null);
  if (!lesson) return <NotFound />;
  const saved = bookmarks.includes(id);
  const idx = lessons.findIndex((l) => l.id === id);
  const nextLesson = idx >= 0 ? lessons[idx + 1] : undefined;

  const reread = () => {
    playSfx("click");
    scroller.current?.scrollTo({ top: 0, behavior: "smooth" });
  };
  const goNext = () => {
    playSfx("nav");
    go(nextLesson ? `lesson/${nextLesson.id}` : "tracks", true);
  };
  const goHome = () => {
    playSfx("nav");
    go("home", true);
  };

  return (
    <div className="flex h-full min-w-0 flex-col">
      <TopBar title={lesson.title} back="tracks" replace>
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
          {lesson.blocks.map((block, i) => <div key={i} className="anim-reveal min-w-0"><BlockView block={block} /></div>)}
          <section className="anim-reveal min-w-0 pt-4">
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
          </section>
          <section className="anim-reveal min-w-0 pt-4">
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
          </section>

          {done[id] ? (
            <div className="card anim-celebrate space-y-4 border-ok/40 p-4">
              <div className="flex items-center gap-2.5">
                <span className="grid size-7 place-items-center rounded-full bg-ok/15 text-ok"><Check size={17} strokeWidth={2.6} /></span>
                <div>
                  <p className="font-semibold text-ok">{t("lesson.finished")}</p>
                  <p className="text-[13px] text-muted">{nextLesson ? t("lesson.next_hint", { title: nextLesson.title }) : t("lesson.all_hint")}</p>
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
                  <span className="truncate">{nextLesson ? t("common.next") : t("nav.tracks")}</span>
                  <ArrowRight size={16} className="flex-none" />
                </button>
              </div>
            </div>
          ) : (
            <button
              className="btn btn-main w-full sm:w-auto"
              onClick={() => {
                finishLesson(id);
                playSfx("complete");
                const first = lesson.exercises.find((x) => !exercises[x.id]);
                if (first) go(`practice/${first.id}`);
              }}
            >
              {t("lesson.finish")}
            </button>
          )}
        </article>
      </div>
    </div>
  );
}
