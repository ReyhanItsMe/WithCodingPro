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

/** Versi dengan akhiran, misalnya `0.2.0-beta`, lebih lama daripada `0.2.0`. */
export function compareVersions(a: string, b: string): number {
  const parse = (v: string) => { const [core, ...rest] = v.replace(/^v/, "").split("-"); return { core: core.split(".").map(Number), tail: rest.join("-") }; };
  const [x, y] = [parse(a), parse(b)];
  for (let i = 0; i < 3; i++) if ((x.core[i] || 0) !== (y.core[i] || 0)) return (x.core[i] || 0) - (y.core[i] || 0);
  if (!x.tail || !y.tail) return Number(!x.tail) - Number(!y.tail);
  return x.tail.localeCompare(y.tail, "en", { numeric: true });
}
