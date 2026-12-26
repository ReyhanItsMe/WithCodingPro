import { useState } from "react";
import { Check, ChevronRight, Lock } from "lucide-react";
import { categories } from "../../content";
import { PinButton } from "../components/Pinned";
import { NotFound } from "../App";
import { Bar, TopBar } from "../components/ui";
import { lessonsIn } from "../lib/filters";
import { listOf, t } from "../lib/i18n";
import { playSfx } from "../lib/sfx";
import { useKeptScroll } from "../lib/scroll";
import { useStore } from "../lib/store";
import type { Category } from "../lib/types";
import { categoryOpen, chaptersOf, cleared, hasChapterTest, hasTest, known, missingNeeds, nextIn, openLessons } from "../lib/access";
import { CategoryGate } from "./Gate";
import { CategoryIntro } from "../components/Mascot";
import { introSeen, markIntroSeen } from "../lib/mascot";

/** Banner 8:3. Kategori tanpa gambar memakai judul dengan gaya serupa. */
export function Banner({ category, className = "" }: { category: Category; className?: string }) {
  if (category.banner) return <img src={category.banner} alt="" width={1280} height={480} decoding="async" loading="lazy" className={`block aspect-[8/3] w-full object-cover ${className}`} />;
  return (
    <div aria-hidden className={`banner-plain flex aspect-[8/3] w-full flex-col justify-center overflow-hidden ${className}`}>
      <span className="font-head font-bold italic">{t("category.learn")}</span>
      <strong className="font-head font-bold italic">{category.name}</strong>
    </div>
  );
}

export function CategoryCard({ category, className = "" }: { category: Category; className?: string }) {
  const s = useStore();
  const list = lessonsIn(category);
  const finished = list.filter((l) => known(s, l.id)).length;
  const open = categoryOpen(s, category);
  const status = !open ? t("gate.locked") : list.every((l) => s.lessons[l.id]) ? t("category.complete") : cleared(s, category) ? t("test.badge") : t("home.lessons", { done: finished, total: list.length });
  return (
    <a href={`#/category/${category.id}`} onClick={() => playSfx("nav")} className={`card block overflow-hidden ${className}`}>
      <Banner category={category} className={open ? "" : "opacity-45"} />
      <div className="px-4 pt-3 pb-4">
        <p className="mb-2 flex items-baseline justify-between gap-3">
          <span className="min-w-0 font-semibold leading-snug break-words">{category.name}</span>
          <span className="tabular inline-flex flex-none items-center gap-1.5 text-[13px] text-muted">{!open && <Lock size={13} />}{status}</span>
        </p>
        {open ? <Bar value={finished} max={list.length} label={category.name} /> : <p className="text-[13px] text-muted">{t("gate.needs", { names: listOf(missingNeeds(s, category).map((n) => n.name)) })}</p>}
      </div>
    </a>
  );
}

export function CategoryScreen({ id }: { id: string }) {
  const category = categories.find((x) => x.id === id);
  const s = useStore();
  const { lessons: done, exercises } = s;
  const scroller = useKeptScroll(`category/${id}`);
  const [intro, setIntro] = useState(() => !introSeen(id));
  if (!category) return <NotFound />;
  const list = lessonsIn(category);
  const finished = list.filter((l) => known(s, l.id)).length;
  const groups = chaptersOf(category);
  const open = categoryOpen(s, category);
  const reachable = openLessons(s, category);
  const next = open ? nextIn(s, category) : undefined;
  return (
    <div className="flex h-full min-w-0 flex-col">
      <TopBar title={category.name} back="tracks" replace><PinButton id={category.id} /></TopBar>
      {intro && <CategoryIntro category={category} onClose={() => { markIntroSeen(id); setIntro(false); }} />}
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
        <div className="anim-page mx-auto w-full max-w-3xl pb-12 md:px-8 md:pt-6">
          <Banner category={category} className="md:rounded-xl" />
          <div className="px-5 pt-5 md:px-0">
            <p className="text-[16px] text-soft">{category.about}</p>
            <div className="mt-5">
              <p className="mb-2 flex justify-between gap-3 text-[14px]"><span className="font-semibold">{t("category.progress")}</span><span className="tabular text-soft">{t("home.lessons", { done: finished, total: list.length })}</span></p>
              <Bar value={finished} max={list.length} label={t("category.progress")} />
            </div>
            {!open && <div className="mt-5"><CategoryGate category={category} /></div>}
            <div className="mt-5 flex flex-wrap gap-2 empty:hidden">
            {next && <a href={`#/lesson/${next.id}`} onClick={() => playSfx("nav")} className="btn btn-main w-full sm:w-auto">{t(finished ? "home.resume" : "category.begin")}</a>}
            {open && hasTest(category) && !cleared(s, category) && <a href={`#/test/${category.id}`} onClick={() => playSfx("nav")} className="btn btn-side w-full sm:w-auto">{t("gate.know", { name: category.name })}</a>}
            </div>
            <h2 className="mt-8 mb-1 text-[18px] font-semibold">{t("tracks.title")}</h2>
            {groups.map(([name, items], g) => (
            <section key={name}>
            {name && <h3 className="mt-6 flex items-baseline justify-between gap-3 border-b border-line pb-2 font-sans text-[15px] font-semibold tracking-normal"><span>{name}</span><span className="tabular flex-none text-[13px] font-normal text-muted">{items.filter((l) => known(s, l.id)).length}/{items.length}</span></h3>}
            {open && next && items.includes(next) && hasChapterTest(s, category, items) && <a href={`#/test/${category.id}/${g + 1}`} onClick={() => playSfx("nav")} className="inline-flex min-h-11 items-center gap-1 text-[14px] font-semibold text-info">{t("gate.chapter_test")}<ChevronRight size={16} /></a>}
            <ol className="anim-stagger">
              {items.map((l) => {
                const i = list.indexOf(l);
                const locked = !reachable.has(l.id);
                const skipped = Boolean(s.skipped[l.id]) && !done[l.id];
                const solved = l.exercises.filter((x) => exercises[x.id]).length;
                return (
                  <li key={l.id} className="border-b border-raised last:border-0">
                    <a href={`#/lesson/${l.id}`} onClick={() => playSfx("nav")} className="flex min-h-18 items-center gap-4 py-3.5">
                      <span className={`tabular grid size-9 flex-none place-items-center rounded-full border font-head text-[15px] font-semibold ${done[l.id] ? "border-ok/40 bg-ok/15 text-ok" : skipped ? "border-info/40 bg-info/15 text-info" : locked ? "border-line text-muted" : "border-line text-soft"}`}>
                        {done[l.id] ? <Check size={18} strokeWidth={2.6} aria-label={t("common.done")} /> : skipped ? <Check size={18} strokeWidth={2.6} aria-label={t("test.badge")} /> : i + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={`block font-semibold ${locked ? "text-soft" : ""}`}>{l.title}</span>
                        <span className="block text-[14px] leading-snug text-soft">{l.summary}</span>
                        <span className="tabular mt-0.5 block text-[13px] text-muted">{t("common.minutes", { n: l.minutes })}{l.exercises.length > 0 && `, ${t("category.exercises", { done: solved, total: l.exercises.length })}`}{skipped && `, ${t("test.badge")}`}</span>
                      </span>
                      {locked ? <Lock size={17} className="flex-none text-muted" aria-label={t("gate.locked")} /> : <ChevronRight size={18} className="flex-none text-muted" />}
                    </a>
                  </li>
                );
              })}
            </ol>
            </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
