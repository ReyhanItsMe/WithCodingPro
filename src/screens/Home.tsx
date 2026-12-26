import { Award, Bookmark, ChevronRight, Flame, Lightbulb, Music, PencilLine, Wrench } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { lessons, projectIdeas } from "../../content";
import { BarChart } from "../components/BarChart";
import { Pinned } from "../components/Pinned";
import { Bar } from "../components/ui";
import { categoryOf, lessonsIn } from "../lib/filters";
import { t } from "../lib/i18n";
import { BADGES, dayKey, visibleStreak } from "../lib/progress";
import { useKeptScroll } from "../lib/scroll";
import { playSfx } from "../lib/sfx";
import { lastWeek } from "../lib/stats";
import { useStore } from "../lib/store";
import { introDone, known, nextFor, orderedCategories } from "../lib/access";
import { Banner, CategoryCard } from "./Category";

const greeting = (hour: number) => t(`home.${hour >= 4 && hour < 11 ? "morning" : hour >= 11 && hour < 15 ? "noon" : hour >= 15 && hour < 18 ? "evening" : "night"}`);

/** Streak di kepala Beranda. Salinannya meluncur dari atas saat yang asli sudah tergulir. */
function StreakChip({ n, className = "" }: { n: number; className?: string }) {
  return (
    <a href="#/streak" onClick={() => playSfx("nav")} className={`chip tabular flex flex-none items-center gap-1.5 px-3.5! ${className}`}>
      <Flame size={18} className="anim-float text-warn" />
      {t("home.streak", { n })}
    </a>
  );
}

export function HomeScreen() {
  const s = useStore();
  const today = dayKey();
  const minutes = s.minutes[today] ?? 0;
  const streak = visibleStreak(s.streak, today, s.holidays);
  const chip = useRef<HTMLDivElement>(null);
  const [away, setAway] = useState(false);
  const row = useKeptScroll("home/categories");
  useEffect(() => {
    if (!chip.current) return;
    const eye = new IntersectionObserver(([x]) => setAway(!x.isIntersecting), { root: chip.current.closest("main") });
    eye.observe(chip.current);
    return () => eye.disconnect();
  }, []);
  const next = nextFor(s, lessons, s.tracks);
  const category = next && categoryOf(next);
  const inside = category ? lessonsIn(category) : [];
  const left = inside.filter((l) => !known(s, l.id)).length;
  const intro = !introDone(s);
  const story = intro ? "intro" : Object.keys(s.lessons).length === 0 ? "begin" : left < inside.length ? "more" : "new";
  const skipped = intro ? [] : lessons.filter((l) => s.lessons[l.id]).flatMap((l) => l.exercises).filter((x) => !s.exercises[x.id]);
  const ready = projectIdeas.filter((idea) => idea.prerequisites.every((id) => known(s, id))).length;
  const badges = BADGES.filter((b) => Boolean(s.badges[b.id])).length;
  const greet = greeting(new Date().getHours());
  const links = [
    ["projects", Lightbulb, t("projects.title"), t("projects.hero_body", { ready, total: projectIdeas.length }), "bg-warn/15 text-warn"],
    ["saved", Bookmark, t("saved.title"), s.bookmarks.length ? t("saved.count", { n: s.bookmarks.length }) : t("saved.none"), "bg-info/15 text-info"],
    ["achievements", Award, t("profile.badges"), `${badges}/${BADGES.length}`, "bg-warn/15 text-warn"],
    ["tools", Wrench, t("tools.title"), t("tools.short_sub"), "bg-info/15 text-info"],
    ["music", Music, t("music.title"), t("music.home_sub"), "bg-ok/15 text-ok"],
  ] as const;

  return (
    <>
    <div className="pointer-events-none sticky top-3 z-10 mx-auto flex h-0 w-full max-w-3xl justify-end px-5 md:px-8">
      <div className="streak-clone" data-on={away} inert={!away}><StreakChip n={streak} className="bg-surface" /></div>
    </div>
    <div className="anim-stagger mx-auto w-full max-w-3xl min-w-0 px-5 pt-6 pb-10 md:px-8">
      <div className="mb-5 flex items-center justify-between gap-4">
        <h1 className="min-w-0 text-[24px] leading-tight font-bold break-words">{s.name ? t("home.hi", { greet, name: s.name }) : greet}</h1>
        <div ref={chip} className="flex-none"><StreakChip n={streak} /></div>
      </div>

      {next && category ? (
        <a href={`#/lesson/${next.id}`} onClick={() => playSfx("nav")} className="card block overflow-hidden">
          <Banner category={category} />
          <div className="p-5">
            <h2 className="text-[21px] leading-snug font-semibold">{t(`home.${story}_title`, { name: category.name })}</h2>
            <p className="mt-1 text-soft">{t(`home.${story}_body`, { title: next.title, left, n: next.minutes })}</p>
            {story === "more" && <div className="mt-4"><Bar value={inside.length - left} max={inside.length} label={category.name} /></div>}
            <span className="btn btn-main mt-5 w-full sm:w-auto">{t(story === "begin" || intro ? "home.begin" : "home.resume")}</span>
          </div>
        </a>
      ) : (
        <a href="#/projects" onClick={() => playSfx("nav")} className="card block p-5">
          <h2 className="text-[21px] leading-snug font-semibold">{t("home.all_done")}</h2>
          <p className="mt-1 text-soft">{t("home.all_done_body")}</p>
          <span className="btn btn-main mt-5 w-full sm:w-auto">{t("home.all_done_go")}</span>
        </a>
      )}

      <Pinned max={4} />

      {skipped.length > 0 && (
        <a href={`#/practice/${skipped[0].id}`} onClick={() => playSfx("nav")} className="mt-3 flex min-h-16 items-center gap-3.5 px-1 py-2">
          <PencilLine size={20} className="flex-none text-info" />
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">{t("home.skipped", { n: skipped.length })}</span>
            <span className="block text-[13px] text-muted">{t("home.skipped_body")}</span>
          </span>
          <ChevronRight size={18} className="flex-none text-muted" />
        </a>
      )}

      <section className="mt-7">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[18px] font-semibold">{t("home.today")}</h2>
          <a href="#/stats" onClick={() => playSfx("nav")} className="inline-flex min-h-11 items-center gap-1 text-[14px] font-semibold text-info">{t("stats.title")}<ChevronRight size={16} /></a>
        </div>
        <p className="tabular mt-0.5 text-soft">{t(minutes === 0 ? "home.goal_zero" : minutes < s.goal ? "home.goal_some" : "home.goal_done", { done: minutes, goal: s.goal, left: s.goal - minutes })}</p>
        <div className="mt-2"><BarChart slots={lastWeek(s.minutes)} now={6} height={72} /></div>
      </section>

      <section className="mt-9">
        <h2 className="mb-3 text-[18px] font-semibold">{t("category.title")}</h2>
        <div ref={row} className="scroll-x snap-x -mx-5 scroll-px-5 gap-3! px-5 md:-mx-8 md:scroll-px-8 md:px-8">
          {orderedCategories(s).map((x) => <CategoryCard key={x.id} category={x} className="w-[74%] max-w-72 flex-none snap-start" />)}
        </div>
      </section>

      <section className="mt-9">
        <h2 className="mb-1 text-[18px] font-semibold">{t("home.more")}</h2>
        <ul>
          {links.map(([path, Icon, title, body, tone]) => (
            <li key={path} className="border-b border-raised last:border-0">
              <a href={`#/${path}`} onClick={() => playSfx("nav")} className="flex min-h-16 items-center gap-3.5 py-3">
                <span className={`grid size-10 flex-none place-items-center rounded-lg ${tone}`}><Icon size={19} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{title}</span>
                  <span className="tabular block text-[13px] leading-snug text-muted">{body}</span>
                </span>
                <ChevronRight size={18} className="flex-none text-muted" />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
    </>
  );
}
