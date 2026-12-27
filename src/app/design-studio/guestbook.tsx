import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { artworks, stages, type Draft } from "./engine";
import { ArrowLeft, Printer, Save } from "lucide-react";

type Art = keyof typeof artworks;
const choices = Object.keys(artworks) as Art[];
const src = (art: Art) => "/images/guestbooks/" + art + ".png";

export function GuestbookGallery({ choose }: { choose: (art: Art) => void }) {
  return (
    <>
      <h2>Fingerprint guestbooks</h2>
      <p className="gallery-intro">
        Choose a print, then add the couple’s names. Guests add the colour on
        the wedding day.
      </p>
      <div className="guestbook-options">
        {choices.map((art) => (
          <button key={art} onClick={() => choose(art)}>
            <Image src={src(art)} alt="" width={190} height={285} />
            <h3>{artworks[art]}</h3>
            Select design →
          </button>
        ))}
      </div>
    </>
  );
}

export function GuestbookEditor({
  initial,
  save,
  close,
  sample,
}: {
  initial: Draft;
  save: (draft: Draft) => Promise<void>;
  close: () => void;
  sample: boolean;
}) {
  const [draft, set] = useState(initial);
  const [message, tell] = useState("");
  const [busy, lock] = useState(false);
  const [ready, loaded] = useState("");
  const art = draft.artwork!;
  const dirty = initial !== draft;
  const title = useRef<SVGTextElement>(null);
  const size = draft.nameSize ?? 100;
  const names = draft.couple.trim();
  useLayoutEffect(() => {
    const el = title.current;
    if (!el || !names) return;
    const fit = () => {
      const b = el.getBBox();
      if (!b.width || !b.height) return;
      const scale = Math.min(
        263 / b.width,
        (draft.date ? 34 : 42) / b.height,
        size / 100,
      );
      el.setAttribute(
        "transform",
        `translate(148.5 ${draft.date ? 379 : 386}) scale(${scale}) translate(${-b.x - b.width / 2} ${-b.y - b.height / 2})`,
      );
    };
    fit();
    document.fonts.addEventListener("loadingdone", fit);
    return () => document.fonts.removeEventListener("loadingdone", fit);
  }, [size, names, draft.date]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  function edit(patch: Partial<Draft>) {
    set({ ...draft, status: "Draft", ...patch });
    tell("");
  }
  async function commit() {
    lock(true);
    try {
      await save(draft);
      tell(sample ? "Saved in this tab until refresh." : "Project saved.");
    } catch (e) {
      tell(e instanceof Error ? e.message : "Save failed.");
    } finally {
      lock(false);
    }
  }
  return (
    <>
      <header>
        <div className="bar">
          <button
            disabled={busy}
            onClick={() => {
              if (!dirty || confirm("Discard unsaved changes?")) close();
            }}
          >
            <ArrowLeft /> Back
          </button>
          <strong className="grow">
            {artworks[art]} · {sample ? "Sample" : "Design Studio"}
          </strong>
          <button disabled={busy || !names} onClick={commit}>
            <Save /> Save
          </button>
          <button
            className="primary"
            disabled={busy || !names || ready !== art}
            onClick={async () => {
              await document.fonts.ready;
              window.print();
            }}
          >
            <Printer /> Print
          </button>
        </div>
      </header>
      <div className="desk">
        <fieldset disabled={busy}>
          <h2>Wedding details</h2>
          <label>
            Couple’s names
            <input
              maxLength={80}
              placeholder="Pasindu & Shehara"
              value={draft.couple}
              onChange={(e) => edit({ couple: e.target.value })}
            />
          </label>
          <label>
            Name size · {size}%
            <input
              type="range"
              min="50"
              max="150"
              step="5"
              value={size}
              onChange={(e) => edit({ nameSize: e.target.valueAsNumber })}
            />
          </label>
          <label>
            Wedding date · optional
            <input
              type="date"
              value={draft.date}
              onChange={(e) => edit({ date: e.target.value })}
            />
          </label>
          <label>
            Illustration
            <select
              value={art}
              onChange={(e) => edit({ artwork: e.target.value as Art })}
            >
              {choices.map((a) => (
                <option key={a} value={a}>
                  {artworks[a]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Order stage
            <select
              value={draft.status}
              onChange={(e) => edit({ status: e.target.value })}
            >
              {stages.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <p role="status">{message || (dirty ? "Unsaved changes" : "")}</p>
        </fieldset>
        <section className="workspace">
          <p>A3 portrait · Print at 100% without headers or margins</p>
          <div className="viewport guestbook-view">
            <div className="sheets">
              <svg
                role="img"
                aria-label={artworks[art]}
                viewBox="0 0 297 420"
                width="297mm"
                height="420mm"
              >
                <rect width="297" height="420" fill="white" />
                <image
                  key={art}
                  href={src(art)}
                  x="10"
                  y="9"
                  width="277"
                  height="346"
                  onLoad={() => loaded(art)}
                  onError={() => tell("Artwork failed to load. Please reload.")}
                />
                <text
                  ref={title}
                  fontFamily="StudioScript,StudioSinhala,Georgia,serif"
                  fontSize="26"
                  fill="#452e24"
                >
                  {names}
                </text>
                {draft.date && (
                  <text
                    x="148.5"
                    y="405"
                    textAnchor="middle"
                    fontSize="5"
                    letterSpacing="1"
                    fill="#89581e"
                  >
                    {new Date(draft.date + "T12:00").toLocaleDateString(
                      "en-GB",
                      { day: "numeric", month: "long", year: "numeric" },
                    )}
                  </text>
                )}
              </svg>
            </div>
          </div>
        </section>
      </div>
      <style>{"@page {size: 297mm 420mm; margin:0;}"}</style>
    </>
  );
}
