import { Award, BookOpen, ChevronDown, ChevronUp, Home, Play, Settings, User } from "lucide-react";
import { Component, lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Loading } from "./components/ui";
import { UpdatePrompt } from "./components/UpdateSheet";
import { CategoryCelebration, DailyMascot } from "./components/Mascot";
import { t } from "./lib/i18n";
import { motionOn } from "./lib/motion";
import { go, initBack, useRoute } from "./lib/router";
import { cameFrom, keepScroll, keptScroll, visit } from "./lib/scroll";
import { categories, exerciseById, lessons } from "../content";
import { categoryOf } from "./lib/filters";
import { playSfx } from "./lib/sfx";
import { useStore } from "./lib/store";
import { CategoryScreen } from "./screens/Category";
import { HomeScreen } from "./screens/Home";
import { LessonScreen, TracksScreen } from "./screens/Learn";
import { Onboarding } from "./screens/Onboarding";
import { ProfileScreen, SettingsScreen } from "./screens/Me";

const PracticeScreen = lazy(() => import("./screens/Practice").then((m) => ({ default: m.PracticeScreen })));
const ProjectScreen = lazy(() => import("./screens/Practice").then((m) => ({ default: m.ProjectScreen })));
const SandboxScreen = lazy(() => import("./screens/Practice").then((m) => ({ default: m.SandboxScreen })));
const SkipTestScreen = lazy(() => import("./screens/SkipTest").then((m) => ({ default: m.SkipTestScreen })));
const FilterScreen = lazy(() => import("./screens/Filter").then((m) => ({ default: m.FilterScreen })));
const AchievementsScreen = lazy(() => import("./screens/Achievements").then((m) => ({ default: m.AchievementsScreen })));
const ToolsScreen = lazy(() => import("./screens/Tools").then((m) => ({ default: m.ToolsScreen })));
const ProjectsScreen = lazy(() => import("./screens/Projects").then((m) => ({ default: m.ProjectsScreen })));
const MusicScreen = lazy(() => import("./screens/Music").then((m) => ({ default: m.MusicScreen })));
const StreakScreen = lazy(() => import("./screens/Streak").then((m) => ({ default: m.StreakScreen })));
const LevelsScreen = lazy(() => import("./screens/Levels").then((m) => ({ default: m.LevelsScreen })));
const StatsScreen = lazy(() => import("./screens/Stats").then((m) => ({ default: m.StatsScreen })));
const SavedScreen = lazy(() => import("./screens/Saved").then((m) => ({ default: m.SavedScreen })));
const ProfileEditScreen = lazy(() => import("./screens/ProfileEdit").then((m) => ({ default: m.ProfileEditScreen })));

const NAV = [["home", Home], ["tracks", BookOpen], ["sandbox", Play], ["profile", User], ["settings", Settings]] as const;

/** Halaman induk menurut letak layar di aplikasi. Tombol back hardware mengikuti ini, bukan riwayat kunjungan. */
function backTargetFor(route: string): string | null {
  const [screen, id] = route.split("/");
  switch (screen) {
    case "practice": {
      const lesson = exerciseById.get(id)?.lesson;
      return lesson ? `lesson/${lesson.id}` : "tracks";
    }
    case "lesson": {
      const lesson = lessons.find((l) => l.id === id);
      const cat = lesson && categoryOf(lesson);
      return cat ? `category/${cat.id}` : "tracks";
    }
    case "category": return "tracks";
    case "test": return categories.some((c) => c.id === id) ? `category/${id}` : "tracks";
    case "filter":
    case "saved": return "tracks";
    case "project": return "projects";
    case "profile": return id === "edit" ? "profile" : "home";
    case "achievements":
    case "levels": return "profile";
    case "stats": return cameFrom() === "home" ? "home" : "profile";
    case "music": return "settings";
    case "home":
    case "": return null;
    default: return "home";
  }
}

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="p-6">
        <p className="mb-4">{t("common.crash")}</p>
        <button className="btn btn-main" onClick={() => { go("home"); window.location.reload(); }}>{t("common.reload")}</button>
      </div>
    );
  }
}

function BadgeToast() {
  const badges = useStore((s) => s.badges);
  const seen = useRef(Object.keys(badges));
  const [fresh, setFresh] = useState<string[]>([]);
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    const added = Object.keys(badges).filter((id) => !seen.current.includes(id));
    seen.current = Object.keys(badges);
    if (added.length === 0) return;
    playSfx("achievement");
    setLeaving(false);
    setFresh(added);
    const fade = setTimeout(() => setLeaving(true), 4300);
    const timer = setTimeout(() => setFresh([]), 4500);
    return () => { clearTimeout(fade); clearTimeout(timer); };
  }, [badges]);
  return (
    <div aria-live="polite" className="fixed inset-x-4 top-16 z-20 mx-auto max-w-sm pointer-events-none">
      {fresh.length > 0 && (
        <button
          onClick={() => { setFresh([]); playSfx("nav"); go(fresh.length > 2 ? "achievements" : `achievements/${fresh[0]}`); }}
          className={`${leaving ? "anim-toast-out" : "anim-toast"} pointer-events-auto flex w-full items-center gap-3 rounded-xl border border-warn bg-surface p-4 text-left`}
        >
          <Award className="anim-pop flex-none text-warn" />
          <div className="min-w-0 flex-1">
            <p className="text-[13px] text-muted">{t("badge_new")}</p>
            <p className="truncate font-semibold">{fresh.length > 2 ? t("badge_many", { n: fresh.length }) : fresh.map((id) => t(`badge.${id}.name`)).join(", ")}</p>
          </div>
        </button>
      )}
    </div>
  );
}

function useStudyTimer(active: boolean) {
  const addMinute = useStore((s) => s.addMinute);
  // Detik yang belum genap semenit ikut dibawa saat berpindah layar.
  const seconds = useRef(0);
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      seconds.current += 10;
      if (seconds.current % 60 === 0) addMinute();
    }, 10_000);
    return () => clearInterval(timer);
  }, [active, addMinute]);
}

export function App() {
  const [screen = "home", id = "", part] = useRoute();
  const onboarded = useStore((s) => s.onboarded);
  const animations = useStore((s) => s.animations);
  const [dailyBusy, setDailyBusy] = useState(false);
  const main = useRef<HTMLElement>(null);
  const [navHidden, setNavHidden] = useState(() => localStorage.getItem("withcodingpro-nav") === "hidden");
  const toggleNav = (hidden: boolean) => { playSfx("click"); setNavHidden(hidden); localStorage.setItem("withcodingpro-nav", hidden ? "hidden" : "show"); };

  useEffect(() => {
    document.documentElement.dataset.animations = animations ? "on" : "off";
  }, [animations]);

  useEffect(() => {
    initBack(backTargetFor);
  }, []);

  useStudyTimer(onboarded && ["lesson", "practice", "test", "project", "sandbox"].includes(screen));
  // Tab utama membuka lagi di posisi terakhir. Layar lain selalu mulai dari atas.
  const route = `${screen}/${id}`;
  const tab = NAV.some(([name]) => name === screen) && !id;
  visit(route);
  useLayoutEffect(() => { if (main.current) main.current.scrollTop = tab ? keptScroll(route).top : 0; }, [route, tab]);

  if (!onboarded) return <Onboarding />;
  const view = () => {
    switch (screen) {
      case "home": return <HomeScreen />;
      case "tracks": return <TracksScreen />;
      case "category": return <CategoryScreen key={id} id={id} />;
      case "filter": return <FilterScreen />;
      case "lesson": return <LessonScreen key={id} id={id} />;
      case "practice": return <PracticeScreen key={id} id={id} />;
      case "test": return <SkipTestScreen key={`${id}/${part}`} id={id} chapter={part} />;
      case "projects": return <ProjectsScreen />;
      case "project": return <ProjectScreen key={id} id={id} />;
      case "sandbox": return <SandboxScreen />;
      case "tools": return <ToolsScreen />;
      case "music": return <MusicScreen />;
      case "profile": return id === "edit" ? <ProfileEditScreen /> : <ProfileScreen />;
      case "achievements": return <AchievementsScreen selectedId={id} />;
      case "streak": return <StreakScreen />;
      case "levels": return <LevelsScreen />;
      case "stats": return <StatsScreen />;
      case "saved": return <SavedScreen />;
      case "settings": return <SettingsScreen />;
      default: return <NotFound />;
    }
  };
  // Layar belajar & halaman sub memakai ruang penuh di HP.
  const focus = ["category", "streak", "stats", "levels", "saved", "lesson", "practice", "test", "project", "filter", "achievements", "tools", "projects", "music"].includes(screen) || (screen === "profile" && id === "edit");
  return (
    <div className="flex h-full flex-col md:flex-row">
      <main ref={main} onScroll={(e) => { if (tab && e.target === e.currentTarget) keepScroll(route, e.currentTarget); }} className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden md:order-2">
        <Boundary key={`${screen}/${id}`}><Suspense fallback={<Loading />}>{view()}</Suspense></Boundary>
      </main>
      <nav className={`${focus || navHidden ? "hidden md:flex" : "flex"} flex-none border-t border-raised bg-surface md:w-56 md:flex-col md:gap-1 md:border-t-0 md:border-r md:p-3`}>
        <p className="hidden px-3 py-4 font-head text-lg font-bold md:block">WithCodingPro</p>
        {NAV.map(([name, Icon]) => {
          const on =
            screen === name ||
            (name === "tracks" && ["category", "lesson", "practice", "test", "filter", "saved"].includes(screen)) ||
            (name === "profile" && ["achievements", "levels", "stats"].includes(screen)) ||
            (name === "settings" && screen === "music") ||
            (name === "home" && ["projects", "project", "tools", "streak"].includes(screen));
          return (
            <a key={name} href={`#/${name}`} aria-current={on ? "page" : undefined} onClick={() => { playSfx("nav"); if (screen === name && !id) main.current?.scrollTo({ top: 0, behavior: motionOn() ? "smooth" : "auto" }); }}
              className={`nav-item flex min-h-15 flex-1 flex-col items-center justify-center gap-1 text-[12px] font-medium md:min-h-11 md:flex-none md:flex-row md:justify-start md:gap-3 md:rounded-lg md:px-3 md:text-[14px] ${on ? "text-ink md:bg-raised" : "text-muted"}`}>
              <Icon key={String(on)} size={21} strokeWidth={on ? 2.4 : 1.8} className={on ? "anim-pop" : ""} />{t(`nav.${name}`)}
            </a>
          );
        })}
        <button className="icon-btn flex flex-none items-center justify-center self-center md:hidden" aria-label={t("nav.hide")} onClick={() => toggleNav(true)}><ChevronDown size={18} /></button>
      </nav>
      {navHidden && <button className="flex flex-none items-center justify-center border-t border-raised bg-surface py-1 text-muted md:hidden" aria-label={t("nav.show")} onClick={() => toggleNav(false)}><ChevronUp size={16} /></button>}
      <BadgeToast />
      <UpdatePrompt calm={NAV.some(([path]) => path === screen) && screen !== "sandbox" && !dailyBusy} />
      <CategoryCelebration />
      <DailyMascot onVisibility={setDailyBusy} />
    </div>
  );
}

export const NotFound = () => (
  <div className="p-6">
    <p className="mb-4">{t("common.not_found")}</p>
    <button className="btn btn-main" onClick={() => go("home", true)}>{t("common.go_home")}</button>
  </div>
);
