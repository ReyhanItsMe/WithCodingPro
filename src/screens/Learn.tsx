import { Bookmark, Check, ChevronRight, Search } from "lucide-react";
import { useState } from "react";
import { NotFound } from "../App";
import { lessonById, lessons, tracks } from "../../content";
import { CodeBlock, ModeTag, Page, Rich, TopBar } from "../components/ui";
import { t } from "../lib/i18n";
import { go, useRoute } from "../lib/router";
import { useStore } from "../lib/store";
import type { Block } from "../lib/types";

export function TracksScreen() {
  const [, routeTrack] = useRoute();
  const { lessons: done, bookmarks } = useStore();
  const [query, setQuery] = useState("");
  const [track, setTrack] = useState(routeTrack ?? "all");
  const [status, setStatus] = useState<"all" | "todo" | "saved">("all");
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = lessons.filter((l) => {
    const text = `${l.title} ${l.summary} ${l.lang} ${l.blocks.map((b) => ("text" in b ? b.text : "")).join(" ")} ${l.troubles.map((x) => x.message).join(" ")}`.toLowerCase();
    return (track === "all" || l.track === track) && words.every((w) => text.includes(w)) &&
      (status === "all" || (status === "todo" ? !done[l.id] : bookmarks.includes(l.id)));
  });
  const filtered = track !== "all" || status !== "all" || words.length > 0;
  return (
    <Page title={t("tracks.title")}>
      <label className="relative block">
        <Search size={18} className="absolute top-3.5 left-3.5 text-muted" />
        <input type="search" aria-label={t("tracks.search")} placeholder={t("tracks.search")} className="field pl-11!" value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
      <div className="scroll-x -mx-5 mt-4 px-5">
        <button className="chip" aria-pressed={track === "all"} onClick={() => setTrack("all")}>{t("tracks.all")}</button>
        {tracks.filter((x) => x.ready).map((x) => <button key={x.id} className="chip" aria-pressed={track === x.id} onClick={() => setTrack(x.id)}>{x.name}</button>)}
      </div>
      <div className="scroll-x -mx-5 mt-2 px-5">
        {(["todo", "saved"] as const).map((x) => <button key={x} className="chip" aria-pressed={status === x} onClick={() => setStatus(status === x ? "all" : x)}>{t(`tracks.${x}`)}</button>)}
      </div>
      <ul className="mt-3">
        {found.map((l) => (
          <li key={l.id} className="border-b border-raised last:border-0">
            <a href={`#/lesson/${l.id}`} className="flex min-h-18 items-center gap-3 py-3">
              <span className="min-w-0 flex-1"><span className="block font-semibold">{l.title}</span><span className="block text-[14px] leading-snug text-soft">{l.summary}</span>
                <span className="text-[13px] text-muted">{t(`level.${l.level}`)}, {t("common.minutes", { n: l.minutes })}</span></span>
              {done[l.id] ? <Check size={20} className="flex-none text-ok" aria-label={t("common.done")} /> : <ChevronRight size={18} className="flex-none text-muted" />}
            </a>
          </li>
        ))}
      </ul>
      {found.length === 0 && <p className="mt-4 text-soft">{t("tracks.empty")}</p>}
      {filtered && <button className="btn btn-ghost mt-2 px-0!" onClick={() => { setQuery(""); setTrack("all"); setStatus("all"); }}>{t("tracks.clear")}</button>}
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
    case "p": return <p className="max-w-[68ch] text-[16px]"><Rich text={block.text} /></p>;
    case "h": return <h2 className="pt-3 text-[19px] font-semibold">{block.text}</h2>;
    case "code": return <CodeBlock code={block.code} lang={block.lang} />;
    case "compare": return (
      <div className="grid gap-3">
        <div><p className="mb-1.5 text-[13px] font-semibold text-danger">{t("lesson.wrong")}</p><CodeBlock code={block.bad} lang={block.lang} /></div>
        <div><p className="mb-1.5 text-[13px] font-semibold text-ok">{t("lesson.right")}</p><CodeBlock code={block.good} lang={block.lang} /></div>
        <p className="max-w-[68ch] text-soft"><Rich text={block.why} /></p>
      </div>
    );
  }
}

export function LessonScreen({ id }: { id: string }) {
  const lesson = lessonById.get(id);
  const { lessons: done, exercises, bookmarks, toggleBookmark, finishLesson } = useStore();
  if (!lesson) return <NotFound />;
  const saved = bookmarks.includes(id);
  return (
    <div className="flex h-full flex-col">
      <TopBar title={lesson.title} back="tracks">
        <button className="icon-btn" aria-pressed={saved} aria-label={t(saved ? "lesson.unsave" : "lesson.save")} onClick={() => toggleBookmark(id)}><Bookmark size={20} fill={saved ? "currentColor" : "none"} /></button>
      </TopBar>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <article className="mx-auto max-w-3xl space-y-5 px-5 pt-6 pb-12 md:px-8">
          {lesson.blocks.map((block, i) => <BlockView key={i} block={block} />)}
          <section className="pt-4">
            <h2 className="mb-2 text-[19px] font-semibold">{t("lesson.trouble")}</h2>
            {lesson.troubles.map((x) => (
              <details key={x.message} className="border-b border-raised">
                <summary className="flex min-h-14 cursor-pointer items-center py-3 font-mono text-[13.5px] leading-snug text-danger">{x.message}</summary>
                <dl className="space-y-2 pb-4 text-soft">
                  {(["meaning", "cause", "fix"] as const).map((k) => <div key={k}><dt className="text-[13px] text-muted">{t(`lesson.${k}`)}</dt><dd><Rich text={x[k]} /></dd></div>)}
                </dl>
              </details>
            ))}
          </section>
          <section className="pt-4">
            <h2 className="mb-3 text-[19px] font-semibold">{t("lesson.practice")}</h2>
            <ul className="card divide-y divide-raised">
              {lesson.exercises.map((x) => (
                <li key={x.id}><a href={`#/practice/${x.id}`} className="flex min-h-16 items-center gap-3 px-4 py-3"><ModeTag mode={x.mode} /><span className="min-w-0 flex-1 font-semibold">{x.title}</span>
                  {exercises[x.id] ? <Check size={19} className="text-ok" aria-label={t("common.done")} /> : <span className="tabular text-[13px] text-muted">{t("common.xp", { n: x.xp })}</span>}</a></li>
              ))}
            </ul>
          </section>
          {done[id]
            ? <p className="flex items-center gap-2 font-semibold text-ok"><Check size={19} />{t("lesson.finished")}</p>
            : <button className="btn btn-main w-full sm:w-auto" onClick={() => { finishLesson(id); const first = lesson.exercises.find((x) => !exercises[x.id]); if (first) go(`practice/${first.id}`); }}>{t("lesson.finish")}</button>}
        </article>
      </div>
    </div>
  );
}
