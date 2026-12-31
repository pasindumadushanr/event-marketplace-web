import { useState } from "react";
import "./options.css";
export const initialOptions = {
  privacy: "private",
  plan: "Starter",
  theme: "ivory",
  font: "script",
  language: "en",
  names: "optional",
  photos: true,
  videos: true,
  wishes: true,
  downloads: false,
  branding: true,
  slideshow: false,
  paused: false,
  opens: "",
  closes: "",
  thanks: "",
  cover: "",
  layout: 0,
  template: "classic",
};
export type Options = typeof initialOptions;
export const capacity: Record<string, number> = {
  Starter: 100,
  Plus: 500,
  Premium: 1800,
};
export type Change = { options: Partial<Options>; pin?: string };
export function OptionsForm({
  value,
  locked,
  staff = false,
  save,
}: {
  value: Options;
  locked: boolean;
  staff?: boolean;
  save: (update: Change) => Promise<void>;
}) {
  const [s, set] = useState(value);
  const [pin, setPin] = useState("");
  const [clear, reset] = useState(false);
  const [busy, wait] = useState(false);
  const [error, warn] = useState("");
  function choice(
    k: keyof Options,
    title: string,
    items: Record<string, string>,
  ) {
    return (
      <label>
        {title}
        <select
          value={String(s[k])}
          onChange={(e) =>
            set({
              ...s,
              [k]: e.target.value,
              ...(k === "privacy" && e.target.value === "private"
                ? { slideshow: false }
                : {}),
            })
          }
        >
          {Object.entries(items).map(([id, text]) => (
            <option key={id} value={id}>
              {text}
            </option>
          ))}
        </select>
      </label>
    );
  }
  function toggle(k: keyof Options, title: string) {
    return (
      <label className="mo-toggle">
        <input
          type="checkbox"
          checked={!!s[k]}
          onChange={(e) => set({ ...s, [k]: e.target.checked })}
        />
        {title}
      </label>
    );
  }
  return (
    <details className="mo-settings">
      <summary>
        Album settings · {value.privacy} · {value.plan}
      </summary>
      <div className="mo-grid">
        {staff &&
          choice("plan", "Package", {
            Starter: "Starter · 100 MB / 5 MB each",
            Plus: "Plus · 500 MB / 15 MB each",
            Premium: "Premium · 1,800 MB / 30 MB each",
          })}
        {choice("privacy", "Guest gallery", {
          private: "Private · upload only",
          shared: "Shared · new uploads visible",
          moderated: "Moderated · approval first",
        })}
        {choice("names", "Guest name", {
          optional: "Optional",
          required: "Required",
          anonymous: "Anonymous uploads",
        })}
        {choice("language", "Guest language", { en: "English", si: "සිංහල" })}
        {choice("theme", "Colours", {
          ivory: "Ivory & gold",
          rose: "Dusty rose",
          sage: "Garden sage",
        })}
        {choice("font", "Typography", {
          script: "Calligraphy",
          classic: "Classic serif",
          modern: "Modern",
        })}
        {staff &&
          choice("template", "Card design", {
            classic: "Botanical",
            arch: "Wedding arch",
            minimal: "Minimal",
          })}
        {staff && (
          <label>
            Print layout
            <select
              value={s.layout}
              onChange={(e) => set({ ...s, layout: Number(e.target.value) })}
            >
              <option value={0}>4 × 6 inches</option>
              <option value={1}>5 × 7 inches</option>
              <option value={2}>A4 · four cards</option>
            </select>
          </label>
        )}
        <label>
          Opens · Sri Lanka
          <input
            type="date"
            value={s.opens}
            onChange={(e) => set({ ...s, opens: e.target.value })}
          />
        </label>
        <label>
          Closes · inclusive
          <input
            type="date"
            value={s.closes}
            onChange={(e) => set({ ...s, closes: e.target.value })}
          />
        </label>
        {toggle("photos", "Photos")}
        {toggle("videos", "Videos")}
        {toggle("wishes", "Wedding wishes")}
        {toggle("paused", "Pause uploads")}
        {staff && toggle("branding", "Nakathata branding")}
        {s.privacy !== "private" && (
          <>
            {toggle("downloads", "Show download button")}
            {toggle("slideshow", "Approved photo slideshow")}
            <label>
              {locked
                ? "Change PIN · leave blank to keep"
                : "Gallery PIN · optional"}
              <input
                type="password"
                autoComplete="new-password"
                disabled={clear}
                placeholder="6 digits"
                inputMode="numeric"
                maxLength={6}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
              />
            </label>
            {locked && (
              <label className="mo-toggle">
                <input
                  type="checkbox"
                  checked={clear}
                  onChange={(e) => reset(e.target.checked)}
                />
                Remove PIN
              </label>
            )}
          </>
        )}
      </div>
      <label>
        Thank-you message
        <textarea
          maxLength={180}
          value={s.thanks}
          onChange={(e) => set({ ...s, thanks: e.target.value })}
        />
      </label>
      <p>
        Private uploads stay pending until approved. Shared uploads appear
        immediately. A cover photo is visible to anyone with the guest link. The
        PIN protects the gallery, not uploads or the separate slideshow link.
      </p>
      {error && <p role="alert">{error}</p>}
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          const options: Partial<Options> = { ...s };
          delete options.cover;
          if (!staff) {
            delete options.plan;
            delete options.branding;
            delete options.layout;
            delete options.template;
          }
          wait(true);
          warn("");
          try {
            await save({
              options,
              ...(s.privacy !== "private" && (clear || pin)
                ? { pin: clear ? "" : pin }
                : {}),
            });
          } catch (e) {
            warn(e instanceof Error ? e.message : "Save failed.");
          } finally {
            wait(false);
          }
        }}
      >
        {busy ? "Saving…" : "Save album settings"}
      </button>
    </details>
  );
}
