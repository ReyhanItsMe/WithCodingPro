import { ArrowRight, Lock } from "lucide-react";
import { TopBar } from "../components/ui";
import { categoryOpen, chaptersOf, hasChapterTest, hasTest, introDone, missingNeeds, nextIn } from "../lib/access";
import { categoryOf, lessonsIn } from "../lib/filters";
import { t } from "../lib/i18n";
import { playSfx } from "../lib/sfx";
import { useStore } from "../lib/store";
import type { Category, Lesson } from "../lib/types";

/** Kenapa kategori ini terkunci, dan dua jalan untuk membukanya. */
export function CategoryGate({ category }: { category: Category }) {
  const s = useStore();
  const missing = missingNeeds(s, category);
  const intro = !introDone(s);
  return (
    <section className="card space-y-4 p-4">
      <div className="flex items-start gap-3">
        <span className="grid size-10 flex-none place-items-center rounded-lg bg-warn/15 text-warn"><Lock size={19} /></span>
        <div className="min-w-0">
          <h2 className="text-[18px] leading-snug font-semibold">{t(intro ? "gate.intro_title" : "gate.title", { names: missing.map((n) => n.name).join(t("gate.and")) })}</h2>
          <p className="mt-1 text-[14.5px] text-soft">{t(intro ? "gate.intro_body" : "gate.body", { name: category.name })}</p>
        </div>
      </div>
      {missing.map((need, i) => {
        const step = nextIn(s, need);
        // Dua syarat bisa bermula dari materi yang sama, jadi tombolnya cukup satu.
        const next = missing.slice(0, i).some((n) => nextIn(s, n) === step) ? undefined : step;
        const from = next && categoryOf(next);
        const started = from && lessonsIn(from).some((l) => s.lessons[l.id] ?? s.skipped[l.id]);
        return (
          <div key={need.id} className="space-y-2 border-t border-raised pt-4">
            {missing.length > 1 && <p className="font-semibold">{need.name}</p>}
            <div className="grid gap-2 sm:grid-cols-2">
              {next && from && <a href={`#/lesson/${next.id}`} onClick={() => playSfx("nav")} className="btn btn-main">{intro ? t("gate.intro_open") : t(started ? "gate.resume" : "gate.start", { name: from.name })}</a>}
              {hasTest(need) && <a href={`#/test/${need.id}`} onClick={() => playSfx("nav")} className="btn btn-side">{t("gate.know", { name: need.name })}</a>}
            </div>
          </div>
        );
      })}
    </section>
  );
}

/** Materi terkunci tetap bisa diintip: ringkasan dan isinya, tanpa penjelasannya. */
export function LockedLesson({ lesson }: { lesson: Lesson }) {
  const s = useStore();
  const category = categoryOf(lesson);
  if (!category) return null;
  const heads = lesson.blocks.flatMap((b) => (b.t === "h" ? [b.text] : []));
  const open = categoryOpen(s, category);
  const next = nextIn(s, category);
  const chapters = chaptersOf(category);
  const at = chapters.findIndex(([, list]) => next && list.includes(next));
  return (
    <div className="flex h-full min-w-0 flex-col">
      <TopBar title={lesson.title} back={`category/${category.id}`} replace />
      <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
        <div className="anim-page mx-auto w-full max-w-3xl min-w-0 space-y-6 px-5 pt-6 pb-12 md:px-8">
          <div>
            <p className="tabular text-[13px] text-muted">{category.name}, {t("common.minutes", { n: lesson.minutes })}</p>
            <p className="mt-1 text-[17px]">{lesson.summary}</p>
          </div>
          {!open ? <CategoryGate category={category} /> : next && (
            <section className="card space-y-4 p-4">
              <div className="flex items-start gap-3">
                <span className="grid size-10 flex-none place-items-center rounded-lg bg-warn/15 text-warn"><Lock size={19} /></span>
                <div className="min-w-0">
                  <h2 className="text-[18px] leading-snug font-semibold">{t("gate.lesson_title")}</h2>
                  <p className="mt-1 text-[14.5px] text-soft">{t("gate.lesson_body", { title: next.title })}</p>
                </div>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <a href={`#/lesson/${next.id}`} onClick={() => playSfx("nav")} className="btn btn-main min-w-0"><span className="truncate">{t("gate.open_next")}</span><ArrowRight size={16} className="flex-none" /></a>
                {at >= 0 && hasChapterTest(s, category, chapters[at][1]) && <a href={`#/test/${category.id}/${at + 1}`} onClick={() => playSfx("nav")} className="btn btn-side">{t("gate.chapter_test")}</a>}
              </div>
            </section>
          )}
          {heads.length > 0 && (
            <section>
              <h2 className="mb-2 text-[18px] font-semibold">{t("gate.inside")}</h2>
              <ul className="list-disc space-y-1.5 pl-5 text-soft marker:text-muted">{heads.map((h, i) => <li key={i}>{h}</li>)}</ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
