import { invoke, isTauri } from "@tauri-apps/api/core";
import { save } from "@tauri-apps/plugin-dialog";
import { writeTextFile } from "@tauri-apps/plugin-fs";
import { cancel, isPermissionGranted, requestPermission, Schedule, sendNotification } from "@tauri-apps/plugin-notification";
import { openUrl } from "@tauri-apps/plugin-opener";
import { version } from "../../package.json";
import { t } from "./i18n";

export interface DeviceInfo {
  os: string;
  arch: string;
  bits: number;
  ramMb: number;
}
export const APP_VERSION = version;
export const REPO = "ReyhanItsMe/WithCodingPro";
const REMINDER_ID = 1900;

export async function deviceInfo(): Promise<DeviceInfo | null> {
  if (!isTauri()) return null;
  return invoke<DeviceInfo>("device_info").catch(() => null);
}

/** Meminta izin dari sistem. Mengembalikan true hanya jika benar-benar diberikan. */
export async function askNotification(): Promise<boolean> {
  if (!isTauri()) return false;
  try {
    return (await isPermissionGranted()) || (await requestPermission()) === "granted";
  } catch {
    return false;
  }
}

export const canSchedule = (): boolean => isTauri() && /android/i.test(navigator.userAgent);

export async function setReminder(on: boolean): Promise<boolean> {
  if (!canSchedule()) return false;
  try {
    if (!on) {
      await cancel([REMINDER_ID]);
      return true;
    }
    if (!(await askNotification())) return false;
    sendNotification({
      id: REMINDER_ID,
      title: t("reminder.title"),
      body: t("reminder.body"),
      schedule: Schedule.interval({ hour: 19, minute: 0 }),
    });
    return true;
  } catch {
    return false;
  }
}

/** Menyimpan lewat pemilih file sistem, jadi tidak perlu izin penyimpanan. */
export async function saveText(name: string, text: string): Promise<boolean> {
  if (isTauri()) {
    const path = await save({ defaultPath: name });
    if (!path) return false;
    await writeTextFile(path, text);
    return true;
  }
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
  Object.assign(document.createElement("a"), { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

export function openLink(url: string): void {
  if (isTauri()) void openUrl(url);
  else window.open(url, "_blank", "noopener");
}

export interface ProjectEntry { name: string; path: string; dir: boolean; size: number }
export interface StageFile { name: string; text: string }

export const pickProjectFolder = async (): Promise<string | null> =>
  isTauri() ? invoke<string | null>("project_pick") : null;
export const scanProject = async (dir: string): Promise<ProjectEntry[]> =>
  isTauri() ? invoke<ProjectEntry[]>("project_scan", { dir }).catch(() => []) : [];
export const readProjectText = async (path: string): Promise<string | null> =>
  isTauri() ? invoke<string>("project_read_text", { path }).catch(() => null) : null;
export const readProjectBytes = async (path: string): Promise<Uint8Array | null> =>
  isTauri() ? invoke<number[]>("project_read_bytes", { path }).then((b) => Uint8Array.from(b)).catch(() => null) : null;
export const writeProjectText = async (path: string, text: string): Promise<boolean> =>
  isTauri() ? invoke("project_write", { path, text }).then(() => true).catch(() => false) : false;
/** Menulis berkas proyek web bawaan ke folder cache aplikasi, lalu mengembalikannya sebagai root server. */
export const stageWebProject = async (files: StageFile[]): Promise<string | null> =>
  isTauri() ? invoke<string>("project_stage", { files }).catch(() => null) : null;
/** Menjalankan server statis lokal untuk satu folder proyek, mengembalikan URL keperluan. */
export const serveProject = async (dir: string, port: number): Promise<string | null> =>
  isTauri() ? invoke<string>("serve_project", { dir, port }).catch(() => null) : null;
/** Menyiapkan folder kerja WithCodingPro/sandbox dan mengembalikan jalurnya. */
export const initProjectRoot = async (): Promise<string | null> =>
  isTauri() ? invoke<string>("project_init").catch(() => null) : null;
export const makeProjectDir = async (parent: string, name: string): Promise<boolean> =>
  isTauri() ? invoke("project_mkdir", { parent, name }).then(() => true).catch(() => false) : false;
export const createProjectFile = async (parent: string, name: string, content: string): Promise<boolean> =>
  isTauri() ? invoke("project_create_file", { parent, name, content }).then(() => true).catch(() => false) : false;
export const stageProjectBytes = async (name: string, data: Uint8Array): Promise<boolean> =>
  isTauri() ? invoke("project_stage_bytes", { name, data: Array.from(data) }).then(() => true).catch(() => false) : false;

/** Versi dengan akhiran, misalnya `0.2.0-beta`, lebih lama daripada `0.2.0`. */
export function compareVersions(a: string, b: string): number {
  const parse = (v: string) => { const [core, ...rest] = v.replace(/^v/, "").split("-"); return { core: core.split(".").map(Number), tail: rest.join("-") }; };
  const [x, y] = [parse(a), parse(b)];
  for (let i = 0; i < 3; i++) if ((x.core[i] || 0) !== (y.core[i] || 0)) return (x.core[i] || 0) - (y.core[i] || 0);
  if (!x.tail || !y.tail) return Number(!x.tail) - Number(!y.tail);
  return x.tail.localeCompare(y.tail, "en", { numeric: true });
}
