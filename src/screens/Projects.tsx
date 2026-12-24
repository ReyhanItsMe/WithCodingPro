import { ArrowRight, Check, ChevronDown, Circle, Lightbulb, Wrench } from "lucide-react";
import { useState } from "react";
import { categories, lessonById, projectIdeas, tracks } from "../../content";
import { Bar, Rich, TopBar } from "../components/ui";
import { known } from "../lib/access";
import { categoryOf } from "../lib/filters";
import { t } from "../lib/i18n";
import { go } from "../lib/router";
import { playSfx } from "../lib/sfx";
import { useStore } from "../lib/store";

export function ProjectsScreen() {
  const lessons = useStore((s) => s.lessons);
  const skipped = useStore((s) => s.skipped);
  const has = (id: string) => known({ lessons, skipped }, id);
  const savedProjects = useStore((s) => s.projects);
  const [trackFilter, setTrackFilter] = useState("all");

  const readyTracks = tracks.filter((tr) => tr.ready && projectIdeas.some((idea) => idea.track === tr.id));
  const list = projectIdeas.filter((idea) => trackFilter === "all" || idea.track === trackFilter);
  const readyCount = projectIdeas.filter((idea) => idea.prerequisites.every(has)).length;

  return (
    <div className="flex h-full min-w-0 flex-col">
      <TopBar title={t("projects.title")} back="home" replace />
      <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
        <div className="anim-page mx-auto w-full max-w-3xl space-y-5 px-5 pt-6 pb-12 md:px-8">
          <section className="card flex items-start gap-3.5 p-4">
            <span className="anim-float grid size-11 flex-none place-items-center rounded-xl border border-warn/40 bg-warn/12 text-warn">
              <Lightbulb size={22} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{t("projects.hero_title")}</p>
              <p className="mt-0.5 text-[14px] text-soft">{t("projects.hero_body", { ready: readyCount, total: projectIdeas.length })}</p>
            </div>
          </section>

          <div className="scroll-x -mx-5 px-5 md:mx-0 md:px-0">
            <button className="chip" aria-pressed={trackFilter === "all"} onClick={() => { playSfx("toggle"); setTrackFilter("all"); }}>{t("tracks.all")}</button>
            {readyTracks.map((tr) => (
              <button key={tr.id} className="chip" aria-pressed={trackFilter === tr.id} onClick={() => { playSfx("toggle"); setTrackFilter(tr.id); }}>{tr.name}</button>
            ))}
          </div>

          <ul className="anim-stagger space-y-4">
            {list.map((idea) => {
              const mastered = idea.prerequisites.filter(has);
              const missing = idea.prerequisites.filter((id) => !has(id));
              const isReady = missing.length === 0;
              const guidedState = idea.guidedProjectId ? savedProjects[idea.guidedProjectId] : undefined;
              const needed = idea.prerequisites.flatMap((id) => lessonById.get(id) ?? []);
              const groups = categories.map((c) => ({ ...c, needed: needed.filter((l) => categoryOf(l) === c) })).filter((g) => g.needed.length > 0);
              const trackName = tracks.find((tr) => tr.id === idea.track)?.name ?? idea.track;

              return (
                <li key={idea.id} className="card space-y-4 p-4" style={isReady ? { borderColor: "rgba(74,222,128,0.45)" } : undefined}>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="tag bg-raised text-soft">{trackName}</span>
                      <span className="tag bg-editor text-muted">{t(`level.${idea.level}`)}</span>
                      <span className="tabular text-[12px] text-muted">{idea.estimatedHours}</span>
                      {isReady && <span className="tag ml-auto bg-ok/15 text-ok">{t("projects.ready")}</span>}
                    </div>
                    <h2 className="mt-2 font-head text-[19px] font-semibold">{idea.title}</h2>
                    <p className="mt-1 text-[14.5px] text-soft">{idea.summary}</p>
                  </div>

                  {/* Kesiapan prasyarat */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-[13px]">
                      <span className="font-semibold text-soft">{t("projects.prereq_title")}</span>
                      <span className="tabular text-muted">{t("projects.prereq_count", { done: mastered.length, total: idea.prerequisites.length })}</span>
                    </div>
                    <Bar value={mastered.length} max={idea.prerequisites.length} label={idea.title} color={isReady ? "bg-ok" : "bg-warn"} />
                    <div className="space-y-1.5 pt-1">
                      {groups.map((group) => {
                        const got = group.needed.filter((l) => has(l.id)).length;
                        const all = got === group.needed.length;
                        return (
                          <details key={group.id} className="group overflow-hidden rounded-lg border border-raised bg-editor">
                            <summary onClick={() => playSfx("click")} className="flex min-h-12 cursor-pointer list-none items-center gap-2.5 px-3 py-2 [&::-webkit-details-marker]:hidden">
                              {all ? <Check size={16} className="flex-none text-ok" /> : <Circle size={15} className="flex-none text-warn" />}
                              <span className="min-w-0 flex-1">
                                <span className="block text-[14px] font-semibold">{group.name}</span>
                                <span className="line-clamp-2 text-[12.5px] text-muted group-open:hidden">{group.needed.map((l) => l.title).join(", ")}</span>
                              </span>
                              <span className={`tabular flex-none text-[12.5px] ${all ? "text-ok" : "text-muted"}`}>{got}/{group.needed.length}</span>
                              <ChevronDown size={16} className="flex-none text-muted transition-transform group-open:rotate-180" />
                            </summary>
                            <ul className="border-t border-raised">
                              {group.needed.map((lesson) => {
                                const ok = has(lesson.id);
                                return (
                                  <li key={lesson.id}>
                                    <button onClick={() => { playSfx("nav"); go(`lesson/${lesson.id}`); }} className="flex min-h-11 w-full items-center gap-2.5 px-3 py-2 text-left text-[13.5px]">
                                      {ok ? <Check size={16} className="flex-none text-ok" /> : <Circle size={15} className="flex-none text-warn" />}
                                      <span className={`min-w-0 flex-1 ${ok ? "text-soft" : "font-medium text-ink"}`}>{lesson.title}</span>
                                      <span className={`flex-none text-[12px] ${ok ? "text-ok" : "text-info"}`}>{t(ok ? "projects.mastered" : "projects.learn_first")}</span>
                                    </button>
                                  </li>
                                );
                              })}
                            </ul>
                          </details>
                        );
                      })}
                    </div>
                  </div>

                  {/* Fitur yang disarankan */}
                  <div>
                    <p className="mb-1.5 text-[13px] font-semibold text-muted">{t("projects.features_title")}</p>
                    <ul className="list-disc space-y-1 pl-5 text-[13.5px] text-soft">
                      {idea.features.map((feat) => (
                        <li key={feat}><Rich text={feat} /></li>
                      ))}
                    </ul>
                  </div>

                  {/* Tombol aksi cerdas */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {!isReady ? (
                      <button
                        className="btn btn-main w-full sm:w-auto"
                        onClick={() => { playSfx("nav"); go(`lesson/${missing[0]}`); }}
                      >
                        <span className="truncate">{t("projects.go_missing", { title: lessonById.get(missing[0])?.title ?? "" })}</span>
                        <ArrowRight size={16} className="flex-none" />
                      </button>
                    ) : idea.guidedProjectId ? (
                      <button
                        className="btn btn-main w-full sm:w-auto"
                        onClick={() => { playSfx("nav"); go(`project/${idea.guidedProjectId}`); }}
                      >
                        <span>{t(guidedState?.done ? "home.project_done" : guidedState ? "home.project_continue" : "projects.start_guided")}</span>
                        <ArrowRight size={16} className="flex-none" />
                      </button>
                    ) : (
                      <button
                        className="btn btn-side w-full sm:w-auto"
                        onClick={() => { playSfx("nav"); go("tools"); }}
                      >
                        <Wrench size={16} className="flex-none" />
                        <span>{t("projects.open_tools")}</span>
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
