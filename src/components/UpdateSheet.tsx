import { Download } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { t } from "../lib/i18n";
import { openLink } from "../lib/native";
import { playSfx } from "../lib/sfx";
import { useStore } from "../lib/store";
import { checkUpdate, postpone, postponed, takeWhatsNew, type Update, type VersionNotes } from "../lib/update";
import { Sheet } from "./Select";
import { Rich } from "./ui";

function Notes({ notes }: { notes: VersionNotes[] }) {
  return (
    <div className="max-h-[52dvh] space-y-6 overflow-y-auto px-5 pt-1 pb-5">
      {notes.length === 0 && <p className="text-soft">{t("update.no_notes")}</p>}
      {notes.map((v) => (
        <section key={v.version} className="space-y-4">
          {notes.length > 1 && <h3 className="tabular border-b border-line pb-1.5 text-[15px] font-semibold">{v.version}</h3>}
          {v.groups.map((g, i) => (
            <div key={i}>
              {g.title && <h4 className="mb-1.5 font-semibold">{g.title}</h4>}
              <ul className="list-disc space-y-1.5 pl-5 text-[14.5px] text-soft marker:text-muted">{g.items.map((x, n) => <li key={n} className="break-words"><Rich text={x} /></li>)}</ul>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}

export function UpdateSheet({ update, open, onClose }: { update: Update | null; open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} title={t("update.title", { version: update?.version ?? "" })} onClose={onClose}>
      {update && <Notes notes={update.notes} />}
      <div className="border-t border-raised p-4">
        <div className="flex gap-2">
          <button className="btn btn-side flex-1" onClick={() => { playSfx("click"); onClose(); }}>{t("update.later")}</button>
          <button className="btn btn-main flex-1" onClick={() => { playSfx("nav"); if (update) openLink(update.url); onClose(); }}><Download size={17} />{t("update.get")}</button>
        </div>
        <p className="mt-3 text-[13px] text-muted">{t("update.keep")}</p>
      </div>
    </Sheet>
  );
}

/** Catatan versi baru setelah memperbarui, lalu tawaran versi berikutnya. Hanya muncul di layar utama, tidak di tengah belajar. */
export function UpdatePrompt({ calm }: { calm: boolean }) {
  const auto = useStore((s) => s.autoUpdate);
  const onboarded = useStore((s) => s.onboarded);
  const first = useRef(onboarded);
  const [fresh, setFresh] = useState<VersionNotes | null>(null);
  const [update, setUpdate] = useState<Update | null>(null);
  const [closed, setClosed] = useState({ fresh: false, update: false });
  useEffect(() => { const notes = takeWhatsNew(first.current); if (notes) setFresh(notes); }, []);
  useEffect(() => {
    if (!auto || !onboarded) return;
    let state: "idle" | "busy" | "done" = "idle";
    let gone = false;
    const look = () => {
      if (state !== "idle" || !navigator.onLine) return;
      state = "busy";
      // Gagal berarti tidak ada internet atau GitHub sibuk. Dicoba lagi saat tersambung, tanpa mengganggu.
      checkUpdate().then((found) => { state = "done"; if (!gone && found && !postponed(found.version)) setUpdate(found); }, () => { state = "idle"; });
    };
    look();
    window.addEventListener("online", look);
    return () => { gone = true; window.removeEventListener("online", look); };
  }, [auto, onboarded]);
  const showFresh = calm && fresh !== null && !closed.fresh;
  const close = () => { if (update) postpone(update.version); setClosed((c) => ({ ...c, update: true })); };
  return (
    <>
      <Sheet open={showFresh} title={t("update.fresh", { version: fresh?.version ?? "" })} onClose={() => setClosed((c) => ({ ...c, fresh: true }))}>
        {fresh && <Notes notes={[fresh]} />}
        <div className="border-t border-raised p-4"><button className="btn btn-main w-full" onClick={() => { playSfx("click"); setClosed((c) => ({ ...c, fresh: true })); }}>{t("update.ok")}</button></div>
      </Sheet>
      <UpdateSheet update={update} open={calm && update !== null && !closed.update && (fresh === null || closed.fresh)} onClose={close} />
    </>
  );
}
