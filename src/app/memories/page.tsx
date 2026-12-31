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
type Item = {
  id: string;
  author: string;
  status: string;
  mime: string;
  favorite: boolean;
  wish: string;
  bytes: number;
};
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
        "Unavailable"
      ) : video ? (
        <video src={url} controls controlsList="nodownload" playsInline />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="Wedding memory" />
      )}
    </div>
  );
}
export default function Memories() {
  const [event, set] = useState<Wedding>();
  const [token, key] = useState("");
  const [status, say] = useState("Opening your invitation…");
  const [busy, wait] = useState(false);
  const [items, list] = useState<Item[]>([]);
  const [pin, setPin] = useState("");
  const [access, grant] = useState("");
  const [name, sign] = useState("");
  const [wish, write] = useState("");
  const [filter, select] = useState("all");
  const [index, slide] = useState(0);
  const [page, more] = useState(12);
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
        say("Scan the wedding QR to open this page.");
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
        say("Album unavailable. Check the dates or ask the couple.");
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
          say("Gallery unavailable.");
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
      say(e instanceof Error ? e.message : "Please retry.");
    } finally {
      wait(false);
    }
  }
  async function send(files: File[]) {
    if (!event || !files.length) return;
    if (demo) return say("Preview only · nothing uploaded.");
    let count = 0;
    const errors: string[] = [];
    for (const file of files) {
      say((si ? "යවමින්… " : "Sending ") + file.name);
      if (!file.size || file.size > event.limits.file * 1048576) {
        errors.push(file.name + ": " + event.limits.file + " MB max.");
        continue;
      }
      const body = new FormData();
      body.append("file", file);
      body.append("name", name);
      try {
        await request(token, "", body);
        count++;
      } catch (e) {
        errors.push(
          file.name + ": " + (e instanceof Error ? e.message : "Retry"),
        );
      }
    }
    say(
      [
        count + " / " + files.length + (si ? " යැවුණා." : " uploaded."),
        count ? thanks : "",
        ...errors,
      ].join("\n"),
    );
  }
  const thanks = s.thanks || (si ? "ස්තූතියි!" : "Thank you for sharing our day!");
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
            <p>{event.message}</p>
            <p className="mg-info">
              {si
                ? (
                    {
                      private: "යුවළට පමණක් යැවේ.",
                      shared: "අමුත්තන්ට වහාම පෙනේ.",
                      moderated: "අනුමැතියෙන් පසු අමුත්තන්ට පෙනේ.",
                    } as Record<string, string>
                  )[s.privacy]
                : (
                    {
                      private: "Private · sent to the couple",
                      shared:
                        "Shared · visible immediately in the guest gallery",
                      moderated: "Visible in the guest gallery after approval",
                    } as Record<string, string>
                  )[s.privacy]}
            </p>
            {s.paused ? (
              <p>{si ? "යැවීම නවතා ඇත." : "Uploads are paused."}</p>
            ) : (
              <>
                {s.names !== "anonymous" && (
                  <label>
                    {si ? "ඔබේ නම" : "Your name"}{" "}
                    {s.names === "required"
                      ? "*"
                      : si
                        ? "(අවශ්‍ය නම්)"
                        : "(optional)"}
                    <input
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
                      {si ? "මතක එක් කරන්න" : "Share memories"}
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
                      {si
                        ? "දක්වා. තේරූ විගස යැවේ. අවසර ඇති ගොනු පමණක් යවන්න."
                        : "each. Selecting files uploads them immediately. Only share with permission."}
                    </p>
                  </>
                )}
                {s.wishes && (
                  <details>
                    <summary>
                      {si ? "සුබ පැතුමක් ලියන්න" : "Leave a wedding wish"}
                    </summary>
                    <textarea
                      maxLength={500}
                      value={wish}
                      aria-label="Wedding wish"
                      onChange={(e) => write(e.target.value)}
                    />
                    <button
                      disabled={required || busy || !wish.trim()}
                      onClick={() =>
                        run(async () => {
                          if (!demo)
                            await request(token, "/wish", { wish, name });
                          write("");
                          say(demo ? "Preview only" : thanks);
                        })
                      }
                    >
                      <Heart />
                      {si ? "යවන්න" : "Send wish"}
                    </button>
                  </details>
                )}
              </>
            )}
            {controls && (
              <>
                {event.locked && (
                  <input
                    aria-label="Gallery PIN"
                    placeholder="Gallery PIN"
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
                      list([]);
                      grant("");
                      const data = await request(auth, "/gallery");
                      list(data);
                      grant(auth);
                    })
                  }
                >
                  <Images />
                  {si ? "මතක බලන්න" : "View gallery"}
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
      {access && (
        <section className="mg-gallery">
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
                    more(12);
                  }}
                >
                  {f}
                </button>
              ))}
            </nav>
          )}
          {!shown.length && (
            <p>{si ? "තවම මතක නැත." : "No memories here yet."}</p>
          )}
          <div className="mg-grid">
            {shown.slice(0, page).map((i) => {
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
                  {i.author && <p>{i.author}</p>}
                  {manager && (
                    <>
                      <small>
                        {i.status}
                        {i.favorite ? " ♥" : ""}
                      </small>
                      {i.status !== "approved" && action("approved", "Approve")}
                      {i.status !== "hidden" && action("hidden", "Hide")}
                      {action("favorite", i.favorite ? "Unstar" : "Favourite")}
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
                      {si ? "බාගන්න" : "Download"}
                    </button>
                  )}
                </article>
              );
            })}
          </div>
          {shown.length > page && (
            <button onClick={() => more(page + 12)}>
              {si ? "තවත්" : "Show more"}
            </button>
          )}
        </section>
      )}
    </main>
  );
}
