import { t } from "../../src/lib/i18n";
import type { Track } from "../../src/lib/types";

export const tracks: Track[] = [
  { id: "web", name: t("track.web.name"), about: t("track.web.about"), ready: true },
  { id: "frontend", name: t("track.frontend.name"), about: t("track.frontend.about"), ready: true },
  { id: "backend", name: t("track.backend.name"), about: t("track.backend.about"), ready: true },
  { id: "app", name: t("track.app.name"), about: t("track.app.about"), ready: false },
  { id: "fullstack", name: t("track.fullstack.name"), about: t("track.fullstack.about"), ready: false },
  { id: "ai", name: t("track.ai.name"), about: t("track.ai.about"), ready: false },
  { id: "systems", name: t("track.systems.name"), about: t("track.systems.about"), ready: false },
  { id: "devops", name: t("track.devops.name"), about: t("track.devops.about"), ready: false },
  { id: "gamedev", name: t("track.gamedev.name"), about: t("track.gamedev.about"), ready: false },
  { id: "security", name: t("track.security.name"), about: t("track.security.about"), ready: false },
];
