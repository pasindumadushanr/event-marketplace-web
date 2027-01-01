"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";
import {
  Camera,
  Heart,
  Images,
  Download,
  Maximize,
  LockKeyhole,
  Users,
  ShieldCheck,
} from "lucide-react";
import { OptionsForm, initialOptions, driveSpace, type Options } from "./options";
import "./gallery.css";

const api =
  (process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001").replace(
    /\/$/,
    "",
  ) + "/memories";
type Wedding = {
  story?: string[];
  role: string;
  couple: string;
  date: string;
  message: string;
  options: Options;
  limits: { mb: number | null; file: number; video?: number; items: number | null };
  driveFreeBytes?: number | null;
  locked: boolean;
  revision: number;
  files: number;
  bytes: number;
  guest: string;
  active: boolean;
};
import { groupMemories, type Item } from "./groups";
const Sinhala = createContext(false);
type Copy = { en: string; si: string };
function Localized({ en, si }: Copy) {
  return useContext(Sinhala) ? si : en;
}
function guestError(e: unknown) {
  const m = e instanceof Error ? e.message : "";
  if (m.includes("PIN"))
    return { en: "Check the gallery PIN.", si: "ගැලරියේ PIN අංකය පරීක්ෂා කරන්න." };
  if (m.includes("size"))
    return { en: "Check file size.", si: "ගොනුවේ ප්‍රමාණය පරීක්ෂා කරන්න." };
  if (m.includes("type"))
    return { en: "Unsupported format.", si: "මෙම ගොනු වර්ගය භාවිත කළ නොහැක." };
  if (m.includes("Not enough album space"))
    return { en: "Not enough space. Please let the couple know.", si: "ඇල්බමයේ ඉඩ මදි. කරුණාකර යුවළට දන්වන්න." };
  if (m.includes("full"))
    return {
      en: "Album changed, closed or full.",
      si: "ඇල්බමය වෙනස් වී, වැසී හෝ පිරී ඇත. නැවත විවෘත කරන්න.",
    };
  if (m.includes("paused"))
    return { en: "Uploads paused.", si: "යැවීම නවතා ඇත." };
  if (m.includes("name"))
    return { en: "Check your name.", si: "ඔබේ නම පරීක්ෂා කරන්න." };
  if (m.includes("closed")) return { en: "Album closed.", si: "ඇල්බමය වසා ඇත." };
  return { en: "Please try again.", si: "නැවත උත්සාහ කරන්න." };
}
function GuestGroup({
  name,
  items,
  render,
}: {
  name: string;
  items: Item[];
  render: (i: Item) => React.ReactNode;
}) {
  const si = useContext(Sinhala);
  const [limit, expand] = useState(6);
  return (
    <section className="mg-group">
      <div className="mg-author">
        <span aria-hidden="true">
          {name ? Array.from(name)[0].toUpperCase() : <Camera size={18} />}
        </span>
        <h3>{name || <Localized en="Without a name" si="නම සඳහන් කර නැත" />}</h3>
        <span>
          {items.length}{" "}
          {si ? "මතක" : items.length === 1 ? "memory" : "memories"}
        </span>
      </div>
      <div className="mg-grid">{items.slice(0, limit).map(render)}</div>
      {items.length > limit && (
        <button onClick={() => expand(limit + 12)}>
          + {items.length - limit} {si ? "තවත් බලන්න" : "Show more"}
        </button>
      )}
    </section>
  );
}
async function request(auth: string, path = "", body?: unknown) {
  const form = body instanceof FormData;
  const r = await fetch(api + path, {
    method: body ? "POST" : "GET",
    cache: "no-store",
    headers: {
      Authorization: auth,
      ...(form ? {} : { "Content-Type": "application/json" }),
    },
    body: form ? body : JSON.stringify(body),
  });
  if (!r.ok)
    throw Error(
      (await r.json().catch(() => ({}))).message || "Please try again.",
    );
  return path.startsWith("/file/") ? r.blob() : r.json();
}
function Media({
  auth,
  id,
  video = false,
  cover = false,
  story = false,
}: {
  auth: string;
  id: string;
  video?: boolean;
  cover?: boolean;
  story?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const si = useContext(Sinhala);
  const viewer = useRef<HTMLDialogElement>(null);
  const [url, set] = useState("");
  const [loadVideo, play] = useState(false);
  useEffect(() => {
    if(video && !loadVideo)return;
    let active = true,
      src = "";
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      observer.disconnect();
      request(auth, "/file/" + id + (story ? "?mode=story" : cover ? "?mode=cover" : ""))
        .then((file) => {
          if (active) {
            src = URL.createObjectURL(file);
            set(src);
          }
        })
        .catch(() => {
          if (active) set("error");
        });
    });
    observer.observe(ref.current!);
    return () => {
      observer.disconnect();
      active = false;
      if (src) URL.revokeObjectURL(src);
    };
  }, [auth, id, cover, story,video,loadVideo]);
  if (cover && url === "error") return null;
  // Blob URLs are local to the browser and cannot go through the Next image optimiser.
  return (
    <div className="mg-media" ref={ref}>
      {video && !loadVideo ? (
        <button onClick={()=>play(true)}>▶ <Localized en="Load video" si="වීඩියෝව බලන්න" /></button>
      ) : !url ? (
        "…"
      ) : url === "error" ? (
        <Localized en="Unavailable" si="දැනට නැරඹිය නොහැක" />
      ) : video ? (
        <video src={url} controls controlsList="nodownload" playsInline />
      ) : (
        <>
          <button
            className="mg-photo"
            aria-label={si ? "ඡායාරූපය විශාල කරන්න" : "Open photo"}
            onClick={() => viewer.current?.showModal()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={url}
              onError={() => set("error")}
              alt={si ? "මංගල මතකයක්" : "Wedding memory"}
            />
          </button>
          <dialog
            ref={viewer}
            aria-label={si ? "මංගල ඡායාරූපය" : "Wedding photo"}
            onClick={() => viewer.current?.close()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt={si ? "මංගල මතකයක්" : "Wedding memory"} />
            <button onClick={() => viewer.current?.close()}>
              {si ? "වසන්න" : "Close"} ×
            </button>
          </dialog>
        </>
      )}
    </div>
  );
}
export default function Memories() {
  const [event, set] = useState<Wedding>();
  const [token, key] = useState("");
  const [notice, say] = useState<string | Copy>({
    en: "Opening album…",
    si: "ඇල්බමය විවෘත වෙමින්…",
  });
  const [busy, wait] = useState(false);
  const [items, list] = useState<Item[]>([]);
  const [pin, setPin] = useState("");
  const [access, grant] = useState("");
  const [name, sign] = useState("");
  const [wish, write] = useState("");
  const [filter, select] = useState("all");
  const [index, slide] = useState(0);
  const [page, more] = useState(6);
  const [query, search] = useState("");
  const [kind, choose] = useState("all");
  const gallery = useRef<HTMLElement>(null);
  useEffect(() => {
    if (access.startsWith("Album "))
      gallery.current?.scrollIntoView({ block: "start" });
  }, [access]);
  const [failed, retry] = useState<File[]>([]);
  const manager = event?.role === "Manager",
    screen = event?.role === "Screen";
  const s = event?.options || initialOptions;
  const [chosen, pick] = useState<"en" | "si" | null>(null);
  const si = !manager && (chosen ?? s.language) === "si";
  const language = si ? "si" : "en";
  const status = typeof notice === "string" ? notice : notice[language];
  const switcher = (
    <div
      className="mg-language"
      role="group"
      aria-label={si ? "භාෂාව" : "Language"}
    >
      <button
        lang="si"
        type="button"
        aria-pressed={si}
        onClick={() => pick("si")}
      >
        සිංහල
      </button>
      <button
        lang="en"
        type="button"
        aria-pressed={!si}
        onClick={() => pick("en")}
      >
        English
      </button>
    </div>
  );
  const demo = token.startsWith("demo-");
  const refresh = useCallback(async (auth: string) => {
    const data: Wedding = await request(auth);
    set(data);
    if (data.role !== "Album") {
      list(await request(auth, "/gallery"));
      grant(auth);
    }
  }, []);
  useEffect(() => {
    const value = location.hash.slice(1);
    const read = async () => {
      if (value.startsWith("demo-")) {
        key(value);
        set({
          couple:
            new URLSearchParams(value.split("?")[1]).get("couple") ||
            "Sample wedding",
          date: "",
          message: "Help us remember the moments we missed.",
          options: initialOptions,
          limits: { file: 15,video:100 },
        } as Wedding);
        say({ en: "Sample only", si: "ආදර්ශයක් පමණි. ගොනු යැවෙන්නේ නැත." });
        return;
      }
      const match = /^(manager-|screen-)?([\w-]{43})$/.exec(value);
      if (!match) {
        say({
          en: "Scan the wedding QR to open this page.",
          si: "මංගල QR කේතය ස්කෑන් කරන්න.",
        });
        return;
      }
      const auth =
        (match[1] === "manager-"
          ? "Manager "
          : match[1] === "screen-"
            ? "Screen "
            : "Album ") + match[2];
      key(auth);
      try {
        await refresh(auth);
        say("");
      } catch {
        say({
          en: "Album unavailable. Check the dates or ask the couple.",
          si: "ඇල්බමය විවෘත කළ නොහැක. දිනය පරීක්ෂා කරන්න හෝ යුවළගෙන් විමසන්න.",
        });
      }
    };
    const timer = setTimeout(read, 0);
    const reload = () => location.reload();
    window.addEventListener("hashchange", reload);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("hashchange", reload);
    };
  }, [refresh]);
  useEffect(() => {
    if (!access || manager) return;
    let current = true;
    const update = setInterval(async () => {
      try {
        const data = await request(access, "/gallery");
        if (current) {
          list(data);
          if (screen) say("");
        }
      } catch {
        if (current) {
          list([]);
          if (!screen) grant("");
          say({ en: "Gallery unavailable.", si: "ගැලරිය විවෘත කළ නොහැක." });
        }
      }
    }, 20000);
    return () => {
      current = false;
      clearInterval(update);
    };
  }, [access, manager, screen]);
  useEffect(() => {
    if (!screen) return;
    const t = setInterval(() => slide((n) => n + 1), 7000);
    return () => clearInterval(t);
  }, [screen]);
  async function run(fn: () => Promise<void>) {
    wait(true);
    say("");
    try {
      await fn();
    } catch (e) {
      say(manager && e instanceof Error ? e.message : guestError(e));
    } finally {
      wait(false);
    }
  }
  async function send(files: File[]) {
    if (!event || !files.length) return;
    if (demo)
      return say({ en: "Preview only", si: "ආදර්ශයක් පමණි. ගොනු යැවුණේ නැත." });
    let count = 0;
    const errors: Copy[] = [];
    const remaining: File[] = [];
    retry([]);
    for (const [position, file] of files.entries()) {
      const progress = position + 1 + " / " + files.length + " · " + file.name;
      say({ en: "Sending " + progress, si: "යවමින් " + progress });
      const isVideo=file.type.startsWith("video/") || /\.(mp4|mov)$/i.test(file.name);
      const max=isVideo ? event.limits.video ?? event.limits.file : event.limits.file;
      if (!file.size || file.size > max * 1048576) {
        const size = file.name + ": " + max + " MB";
        errors.push({ en: size + " max", si: size + " උපරිමය" });
        continue;
      }
      const body = new FormData();
      body.append("file", file);
      body.append("name", name);
      try {
        await request(token, "", body);
        count++;
      } catch (e) {
        remaining.push(file);
        const reason = guestError(e);
        errors.push({
          en: file.name + ": " + reason.en,
          si: file.name + ": " + reason.si,
        });
      }
    }
    retry(remaining);
    if (count && access)
      await request(access, "/gallery")
        .then(list)
        .catch(() => {
          list([]);
          grant("");
        });
    const report = (lang: keyof Copy) =>
      [
        count + " / " + files.length + (lang === "si" ? " යැවුණා" : " uploaded"),
        count ? thanks[lang] : "",
        ...errors.slice(0, 3).map((err) => err[lang]),
        errors.length > 3 ? "+" + (errors.length - 3) : "",
      ]
        .filter(Boolean)
        .join("\n");
    say({ en: report("en"), si: report("si") });
  }
  const thanks = {
    en: [s.thanks, "Thank you!"].filter(Boolean).join(" · "),
    si: [s.thanks, "ස්තුතියි!"].filter(Boolean).join(" · "),
  };
  if (!event)
    return (
      <main className="mg mg-opening" lang={language}>
        {switcher}
        <section>
          <Heart aria-hidden="true" />
          <h1>{si ? "මංගල මතක" : "Wedding memories"}</h1>
          <p role="status">{status}</p>
        </section>
      </main>
    );
  if (screen) {
    const item = items[index % items.length];
    return (
      <main className="mg-screen">
        {item ? (
          <Media key={item.id} auth={token} id={item.id} />
        ) : (
          <p>{status || "Waiting for approved photos…"}</p>
        )}
        <div>{event.couple}</div>
        <button
          aria-label="Full screen"
          onClick={() => document.documentElement.requestFullscreen()}
        >
          <Maximize />
        </button>
      </main>
    );
  }
  const required = s.names === "required" && !name.trim();
  const shown = items.filter(
    (i) =>
      filter === "all" ||
      (filter === "favorites" ? i.favorite : i.status === filter),
  );
  const groups = groupMemories(shown, query, kind);
  const controls = manager || s.privacy !== "private";
  const PrivacyIcon =
    s.privacy === "shared"
      ? Users
      : s.privacy === "moderated"
        ? ShieldCheck
        : LockKeyhole;
  const date =
    event.date &&
    new Date(event.date + "T12:00").toLocaleDateString(si ? "si-LK" : "en-GB", {
      dateStyle: "long",
    });
  return (
    <Sinhala.Provider value={si}>
      <main
        className={manager ? "mg" : "mg mg-guest"}
        lang={language}
        data-theme={s.theme}
        data-font={s.font}
      >
        {!manager && (
          <header className="mg-top">
            {s.branding && (
              <span className="mg-brand" role="img" aria-label="Nakathata.lk" />
            )}
            {switcher}
          </header>
        )}
        <section className="mg-hero">
          <div className={manager ? "mg-admin-intro" : "mg-invitation"}>
            {s.cover ? (
              <Media key={s.cover} id={s.cover} auth={token} cover />
            ) : manager ? (
              <Camera size={36} />
            ) : null}
            <div className="mg-title">
              <small>
                {manager
                  ? "Private · Couple dashboard"
                  : si
                    ? "මංගල මතක"
                    : "Wedding memories"}
              </small>
              <h1>{event.couple}</h1>
              {date && <time dateTime={event.date}>{date}</time>}
            </div>
          </div>

          {manager ? (
            <>
              <p>
                {event.active ? "QR active" : "QR off"} · {event.files}
                {event.limits.mb === null ? <> entries · {(event.bytes / 1048576).toFixed(1)} MB in this album<br/>
                  <strong>{driveSpace(event.driveFreeBytes)}</strong><br/>
                  Uploads can use all space shared with Gmail and Google Photos.
                </> : <> / {event.limits.items} entries · {(event.bytes / 1048576).toFixed(1)} / {event.limits.mb} MB</>}
              </p>
              <p>
                Keep this dashboard link private. Only share the guest link.
              </p>
              {event.active && (
                <label className="mg-send">
                  Upload cover · max 15 MB
                  <input
                    className="sr-only"
                    disabled={busy}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if(file && file.size>15*1048576){
                        say("Choose a cover photo up to 15 MB.");
                        return;
                      }
                      if (
                        !file ||
                        !confirm(
                          "Anyone with the QR can see this cover, including in Private mode. It will also be approved for the gallery and slideshow. Continue?",
                        )
                      )
                        return;
                      void run(async () => {
                        const form = new FormData();
                        form.append("file", file);
                        await request(token, "", form);
                        await refresh(token);
                        say("Cover saved.");
                      });
                    }}
                  />
                </label>
              )}
              <button
                disabled={!event.active}
                onClick={() =>
                  run(async () => {
                    await navigator.clipboard.writeText(
                      location.origin + "/memories#" + event.guest,
                    );
                    say("Guest link copied.");
                  })
                }
              >
                Copy guest link
              </button>
              <button disabled={busy} onClick={() => run(() => refresh(token))}>
                Refresh
              </button>
            </>
          ) : (
            <>
              <div className="mg-actions">
                <p className="mg-greeting">
                  {event.message?.trim() &&
                  event.message !==
                    "Share the moments we might have missed." ? (
                    event.message
                  ) : (
                    <Localized
                      en="Share the moments we might have missed."
                      si="අපට මඟහැරුණු සුන්දර මතක අප සමඟ බෙදාගන්න."
                    />
                  )}
                </p>
                <p className="mg-info mg-privacy">
                  <PrivacyIcon size={16} aria-hidden="true" />
                  {s.privacy === "shared" ? (
                    <Localized
                      en="Your uploads appear immediately in the guest gallery."
                      si="ඔබ යවන දේ අනෙක් අමුත්තන්ට වහාම පෙනේ."
                    />
                  ) : s.privacy === "moderated" ? (
                    <Localized
                      en="Guests see uploads after approval."
                      si="අනුමැතිය ලැබුණු පසු අමුත්තන්ට පෙනේ."
                    />
                  ) : (
                    <Localized
                      en="Private · Sent to the couple only."
                      si="යුවළට පමණක් යැවේ."
                    />
                  )}
                </p>
                {s.paused ? (
                  <p>
                    <Localized en="Uploads are paused." si="යැවීම නවතා ඇත." />
                  </p>
                ) : (
                  <>
                    {s.names !== "anonymous" && (
                      <label className="mg-name">
                        <Localized
                          en={
                            s.names === "required"
                              ? "Your full name *"
                              : "Your full name (optional)"
                          }
                          si={
                            s.names === "required"
                              ? "ඔබේ සම්පූර්ණ නම *"
                              : "ඔබේ සම්පූර්ණ නම (අවශ්‍ය නම්)"
                          }
                        />
                        <input
                          disabled={busy}
                          required={s.names === "required"}
                          autoComplete="name"
                          value={name}
                          maxLength={60}
                          onChange={(e) => sign(e.target.value)}
                        />
                      </label>
                    )}
                    {(s.photos || s.videos) && (
                      <>
                        <label
                          className="mg-send"
                          aria-disabled={busy || required}
                        >
                          <Camera />
                          <Localized
                            en={
                              s.photos && s.videos
                                ? "Add photos or videos"
                                : s.photos
                                  ? "Add photos"
                                  : "Add videos"
                            }
                            si={
                              s.photos && s.videos
                                ? "ඡායාරූප හෝ වීඩියෝ එක් කරන්න"
                                : s.photos
                                  ? "ඡායාරූප එක් කරන්න"
                                  : "වීඩියෝ එක් කරන්න"
                            }
                          />
                          <input
                            className="sr-only"
                            type="file"
                            multiple
                            disabled={busy || required}
                            accept={[
                              s.photos ? "image/jpeg,image/png,image/webp" : "",
                              s.videos ? "video/mp4,video/quicktime,.mov" : "",
                            ]
                              .filter(Boolean)
                              .join(",")}
                            onChange={(e) => {
                              const files = Array.from(e.target.files || []);
                              e.target.value = "";
                              void run(() => send(files));
                            }}
                          />
                        </label>
                        <p className="mg-info">
                          {s.photos && <>JPG / PNG / WebP · {event.limits.file} MB<br/></>}
                          {s.videos && <>MP4 / MOV · {event.limits.video ?? event.limits.file} MB<br/></>}
                          <Localized
                            en="Per file. Select one or more to upload immediately. Share only with permission."
                            si="එක් ගොනුවක උපරිම ප්‍රමාණයයි. ගොනු එකක් හෝ කිහිපයක් තේරූ විගස යැවේ. අවසර ඇති දේ පමණක් යවන්න."
                          />
                        </p>
                      </>
                    )}
                    {s.wishes && (
                      <details>
                        <summary>
                          <Heart size={18} aria-hidden="true" />
                          <Localized
                            en="Leave a wedding wish"
                            si="සුබ පැතුමක් ලියන්න"
                          />
                        </summary>
                        <textarea
                          maxLength={500}
                          value={wish}
                          disabled={busy}
                          aria-label={si ? "සුබ පැතුම" : "Wedding wish"}
                          onChange={(e) => write(e.target.value)}
                        />
                        <button
                          disabled={required || busy || !wish.trim()}
                          onClick={() =>
                            run(async () => {
                              if (!demo)
                                await request(token, "/wish", { wish, name });
                              write("");
                              if (access && !demo)
                                await request(access, "/gallery")
                                  .then(list)
                                  .catch(() => {
                                    list([]);
                                    grant("");
                                  });
                              say(
                                demo
                                  ? { en: "Preview only", si: "ආදර්ශයක් පමණි" }
                                  : thanks,
                              );
                            })
                          }
                        >
                          <Heart />
                          <Localized en="Send wish" si="සුබ පැතුම යවන්න" />
                        </button>
                      </details>
                    )}
                  </>
                )}
                {controls && (
                  <>
                    {event.locked && (
                      <input
                        aria-label={si ? "ගැලරි PIN අංකය" : "Gallery PIN"}
                        placeholder={si ? "ගැලරි PIN අංකය" : "Gallery PIN"}
                        type="password"
                        inputMode="numeric"
                        maxLength={6}
                        value={pin}
                        onChange={(e) => setPin(e.target.value)}
                      />
                    )}
                    <button
                      className="mg-view"
                      disabled={busy}
                      onClick={() =>
                        run(async () => {
                          const auth =
                            token + (event.locked && pin ? " " + pin : "");
                          if (auth === access)
                            gallery.current?.scrollIntoView({ block: "start" });
                          list([]);
                          grant("");
                          const data = await request(auth, "/gallery");
                          list(data);
                          grant(auth);
                        })
                      }
                    >
                      <Images />
                      <Localized en="View gallery" si="මතක බලන්න" />
                    </button>
                  </>
                )}
              </div>
            </>
          )}
        </section>
        {!manager && !!event.story?.length && (
          <section className="love-story" aria-labelledby="story-title">
            <span aria-hidden="true">── ♡ ──</span>
            <h2 id="story-title"><Localized en="Our Love Story" si="අපේ ආදර කතාව" /></h2>
            <p><Localized en="Tap a photo to see it in full." si="විශාල කර බලන්න ඡායාරූපයක් තෝරන්න." /></p>
            <div tabIndex={0} className="story-strip">
              {event.story.map(id=><Media key={id} id={id} auth={token} story />)}
            </div>
          </section>
        )}
        {manager && (
          <OptionsForm
            key={event.revision}
            value={s}
            locked={event.locked}
            save={async (payload) => {
              await request(token, "/settings", {
                ...payload,
                revision: event.revision,
              });
              await refresh(token);
              say("Settings saved.");
            }}
          />
        )}
        <p className="mg-status" role="status">
          {status}
        </p>
        {!!failed.length && (
          <button
            disabled={busy || required}
            onClick={() => run(() => send(failed))}
          >
            {si ? "නැවත යවන්න" : "Retry failed files"} ({failed.length})
          </button>
        )}
        {access && (
          <section ref={gallery} className="mg-gallery">
            <h2>
              <Localized en="Wedding gallery" si="මංගල මතක" />
            </h2>
            <div className="mg-filters">
              <input
                type="search"
                aria-label={si ? "නමෙන් සොයන්න" : "Search by name"}
                placeholder={si ? "නමෙන් සොයන්න" : "Search by name"}
                value={query}
                onChange={(e) => {
                  search(e.target.value);
                  more(6);
                }}
              />
              <nav>
                {[
                  ["all", "All", "සියල්ල"],
                  ["photos", "Photos", "ඡායාරූප"],
                  ["videos", "Videos", "වීඩියෝ"],
                  ["wishes", "Wishes", "සුබ පැතුම්"],
                ].map(([id, en, sl]) => (
                  <button
                    key={id}
                    aria-pressed={kind === id}
                    onClick={() => {
                      choose(id);
                      more(6);
                    }}
                  >
                    <Localized en={en} si={sl} />
                  </button>
                ))}
              </nav>
            </div>
            {manager && (
              <nav>
                {[
                  "all",
                  "pending",
                  "shared",
                  "approved",
                  "favorites",
                  "hidden",
                ].map((f) => (
                  <button
                    key={f}
                    aria-pressed={filter === f}
                    onClick={() => {
                      select(f);
                      more(6);
                    }}
                  >
                    {f}
                  </button>
                ))}
              </nav>
            )}
            {!groups.length && (
              <p>
                {shown.length ? (
                  <Localized
                    en="No matches. Try another name or filter."
                    si="ගැළපෙන මතක නැත. වෙනත් නමක් හෝ වර්ගයක් තෝරන්න."
                  />
                ) : (
                  <Localized en="No memories here yet." si="තවම මතක නැත." />
                )}
              </p>
            )}
            {groups.slice(0, page).map((group) => (
              <GuestGroup
                key={JSON.stringify([group.name.toLowerCase(), kind, filter])}
                {...group}
                render={(i) => {
                  const photo = i.mime.startsWith("image/");
                  const action = (a: string, label: string) => (
                    <button
                      disabled={busy}
                      onClick={() =>
                        run(async () => {
                          if (
                            a === "removed" &&
                            !confirm(
                              "Delete this wish or file from the album and storage? R2 deletion is permanent.",
                            )
                          )
                            return;
                          if (
                            a === "cover" &&
                            !confirm(
                              "Show this photo to everyone with the QR, even in private mode?",
                            )
                          )
                            return;
                          await request(token, "/item/" + i.id + "/" + a, {});
                          await refresh(token);
                        })
                      }
                    >
                      {label}
                    </button>
                  );
                  return (
                    <article key={i.id}>
                      {i.wish ? (
                        <blockquote>“{i.wish}”</blockquote>
                      ) : (
                        <Media auth={access} id={i.id} video={!photo} />
                      )}

                      {manager && (
                        <>
                          <small>
                            {i.status}
                            {i.favorite ? " ♥" : ""}
                          </small>
                          {i.status !== "approved" &&
                            action("approved", "Approve")}
                          {i.status !== "hidden" && action("hidden", "Hide")}
                          {action(
                            "favorite",
                            i.favorite ? "Unstar" : "Favourite",
                          )}
                          {photo &&
                            i.status === "approved" &&
                            (s.cover === i.id
                              ? action("uncover", "Remove cover")
                              : action("cover", "Use as cover"))}
                          {action("removed", "Delete")}
                        </>
                      )}
                      {!i.wish && (manager || s.downloads) && (
                        <button
                          onClick={() =>
                            run(async () => {
                              const url = URL.createObjectURL(
                                await request(
                                  access,
                                  "/file/" + i.id + "?mode=download",
                                ),
                              );
                              const a = document.createElement("a");
                              a.href = url;
                              a.download =
                                "Memory-" + i.id + "." + (i.mime==="video/quicktime"?"mov":i.mime.split("/")[1]);
                              a.click();
                              setTimeout(() => URL.revokeObjectURL(url), 30000);
                            })
                          }
                        >
                          <Download />
                          <Localized en="Download" si="බාගන්න" />
                        </button>
                      )}
                    </article>
                  );
                }}
              />
            ))}
            {groups.length > page && (
              <button onClick={() => more(page + 6)}>
                <Localized en="More groups" si="තවත් මතක බලන්න" />
              </button>
            )}
          </section>
        )}
      </main>
    </Sinhala.Provider>
  );
}
