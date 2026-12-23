import { useState, type FormEvent } from "react";
import { DateField } from "../components/Select";
import { TopBar } from "../components/ui";
import { t } from "../lib/i18n";
import { go } from "../lib/router";
import { playSfx } from "../lib/sfx";
import { PROFILE_FIELDS, useStore, type Profile } from "../lib/store";

const LIMIT: Record<keyof Profile, number> = { bio: 200, dream: 60, birthday: 10, city: 60, job: 60, school: 80, hobby: 100, contact: 100 };

export function ProfileEditScreen() {
  const s = useStore();
  const [name, setName] = useState(s.name);
  const [profile, setProfile] = useState(s.profile);
  const save = (event: FormEvent) => {
    event.preventDefault();
    const clean = Object.fromEntries(PROFILE_FIELDS.map((k) => [k, profile[k].trim()])) as unknown as Profile;
    s.set({ name: name.trim(), profile: clean });
    playSfx("success");
    go("profile", true);
  };
  return (
    <form className="flex h-full min-w-0 flex-col" onSubmit={save}>
      <TopBar title={t("profile.edit")} back="profile" replace />
      <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
        <div className="anim-stagger mx-auto w-full max-w-3xl space-y-5 px-5 pt-6 pb-10 md:px-8">
          <p className="text-[14px] text-soft">{t("profile.optional")}</p>
          <label className="block"><span className="mb-1.5 block font-semibold">{t("profile.field.name")}</span>
            <input className="field" maxLength={24} autoComplete="nickname" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          {PROFILE_FIELDS.map((key) => {
            const common = { value: profile[key], maxLength: LIMIT[key], onChange: (e: { target: { value: string } }) => setProfile({ ...profile, [key]: e.target.value }) };
            if (key === "birthday") return (
              <div key={key}><span className="mb-1.5 block font-semibold">{t("profile.field.birthday")}</span>
                <DateField value={profile.birthday} onChange={(birthday) => setProfile({ ...profile, birthday })} />
              </div>
            );
            return (
              <label key={key} className="block"><span className="mb-1.5 block font-semibold">{t(`profile.field.${key}`)}</span>
                {key === "bio"
                  ? <textarea className="field py-3" rows={3} placeholder={t("profile.ph.bio")} {...common} />
                  : <input className="field" type="text" placeholder={t(`profile.ph.${key}`)} {...common} />}
              </label>
            );
          })}
        </div>
      </div>
      <footer className="flex-none border-t border-raised bg-canvas p-3"><button className="btn btn-main w-full">{t("profile.save")}</button></footer>
    </form>
  );
}
