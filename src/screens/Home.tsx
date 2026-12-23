import { Award, ChevronRight, Flame, Lightbulb, Music, Wrench } from "lucide-react";
import { lessons, projectIdeas, tracks } from "../../content";
import { Bar, CodeText } from "../components/ui";
import { t } from "../lib/i18n";
import { BADGES, dayKey, visibleStreak } from "../lib/progress";
import { playSfx } from "../lib/sfx";
import { useStore } from "../lib/store";

export function HomeScreen() {
  const s = useStore();
  const today = dayKey();
  const minutes = s.minutes[today] ?? 0;
  const mine = lessons.filter((l) => s.tracks.includes(l.track));
  const next = mine.find((l) => !s.lessons[l.id]);
  const code = next?.blocks.find((b) => b.t === "code");
  const readyIdeas = projectIdeas.filter((idea) => idea.prerequisites.every((id) => Boolean(s.lessons[id]))).length;
  const unlockedBadges = BADGES.filter((b) => Boolean(s.badges[b.id])).length;

  return (
    <div className="anim-stagger mx-auto w-full max-w-3xl min-w-0 px-5 pt-6 pb-10 md:px-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="min-w-0 truncate text-[26px] font-bold">{s.name ? t("home.hi", { name: s.name }) : t("home.hi_anon")}</h1>
        <span className="tabular flex flex-none items-center gap-1.5 text-[14px] text-soft">
          <Flame size={18} className="anim-float text-warn" />
          {t("home.streak", { n: visibleStreak(s.streak, today) })}
        </span>
      </div>

      {next ? (
        <a href={`#/lesson/${next.id}`} onClick={() => playSfx("nav")} className="card block overflow-hidden active:border-line">
          {code?.t === "code" && (
            <pre aria-hidden className="max-h-36 overflow-hidden bg-editor p-4 font-mono text-[13px] leading-[1.65]"><CodeText code={code.code} lang={code.lang} /></pre>
          )}
          <div className="p-5">
            <p className="text-[13px] text-muted">{t(Object.keys(s.lessons).length ? "home.continue" : "home.start")}</p>
            <h2 className="mt-1 text-[21px] leading-snug font-semibold">{next.title}</h2>
            <p className="mb-4 text-soft">{next.summary} {t("common.minutes", { n: next.minutes })}.</p>
            <span className="btn btn-main w-full sm:w-auto">{t("home.open")}</span>
          </div>
        </a>
      ) : (
        <a href="#/tracks" onClick={() => playSfx("nav")} className="card block p-5">
          <h2 className="text-[19px] font-semibold">{t("home.all_done")}</h2>
          <p className="text-soft">{t("home.all_done_body")}</p>
        </a>
      )}

      <section className="mt-7">
        <div className="mb-2 flex justify-between text-[14px]">
          <h2 className="font-sans font-semibold tracking-normal">{t("home.today")}</h2>
          <span className="tabular text-soft">{t("home.goal", { done: minutes, goal: s.goal })}</span>
        </div>
        <Bar value={minutes} max={s.goal} label={t("home.today")} />
      </section>

      <section className="mt-9">
        <h2 className="mb-1 text-[18px] font-semibold">{t("home.your_tracks")}</h2>
        <ul className="anim-stagger">
          {tracks.filter((x) => s.tracks.includes(x.id)).map((track) => {
            const all = lessons.filter((l) => l.track === track.id);
            const done = all.filter((l) => s.lessons[l.id]).length;
            return (
              <li key={track.id} className="border-b border-raised last:border-0">
                <a href={`#/tracks/${track.id}`} onClick={() => playSfx("nav")} className="flex min-h-16 items-center gap-4 py-3">
                  <span className="flex-1">
                    <span className="mb-2 flex justify-between gap-3">
                      <span className="font-semibold">{track.name}</span>
                      <span className="tabular text-[13px] text-muted">{t("home.lessons", { done, total: all.length })}</span>
                    </span>
                    <Bar value={done} max={all.length} label={track.name} />
                  </span>
                  <ChevronRight size={18} className="flex-none text-muted" />
                </a>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-[18px] font-semibold">{t("home.project")}</h2>
        <a href="#/projects" onClick={() => playSfx("nav")} className="card flex items-center gap-3.5 p-4">
          <span className="grid size-11 flex-none place-items-center rounded-xl border border-warn/40 bg-warn/12 text-warn">
            <Lightbulb size={21} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">{t("projects.title")}</span>
            <span className="tabular block text-[13.5px] text-soft">{t("projects.hero_body", { ready: readyIdeas, total: projectIdeas.length })}</span>
          </span>
          <ChevronRight size={18} className="flex-none text-muted" />
        </a>
      </section>

      <section className="mt-6 grid grid-cols-2 gap-3">
        <a href="#/tools" onClick={() => playSfx("nav")} className="card flex items-center gap-3 p-3.5">
          <span className="grid size-10 flex-none place-items-center rounded-lg bg-info/15 text-info"><Wrench size={19} /></span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[14.5px] font-semibold">{t("tools.short")}</span>
            <span className="block truncate text-[12px] text-muted">{t("tools.short_sub")}</span>
          </span>
        </a>
        <a href="#/achievements" onClick={() => playSfx("nav")} className="card flex items-center gap-3 p-3.5">
          <span className="grid size-10 flex-none place-items-center rounded-lg bg-warn/15 text-warn"><Award size={19} /></span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[14.5px] font-semibold">{t("profile.badges")}</span>
            <span className="tabular block truncate text-[12px] text-muted">{unlockedBadges}/{BADGES.length}</span>
          </span>
        </a>
        <a href="#/music" onClick={() => playSfx("nav")} className="card col-span-2 flex items-center gap-3 p-3.5">
          <span className="grid size-10 flex-none place-items-center rounded-lg bg-ok/15 text-ok"><Music size={19} /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-[14.5px] font-semibold">{t("music.title")}</span>
            <span className="block truncate text-[12px] text-muted">{t("music.home_sub")}</span>
          </span>
          <ChevronRight size={18} className="flex-none text-muted" />
        </a>
      </section>
    </div>
  );
}
