import { ArrowLeft, Bell, FolderOpen, Monitor, Smartphone, TabletSmartphone, Wifi } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { lessons, tracks } from "../../content";
import { Choice, CodeText } from "../components/ui";
import { t } from "../lib/i18n";
import { askNotification, deviceInfo, type DeviceInfo } from "../lib/native";
import { go } from "../lib/router";
import { dayKey } from "../lib/progress";
import { useStore } from "../lib/store";
import type { DeviceMode } from "../lib/types";

const TOTAL = 5;
const OS: Record<string, string> = { android: "Android", windows: "Windows", linux: "Linux", macos: "macOS", ios: "iOS" };

function Permission({ icon, name, why, children }: { icon: ReactNode; name: string; why: string; children: ReactNode }) {
  return (
    <li className="flex gap-4 border-b border-raised py-5 last:border-0">
      <span className="mt-0.5 text-soft">{icon}</span>
      <div className="flex-1">
        <p className="font-semibold">{name}</p>
        <p className="mb-2 text-[14px] leading-relaxed text-soft">{why}</p>
        {children}
      </div>
    </li>
  );
}

function Permissions() {
  const [notif, setNotif] = useState<boolean | null>(null);
  return (
    <>
      <ul className="anim-stagger">
        <Permission icon={<Bell size={21} />} name={t("onb.notif")} why={t("onb.notif_why")}>
          <div aria-live="polite">
            {notif === null
              ? <button className="btn btn-side min-h-11!" onClick={() => void askNotification().then(setNotif)}>{t("onb.notif_ask")}</button>
              : <p className={`text-[13px] ${notif ? "text-ok" : "text-warn"}`}>{t(notif ? "onb.notif_on" : "onb.notif_off")}</p>}
          </div>
        </Permission>
        <Permission icon={<Wifi size={21} />} name={t("onb.net")} why={t("onb.net_why")}><p className="text-[13px] text-muted">{t("onb.net_state")}</p></Permission>
        <Permission icon={<FolderOpen size={21} />} name={t("onb.file")} why={t("onb.file_why")}><p className="text-[13px] text-muted">{t("onb.file_state")}</p></Permission>
      </ul>
      <p className="mt-3 text-[13px] text-muted">{t("onb.never")}</p>
    </>
  );
}

/** Pengenalan berupa satu perbaikan sungguhan, bukan slide. */
function Intro() {
  const [fixed, setFixed] = useState(false);
  const op = fixed ? "<=" : "<";
  return (
    <>
      <div className="overflow-hidden rounded-xl border border-raised bg-editor font-mono text-[14px]">
        <pre className="no-liga overflow-x-auto p-4 leading-[2.6]">
          <CodeText lang="javascript" code="for (let i = 1; i " />
          <button onClick={() => setFixed(!fixed)} aria-label={t("onb.intro_tap", { op })}
            className={`mx-1 inline-grid h-11 min-w-12 place-items-center rounded-lg border px-2 align-middle text-[17px] font-medium ${fixed ? "border-ok bg-ok/12 text-ok" : "border-danger bg-danger/14 text-danger"}`}>{op}</button>
          <span className="tk-number">5</span><CodeText lang="javascript" code={"; i++) {\n  console.log(i);\n}"} />
        </pre>
        <div className="border-t border-raised bg-surface px-4 py-3" aria-live="polite">
          <p className="font-sans text-[12px] text-muted">{t("onb.intro_out")}</p>
          <p className="tabular text-[16px]">1 2 3 4 {fixed && <span className="anim-pop inline-block text-ok">5</span>}</p>
        </div>
      </div>
      <p className="mt-4 min-h-20 text-soft">{fixed && <span className="anim-rise block">{t("onb.intro_ok")}</span>}</p>
    </>
  );
}

export function Onboarding() {
  const store = useStore();
  const [step, setStep] = useState(0);
  const [info, setInfo] = useState<DeviceInfo | null>(null);
  useEffect(() => {
    void deviceInfo().then((device) => {
      setInfo(device);
      if (device && !["android", "ios"].includes(device.os)) useStore.getState().set({ device: "desktop" });
    });
  }, []);

  const finish = () => {
    store.set({ onboarded: true, joined: store.joined || dayKey(), name: store.name.trim() });
    go("home", true);
  };
  const toggle = (id: string) => store.set({ tracks: store.tracks.includes(id) ? store.tracks.filter((x) => x !== id) : [...store.tracks, id] });
  const devices: [DeviceMode, typeof Smartphone][] = [["mobile", Smartphone], ["desktop", Monitor], ["both", TabletSmartphone]];
  const steps: { title: string; body?: string; view: ReactNode }[] = [
    { title: t("onb.perm_title"), body: t("onb.perm_body"), view: <Permissions /> },
    { title: t("onb.intro_title"), body: t("onb.intro_body"), view: <Intro /> },
    {
      title: t("onb.device_title"),
      body: info && info.ramMb > 0 ? t("onb.device_found", { os: OS[info.os] ?? info.os, bits: info.bits, ram: (info.ramMb / 1024).toFixed(1) }) : undefined,
      view: <div className="anim-stagger grid gap-3">{devices.map(([id, Icon]) => (
        <Choice key={id} on={store.device === id} onClick={() => store.set({ device: id })} title={t(`onb.${id}`)} body={t(`onb.${id}_tip`)}><Icon size={22} className="flex-none text-soft" /></Choice>
      ))}</div>,
    },
    {
      title: t("onb.track_title"), body: t("onb.track_body"),
      view: <div className="anim-stagger grid gap-3">{tracks.filter((x) => x.ready).map((track) => (
        <Choice key={track.id} on={store.tracks.includes(track.id)} onClick={() => toggle(track.id)} title={track.name}
          body={`${track.about} ${t("common.minutes", { n: lessons.filter((l) => l.track === track.id).reduce((sum, l) => sum + l.minutes, 0) })}.`} />
      ))}</div>,
    },
    {
      title: t("onb.profile_title"),
      view: (
        <form onSubmit={(e) => { e.preventDefault(); finish(); }}>
          <label className="mb-2 block font-semibold" htmlFor="name">{t("onb.name")}</label>
          <input id="name" className="field mb-7" maxLength={24} autoComplete="nickname" placeholder={t("onb.name_ph")} value={store.name} onChange={(e) => store.set({ name: e.target.value })} />
          <p className="mb-2 font-semibold">{t("onb.goal")}</p>
          <div className="grid grid-cols-2 gap-3">
            {[5, 15, 30, 60].map((n) => <button type="button" key={n} aria-pressed={store.goal === n} className="chip rounded-lg!" onClick={() => store.set({ goal: n })}>{t("common.minutes", { n })}</button>)}
          </div>
        </form>
      ),
    },
  ];
  const last = step === TOTAL - 1;
  const current = steps[step];
  return (
    <div className="mx-auto flex h-full max-w-lg flex-col">
      <header className="flex min-h-14 flex-none items-center px-2">
        {step > 0 ? <button className="icon-btn" aria-label={t("common.back")} onClick={() => setStep(step - 1)}><ArrowLeft size={21} /></button> : <span className="size-11" />}
        <div role="progressbar" aria-label={t("onb.step", { n: step + 1, total: TOTAL })} aria-valuemin={1} aria-valuemax={TOTAL} aria-valuenow={step + 1} className="flex flex-1 justify-center gap-1.5">
          {steps.map((_, i) => <span key={i} className={`h-1 rounded-full transition-all duration-300 ${i === step ? "w-10" : "w-5"} ${i <= step ? "bg-ink" : "bg-raised"}`} />)}
        </div>
        <span className="size-11" />
      </header>
      <main key={step} className="anim-step min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-5 pt-5 pb-6">
        <h1 className="text-[26px] leading-tight font-bold">{current.title}</h1>
        {current.body && <p className="mt-2 text-soft">{current.body}</p>}
        <div className="mt-6">{current.view}</div>
      </main>
      <footer className="flex-none border-t border-raised p-4">
        <button className="btn btn-main w-full" disabled={step === 3 && store.tracks.length === 0} onClick={last ? finish : () => setStep(step + 1)}>{t(last ? "onb.start" : "common.next")}</button>
      </footer>
    </div>
  );
}
