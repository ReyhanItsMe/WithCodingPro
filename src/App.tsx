import { Award, BookOpen, Home, Play, Settings, User } from "lucide-react";
import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { t } from "./lib/i18n";
import { go, useRoute } from "./lib/router";
import { useStore } from "./lib/store";
import { HomeScreen } from "./screens/Home";
import { LessonScreen, TracksScreen } from "./screens/Learn";
import { Onboarding } from "./screens/Onboarding";
import { ProfileScreen, SettingsScreen } from "./screens/Me";

const PracticeScreen = lazy(() => import("./screens/Practice").then((m) => ({ default: m.PracticeScreen })));
const ProjectScreen = lazy(() => import("./screens/Practice").then((m) => ({ default: m.ProjectScreen })));
const SandboxScreen = lazy(() => import("./screens/Practice").then((m) => ({ default: m.SandboxScreen })));

const NAV = [["home", Home], ["tracks", BookOpen], ["sandbox", Play], ["profile", User], ["settings", Settings]] as const;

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
  useEffect(() => {
    const added = Object.keys(badges).filter((id) => !seen.current.includes(id));
    seen.current = Object.keys(badges);
    if (added.length === 0) return;
    setFresh(added);
    const timer = setTimeout(() => setFresh([]), 4000);
    return () => clearTimeout(timer);
  }, [badges]);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-4 top-16 z-20 mx-auto max-w-sm">
      {fresh.length > 0 && (
        <div className="flex items-center gap-3 rounded-xl border border-warn bg-surface p-4">
          <Award className="flex-none text-warn" />
          <div><p className="text-[13px] text-muted">{t("badge_new")}</p><p className="font-semibold">{fresh.map((id) => t(`badge.${id}.name`)).join(", ")}</p></div>
        </div>
      )}
    </div>
  );
}

function useStudyTimer(active: boolean) {
  const addMinute = useStore((s) => s.addMinute);
  useEffect(() => {
    if (!active) return;
    let seconds = 0;
    const timer = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      seconds += 10;
      if (seconds % 60 === 0) addMinute();
    }, 10_000);
    return () => clearInterval(timer);
  }, [active, addMinute]);
}

export function App() {
  const [screen = "home", id = ""] = useRoute();
  const onboarded = useStore((s) => s.onboarded);
  const main = useRef<HTMLElement>(null);
  useStudyTimer(onboarded && ["lesson", "practice", "project", "sandbox"].includes(screen));
  useEffect(() => { main.current?.scrollTo(0, 0); }, [screen, id]);

  if (!onboarded) return <Onboarding />;
  const view = () => {
    switch (screen) {
      case "home": return <HomeScreen />;
      case "tracks": return <TracksScreen />;
      case "lesson": return <LessonScreen key={id} id={id} />;
      case "practice": return <PracticeScreen key={id} id={id} />;
      case "project": return <ProjectScreen key={id} id={id} />;
      case "sandbox": return <SandboxScreen />;
      case "profile": return <ProfileScreen />;
      case "settings": return <SettingsScreen />;
      default: return <NotFound />;
    }
  };
  // Layar belajar memakai ruang penuh di HP.
  const focus = ["lesson", "practice", "project"].includes(screen);
  return (
    <div className="flex h-full flex-col md:flex-row">
      <main ref={main} className="min-h-0 min-w-0 flex-1 overflow-y-auto md:order-2">
        <Boundary key={`${screen}/${id}`}><Suspense fallback={null}>{view()}</Suspense></Boundary>
      </main>
      <nav className={`${focus ? "hidden md:flex" : "flex"} flex-none border-t border-raised bg-surface md:w-56 md:flex-col md:gap-1 md:border-t-0 md:border-r md:p-3`}>
        <p className="hidden px-3 py-4 font-head text-lg font-bold md:block">WithCodingPro</p>
        {NAV.map(([name, Icon]) => {
          const on = screen === name || (name === "tracks" && focus);
          return (
            <a key={name} href={`#/${name}`} aria-current={on ? "page" : undefined}
              className={`flex min-h-15 flex-1 flex-col items-center justify-center gap-1 text-[12px] font-medium md:min-h-11 md:flex-none md:flex-row md:justify-start md:gap-3 md:rounded-lg md:px-3 md:text-[14px] ${on ? "text-ink md:bg-raised" : "text-muted"}`}>
              <Icon size={21} strokeWidth={on ? 2.4 : 1.8} />{t(`nav.${name}`)}
            </a>
          );
        })}
      </nav>
      <BadgeToast />
    </div>
  );
}

export const NotFound = () => (
  <div className="p-6">
    <p className="mb-4">{t("common.not_found")}</p>
    <button className="btn btn-main" onClick={() => go("home", true)}>{t("common.go_home")}</button>
  </div>
);
