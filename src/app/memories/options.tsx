import {
  Images,
  CalendarDays,
  ShieldCheck,
  Palette,
  Printer,
  ChevronDown,
  LockKeyhole,
  Users,
  ListChecks,
  Save,
  Check,
  Info,
} from "lucide-react";
import { useEffect, useState } from "react";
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
  onEditing,
  save,
}: {
  value: Options;
  locked: boolean;
  staff?: boolean;
  onEditing?: (editing: boolean) => void;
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
  const modes = [
    ["private", "Private", "Guests can upload but cannot see the gallery."],
    ["shared", "Shared", "Guests see new uploads immediately."],
    ["moderated", "Approval first", "Guests see only items you approve."],
  ] as const;
  const icons = { private: LockKeyhole, shared: Users, moderated: ListChecks };
  const changed = s !== value || (s.privacy !== "private" && !!(clear || pin));
  useEffect(() => {
    onEditing?.(changed || busy);
  }, [changed, busy, onEditing]);
  return (
    <div className="mo-settings">
      <div className="mo-kicker">Guest gallery</div>
      <h2>Who can see the memories?</h2>
      <div className="mo-modes" role="radiogroup" aria-label="Guest gallery">
        {modes.map(([id, title, hint]) => {
          const Icon = icons[id];
          return (
            <label key={id}>
              <input
                type="radio"
                name="gallery-mode"
                checked={s.privacy === id}
                onChange={() =>
                  set({
                    ...s,
                    privacy: id,
                    ...(id === "private" ? { slideshow: false } : {}),
                  })
                }
              />
              <Icon aria-hidden="true" />
              <strong>{title}</strong>
              <span>{hint}</span>
            </label>
          );
        })}
      </div>
      {s.privacy === "shared" && (
        <p className="mo-info">
          <Info size={16} aria-hidden="true" />
          Earlier private uploads still need approval.
        </p>
      )}
      {s.privacy === "private" && value.slideshow && (
        <p>Saving Private turns off the slideshow and revokes its link.</p>
      )}
      <div className="mo-kicker">Album settings</div>
      <details>
        <summary>
          <Images aria-hidden="true" />
          <span>Uploads & guest names</span>
          <span className="mo-value">
            {[s.photos && "Photos", s.videos && "Videos", s.wishes && "Wishes"]
              .filter(Boolean)
              .join(" · ") || "None"}
          </span>
          <ChevronDown aria-hidden="true" />
        </summary>
        <div className="mo-grid">
          {toggle("photos", "Photos")}
          {toggle("videos", "Videos")}
          {toggle("wishes", "Wedding wishes")}
          {choice("names", "Guest name", {
            optional: "Optional",
            required: "Required",
            anonymous: "Anonymous uploads",
          })}
        </div>
      </details>
      <details>
        <summary>
          <CalendarDays aria-hidden="true" />
          <span>Upload dates & pause</span>
          <span className="mo-value">
            {s.paused
              ? "Paused"
              : s.opens || s.closes
                ? [s.opens, s.closes].filter(Boolean).join(" – ")
                : "No date limits"}
          </span>
          <ChevronDown aria-hidden="true" />
        </summary>
        <div className="mo-grid">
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
          {toggle("paused", "Pause uploads")}
        </div>
      </details>
      {s.privacy !== "private" && (
        <details>
          <summary>
            <ShieldCheck aria-hidden="true" />
            <span>Gallery PIN, downloads & slideshow</span>
            <span className="mo-value">
              {(locked || pin) && !clear ? "PIN on" : "No PIN"}
            </span>
            <ChevronDown aria-hidden="true" />
          </summary>
          <div className="mo-grid">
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
            <p>
              The PIN protects the gallery only, not uploads, the cover or the
              separate slideshow link.
            </p>
          </div>
        </details>
      )}
      <details>
        <summary>
          <Palette aria-hidden="true" />
          <span>Language, colours & thank-you message</span>
          <span className="mo-value">
            {(s.language === "si" ? "සිංහල" : "English") + " · " + s.theme}
          </span>
          <ChevronDown aria-hidden="true" />
        </summary>
        <div className="mo-grid">
          {choice("language", "Default guest language", {
            en: "English",
            si: "සිංහල",
          })}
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
          <label>
            Thank-you message
            <textarea
              maxLength={180}
              value={s.thanks}
              onChange={(e) => set({ ...s, thanks: e.target.value })}
            />
          </label>
        </div>
      </details>
      {staff && (
        <details>
          <summary>
            <Printer aria-hidden="true" />
            <span>Package, branding & print layout</span>
            <span className="mo-value">
              {s.plan + " · " + ["4 × 6 in", "5 × 7 in", "A4"][s.layout]}
            </span>
            <ChevronDown aria-hidden="true" />
          </summary>
          <div className="mo-grid">
            {staff &&
              choice("plan", "Package", {
                Starter: "Starter · 100 MB / 5 MB each",
                Plus: "Plus · 500 MB / 15 MB each",
                Premium: "Premium · 1,800 MB / 30 MB each",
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
                  onChange={(e) =>
                    set({ ...s, layout: Number(e.target.value) })
                  }
                >
                  <option value={0}>4 × 6 inches</option>
                  <option value={1}>5 × 7 inches</option>
                  <option value={2}>A4 · four cards</option>
                </select>
              </label>
            )}
            {toggle("branding", "Nakathata branding")}
          </div>
        </details>
      )}
      {error && <p role="alert">{error}</p>}
      <div className="mo-actions">
        <span role="status">
          {changed ? (
            "Unsaved changes"
          ) : (
            <>
              <Check size={16} />
              No unsaved changes
            </>
          )}
        </span>
        <button
          type="button"
          disabled={busy || !changed}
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
          <Save size={16} />
          {busy ? "Saving…" : "Save album settings"}
        </button>
      </div>
    </div>
  );
}
