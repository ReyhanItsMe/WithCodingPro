import { Check, ChevronRight } from "lucide-react";
import { categories } from "../../content";
import { NotFound } from "../App";
import { Bar, TopBar } from "../components/ui";
import { lessonsIn } from "../lib/filters";
import { t } from "../lib/i18n";
import { playSfx } from "../lib/sfx";
import { useStore } from "../lib/store";
import type { Category } from "../lib/types";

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
  const done = useStore((s) => s.lessons);
  const list = lessonsIn(category);
  const finished = list.filter((l) => done[l.id]).length;
  return (
    <a href={`#/category/${category.id}`} onClick={() => playSfx("nav")} className={`card block overflow-hidden ${className}`}>
      <Banner category={category} />
      <div className="px-4 pt-3 pb-4">
        <p className="mb-2 flex items-baseline justify-between gap-3">
          <span className="min-w-0 font-semibold leading-snug break-words">{category.name}</span>
          <span className="tabular flex-none text-[13px] text-muted">{finished === list.length ? t("category.complete") : t("home.lessons", { done: finished, total: list.length })}</span>
        </p>
        <Bar value={finished} max={list.length} label={category.name} />
      </div>
    </a>
  );
}

export function CategoryScreen({ id }: { id: string }) {
  const category = categories.find((x) => x.id === id);
  const { lessons: done, exercises } = useStore();
  if (!category) return <NotFound />;
  const list = lessonsIn(category);
  const finished = list.filter((l) => done[l.id]).length;
  const groups = [...new Set(list.map((l) => l.chapter ?? ""))].map((name) => [name, list.filter((l) => (l.chapter ?? "") === name)] as const);
  const next = list.find((l) => !done[l.id]);
  return (
    <div className="flex h-full min-w-0 flex-col">
      <TopBar title={category.name} back="tracks" replace />
      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
        <div className="anim-page mx-auto w-full max-w-3xl pb-12 md:px-8 md:pt-6">
          <Banner category={category} className="md:rounded-xl" />
          <div className="px-5 pt-5 md:px-0">
            <p className="text-[16px] text-soft">{category.about}</p>
            <div className="mt-5">
              <p className="mb-2 flex justify-between gap-3 text-[14px]"><span className="font-semibold">{t("category.progress")}</span><span className="tabular text-soft">{t("home.lessons", { done: finished, total: list.length })}</span></p>
              <Bar value={finished} max={list.length} label={t("category.progress")} />
            </div>
            {next && <a href={`#/lesson/${next.id}`} onClick={() => playSfx("nav")} className="btn btn-main mt-5 w-full sm:w-auto">{t(finished ? "home.resume" : "category.begin")}</a>}
            <h2 className="mt-8 mb-1 text-[18px] font-semibold">{t("tracks.title")}</h2>
            {groups.map(([name, items]) => (
            <section key={name}>
            {name && <h3 className="mt-6 flex items-baseline justify-between gap-3 border-b border-line pb-2 font-sans text-[15px] font-semibold tracking-normal"><span>{name}</span><span className="tabular flex-none text-[13px] font-normal text-muted">{items.filter((l) => done[l.id]).length}/{items.length}</span></h3>}
            <ol className="anim-stagger">
              {items.map((l) => {
                const i = list.indexOf(l);
                const solved = l.exercises.filter((x) => exercises[x.id]).length;
                return (
                  <li key={l.id} className="border-b border-raised last:border-0">
                    <a href={`#/lesson/${l.id}`} onClick={() => playSfx("nav")} className="flex min-h-18 items-center gap-4 py-3.5">
                      <span className={`tabular grid size-9 flex-none place-items-center rounded-full border font-head text-[15px] font-semibold ${done[l.id] ? "border-ok/40 bg-ok/15 text-ok" : "border-line text-soft"}`}>
                        {done[l.id] ? <Check size={18} strokeWidth={2.6} aria-label={t("common.done")} /> : i + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{l.title}</span>
                        <span className="block text-[14px] leading-snug text-soft">{l.summary}</span>
                        <span className="tabular mt-0.5 block text-[13px] text-muted">{t("common.minutes", { n: l.minutes })}, {t("category.exercises", { done: solved, total: l.exercises.length })}</span>
                      </span>
                      <ChevronRight size={18} className="flex-none text-muted" />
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
