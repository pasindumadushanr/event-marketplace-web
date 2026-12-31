"use client";
import { useEffect, useState, useCallback, useRef } from "react";
import { Camera, Heart, Images, Download, Maximize } from "lucide-react";
import { OptionsForm, initialOptions, type Options } from "./options";
import "./gallery.css";

const api =
  (process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001").replace(
    /\/$/,
    "",
  ) + "/memories";
type Wedding = {
  role: string;
  couple: string;
  date: string;
  message: string;
  options: Options;
  limits: { mb: number; file: number; items: number };
  locked: boolean;
  revision: number;
  files: number;
  bytes: number;
  guest: string;
  active: boolean;
};
import { groupMemories, type Item } from "./groups";
function Both({
  en,
  si,
  first = false,
}: {
  en: string;
  si: string;
  first?: boolean;
}) {
  const english = <span lang="en">{en}</span>,
    sinhala = <span lang="si">{si}</span>;
  return (
    <span className="mg-both">
      {first ? sinhala : english} {first ? english : sinhala}
    </span>
  );
}
function guestError(e: unknown) {
  const m = e instanceof Error ? e.message : "";
  if (m.includes("PIN"))
    return "Check the gallery PIN. · ගැලරියේ PIN අංකය පරීක්ෂා කරන්න.";
  if (m.includes("size")) return "Check file size. · ගොනුවේ ප්‍රමාණය පරීක්ෂා කරන්න.";
  if (m.includes("type"))
    return "Unsupported format. · මෙම ගොනු වර්ගය භාවිත කළ නොහැක.";
  if (m.includes("full"))
    return "Album changed, closed or full. · ඇල්බමය වෙනස් වී, වැසී හෝ පිරී ඇත. නැවත විවෘත කරන්න.";
  if (m.includes("paused")) return "Uploads paused. · යැවීම නවතා ඇත.";
  if (m.includes("name")) return "Check your name. · ඔබේ නම පරීක්ෂා කරන්න.";
  if (m.includes("closed")) return "Album closed. · ඇල්බමය වසා ඇත.";
  return "Please try again. · නැවත උත්සාහ කරන්න.";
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
  const [limit, expand] = useState(6);
  return (
    <section className="mg-group">
      <div className="mg-author">
        <span aria-hidden="true">
          {name ? Array.from(name)[0].toUpperCase() : <Camera size={18} />}
        </span>
        <h3>{name || <Both en="Without a name" si="නම සඳහන් කර නැත" />}</h3>
        <span>
          {items.length} · මතක / {items.length === 1 ? "memory" : "memories"}
        </span>
      </div>
      <div className="mg-grid">{items.slice(0, limit).map(render)}</div>
      {items.length > limit && (
        <button onClick={() => expand(limit + 12)}>
          + {items.length - limit} · තවත් බලන්න / Show more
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
}: {
  auth: string;
  id: string;
  video?: boolean;
  cover?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const viewer = useRef<HTMLDialogElement>(null);
  const [url, set] = useState("");
  useEffect(() => {
    let active = true,
      src = "";
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      observer.disconnect();
      request(auth, "/file/" + id + (cover ? "?mode=cover" : ""))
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
  }, [auth, id, cover]);
  // Blob URLs are local to the browser and cannot go through the Next image optimiser.
  return (
    <div className="mg-media" ref={ref}>
      {!url ? (
        "…"
      ) : url === "error" ? (
        <Both en="Unavailable" si="දැනට නැරඹිය නොහැක" />
      ) : video ? (
        <video src={url} controls controlsList="nodownload" playsInline />
      ) : (
        <>
          <button
            className="mg-photo"
            aria-label="Open photo · ඡායාරූපය විශාල කරන්න"
            onClick={() => viewer.current?.showModal()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="Wedding memory" />
          </button>
          <dialog
            ref={viewer}
            aria-label="Wedding photo · මංගල ඡායාරූපය"
            onClick={() => viewer.current?.close()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="Wedding memory" />
            <button onClick={() => viewer.current?.close()}>
              Close · වසන්න ×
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
  const [status, say] = useState("Opening album… · ඇල්බමය විවෘත වෙමින්…");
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
  const si = s.language === "si" && !manager;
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
          limits: { file: 5 },
        } as Wedding);
        say("Sample only · no files will be sent.");
        return;
      }
      const match = /^(manager-|screen-)?([\w-]{43})$/.exec(value);
      if (!match) {
        say("Scan the wedding QR to open this page. · මංගල QR කේතය ස්කෑන් කරන්න.");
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
        say(
          "Album unavailable. Check the dates or ask the couple. · ඇල්බමය විවෘත කළ නොහැක. දිනය පරීක්ෂා කරන්න හෝ යුවළගෙන් විමසන්න.",
        );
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
          say("Gallery unavailable. · ගැලරිය විවෘත කළ නොහැක.");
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
    if (demo) return say("Preview only · nothing uploaded.");
    let count = 0;
    const errors: string[] = [];
    const remaining: File[] = [];
    retry([]);
    for (const [position, file] of files.entries()) {
      say(
        "Sending · යවමින් " +
          (position + 1) +
          " / " +
          files.length +
          " · " +
          file.name,
      );
      if (!file.size || file.size > event.limits.file * 1048576) {
        errors.push(file.name + ": " + event.limits.file + " MB max · උපරිමය");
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
        errors.push(file.name + ": " + guestError(e));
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
    say(
      [
        count + " / " + files.length + " uploaded · යැවුණා",
        count ? thanks : "",
        ...errors.slice(0, 3),
        errors.length > 3 ? "+" + (errors.length - 3) : "",
      ].join("\n"),
    );
  }
  const thanks = [s.thanks, "Thank you! · ස්තුතියි!"].filter(Boolean).join(" · ");
  if (!event)
    return (
      <main className="mg">
        <p role="status">{status}</p>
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
  return (
    <main className="mg" data-theme={s.theme} data-font={s.font}>
      <section className="mg-hero">
        {s.cover ? (
          <Media key={s.cover} id={s.cover} auth={token} cover />
        ) : (
          <Camera size={36} />
        )}
        <small>
          {manager
            ? "Private · Couple dashboard"
            : s.branding
              ? "Nakathata.lk · Memories"
              : si
                ? "මංගල මතක"
                : "Wedding memories"}
        </small>
        <h1>{event.couple}</h1>
        {event.date && (
          <time>
            {new Date(event.date + "T12:00").toLocaleDateString(
              si ? "si-LK" : "en-GB",
              { dateStyle: "long" },
            )}
          </time>
        )}

        {manager ? (
          <>
            <p>
              {event.active ? "QR active" : "QR off"} · {event.files} /{" "}
              {event.limits.items} entries ·{" "}
              {(event.bytes / 1048576).toFixed(1)} / {event.limits.mb} MB
            </p>
            <p>Keep this dashboard link private. Only share the guest link.</p>
            {event.active && (
              <label className="mg-send">
                Upload cover · max 5 MB
                <input
                  className="sr-only"
                  disabled={busy}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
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
            <p>
              {event.message &&
              event.message !== "Share the moments we might have missed."
                ? event.message
                : null}
            </p>
            <Both
              first={si}
              en="Share the moments we might have missed."
              si="අපට මඟහැරුණු සුන්දර මතක අප සමඟ බෙදාගන්න."
            />
            <p className="mg-info mg-privacy">
              {s.privacy === "shared" ? (
                <Both
                  first={si}
                  en="Your uploads appear immediately in the guest gallery."
                  si="ඔබ යවන දේ අනෙක් අමුත්තන්ට වහාම පෙනේ."
                />
              ) : s.privacy === "moderated" ? (
                <Both
                  first={si}
                  en="Guests see uploads after approval."
                  si="අනුමැතිය ලැබුණු පසු අමුත්තන්ට පෙනේ."
                />
              ) : (
                <Both
                  first={si}
                  en="Private · Sent to the couple only."
                  si="යුවළට පමණක් යැවේ."
                />
              )}
            </p>
            {s.paused ? (
              <p>
                <Both first={si} en="Uploads are paused." si="යැවීම නවතා ඇත." />
              </p>
            ) : (
              <>
                {s.names !== "anonymous" && (
                  <label>
                    <Both
                      first={si}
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
                    <label className="mg-send" aria-disabled={busy || required}>
                      <Camera />
                      <Both
                        first={si}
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
                          s.videos ? "video/mp4" : "",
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
                      {s.photos && "JPG PNG WebP "}
                      {s.videos && "MP4 "}· {event.limits.file} MB{" "}
                      <Both
                        first={si}
                        en="Per file. Select one or more to upload immediately. Share only with permission."
                        si="එක් ගොනුවක උපරිම ප්‍රමාණයයි. ගොනු එකක් හෝ කිහිපයක් තේරූ විගස යැවේ. අවසර ඇති දේ පමණක් යවන්න."
                      />
                    </p>
                  </>
                )}
                {s.wishes && (
                  <details>
                    <summary>
                      <Both
                        first={si}
                        en="Leave a wedding wish"
                        si="සුබ පැතුමක් ලියන්න"
                      />
                    </summary>
                    <textarea
                      maxLength={500}
                      value={wish}
                      disabled={busy}
                      aria-label="Wedding wish · සුබ පැතුම"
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
                          say(demo ? "Preview only" : thanks);
                        })
                      }
                    >
                      <Heart />
                      <Both first={si} en="Send wish" si="සුබ පැතුම යවන්න" />
                    </button>
                  </details>
                )}
              </>
            )}
            {controls && (
              <>
                {event.locked && (
                  <input
                    aria-label="Gallery PIN · ගැලරි PIN අංකය"
                    placeholder="Gallery PIN · ගැලරි PIN අංකය"
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                  />
                )}
                <button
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
                  <Both first={si} en="View gallery" si="මතක බලන්න" />
                </button>
              </>
            )}
          </>
        )}
      </section>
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
          Retry failed files · නැවත යවන්න ({failed.length})
        </button>
      )}
      {access && (
        <section ref={gallery} className="mg-gallery">
          <h2>
            <Both first={si} en="Wedding gallery" si="මංගල මතක" />
          </h2>
          <div className="mg-filters">
            <input
              type="search"
              aria-label="Search by name · නමෙන් සොයන්න"
              placeholder="Search by name · නමෙන් සොයන්න"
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
                  <Both first={si} en={en} si={sl} />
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
                <Both
                  en="No matches. Try another name or filter."
                  si="ගැළපෙන මතක නැත. වෙනත් නමක් හෝ වර්ගයක් තෝරන්න."
                />
              ) : (
                <Both en="No memories here yet." si="තවම මතක නැත." />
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
                              "Memory-" + i.id + "." + i.mime.split("/")[1];
                            a.click();
                            setTimeout(() => URL.revokeObjectURL(url), 30000);
                          })
                        }
                      >
                        <Download />
                        <Both first={si} en="Download" si="බාගන්න" />
                      </button>
                    )}
                  </article>
                );
              }}
            />
          ))}
          {groups.length > page && (
            <button onClick={() => more(page + 6)}>
              <Both en="More groups" si="තවත් මතක බලන්න" />
            </button>
          )}
        </section>
      )}
    </main>
  );
}
