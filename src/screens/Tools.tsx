import { ExternalLink, Laptop, Smartphone, Wrench } from "lucide-react";
import { useState } from "react";
import { tools } from "../../content";
import { Rich, TopBar } from "../components/ui";
import { t } from "../lib/i18n";
import { openLink } from "../lib/native";
import { playSfx } from "../lib/sfx";
import type { ToolCategory, ToolSourceKind } from "../lib/types";

const SOURCE_STYLE: Record<ToolSourceKind, string> = {
  playstore: "border-ok/40 text-ok bg-ok/10",
  fdroid: "border-info/40 text-info bg-info/10",
  github: "border-line text-soft bg-raised",
  official: "border-warn/40 text-warn bg-warn/10",
};

const CAT_LABEL: Record<ToolCategory, string> = {
  editor: "Editor Kode",
  terminal: "Terminal",
  files: "File Manager",
  git: "Git & VCS",
  runtime: "Runtime",
  api: "API Tester",
  notes: "Catatan",
};

export function ToolsScreen() {
  const [device, setDevice] = useState<"all" | "mobile" | "desktop" | "both">("all");
  const list = tools.filter((tool) => device === "all" || tool.device === device || (device !== "both" && tool.device === "both"));

  return (
    <div className="flex h-full min-w-0 flex-col">
      <TopBar title={t("tools.title")} back="home" replace />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="anim-page mx-auto w-full max-w-3xl space-y-5 px-5 pt-6 pb-12 md:px-8">
          <div className="flex items-start gap-3">
            <span className="grid size-11 flex-none place-items-center rounded-xl border border-raised bg-surface text-info">
              <Wrench size={21} />
            </span>
            <div>
              <p className="text-[15px] text-soft">{t("tools.intro")}</p>
              <p className="mt-1 text-[13px] text-muted">{t("tools.verified")}</p>
            </div>
          </div>

          <div className="scroll-x -mx-5 px-5 md:mx-0 md:px-0">
            {(["all", "mobile", "desktop", "both"] as const).map((d) => (
              <button key={d} className="chip" aria-pressed={device === d} onClick={() => { playSfx("toggle"); setDevice(d); }}>
                {t(`tools.filter_${d}`)}
              </button>
            ))}
          </div>

          <ul className="anim-stagger space-y-4">
            {list.map((tool) => (
              <li key={tool.id} className="card space-y-3 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-head text-[18px] font-semibold">{tool.name}</h2>
                      <span className="tag bg-raised text-soft">{CAT_LABEL[tool.category]}</span>
                    </div>
                    <p className="tabular mt-1 text-[12.5px] text-muted">
                      {t("tools.latest", { version: tool.latestVersion, date: tool.checkedAt })}
                    </p>
                  </div>
                  <span className="inline-flex flex-none items-center gap-1.5 rounded-full border border-raised bg-editor px-2.5 py-1 text-[12px] text-soft">
                    {tool.device === "mobile" && <><Smartphone size={13} /> HP</>}
                    {tool.device === "desktop" && <><Laptop size={13} /> Desktop</>}
                    {tool.device === "both" && <><Smartphone size={13} /><Laptop size={13} /> Keduanya</>}
                  </span>
                </div>

                <p className="text-[14.5px] leading-relaxed text-ink"><Rich text={tool.summary} /></p>
                <p className="text-[13.5px] text-soft"><strong className="font-semibold text-ink">{t("tools.why")}:</strong> <Rich text={tool.why} /></p>
                {tool.note && <p className="rounded-lg bg-editor px-3 py-2 text-[13px] text-muted"><Rich text={tool.note} /></p>}

                <div className="flex flex-wrap gap-2 pt-1">
                  {tool.sources.map((src) => (
                    <button
                      key={src.url}
                      onClick={() => { playSfx("click"); openLink(src.url); }}
                      className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg border px-3 text-[13px] font-semibold ${SOURCE_STYLE[src.kind]}`}
                    >
                      {src.label}
                      <ExternalLink size={13} />
                    </button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
