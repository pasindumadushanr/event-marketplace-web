import { useEffect, useState } from "react";
import { ArrowLeft, Camera, Images, Save } from "lucide-react";
import type { Draft } from "./engine";
import "./memories.css";

import { AlbumPanel } from "./album";
export function MemoriesEditor({
  id,
  initial,
  initialPanel,
  saved,
  sample,
  save,
  close,
}: {
  id: string;
  initial: Draft;
  initialPanel: string;
  saved: boolean;
  sample: boolean;
  save: (draft: Draft) => Promise<void>;
  close: () => void;
}) {
  const [draft, setDraft] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [locked, lock] = useState(false);
  const [error, setError] = useState("");
  const doc = draft.doc!;
  const dirty = !saved || draft !== initial;
  useEffect(() => {
    if (!dirty) return;
    function protect(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    window.addEventListener("beforeunload", protect);
    return () => window.removeEventListener("beforeunload", protect);
  }, [dirty]);
  function edit(values: Partial<Draft>) {
    setError("");
    setDraft({ ...draft, ...values, status: "Draft" });
  }
  const testLink =
    "http://127.0.0.1:3098/#" +
    new URLSearchParams({
      couple: draft.couple,
      date: draft.date,
      message: doc.memoryMessage || "",
      storage: doc.memoryStorage || "r2",
    });
  return (
    <div className="memories">
      <header>
        <div className="bar">
          <button
            disabled={busy}
            onClick={() => {
              if (!dirty || confirm("Discard unsaved order changes?")) close();
            }}
          >
            <ArrowLeft /> Memories
          </button>
          <div className="grow">
            <strong>Nakathata Memories</strong>
            <small>
              {doc.number} · {dirty ? "Unsaved changes" : "Order saved"}
            </small>
          </div>
          {dirty && (
            <button
              className="primary"
              disabled={busy}
              onClick={async () => {
                if (!draft.couple.trim() || !draft.date)
                  return setError("Enter the couple’s names and wedding date.");
                setBusy(true);
                try {
                  await save(draft);
                } catch (e) {
                  setError(
                    e instanceof Error ? e.message : "Unable to save order.",
                  );
                } finally {
                  setBusy(false);
                }
              }}
            >
              <Save />
              {busy ? "Saving…" : "Save order"}
            </button>
          )}
        </div>
      </header>
      <div className="wrap memory-workspace">
        {!dirty && (
          <div className="memory-banner">
            <span>Wedding album</span>
            <h1>{draft.couple}</h1>
            <time>
              {new Date(draft.date + "T12:00").toLocaleDateString("en-GB", {
                dateStyle: "long",
              })}
            </time>
          </div>
        )}
        <details open={dirty}>
          <summary>
            {dirty
              ? "Enter the wedding details, then select Save order"
              : "Edit names, date & welcome message"}
          </summary>
          <div className="order-grid">
            <fieldset disabled={busy}>
              <h2>Wedding order</h2>
              {sample && (
                <p className="notice">
                  Demo · Fictional details only. Orders reset on refresh.
                </p>
              )}
              {error && <p role="alert">{error}</p>}
              <label>
                Couple’s names
                <input
                  maxLength={80}
                  value={draft.couple}
                  onChange={(e) => edit({ couple: e.target.value })}
                />
              </label>
              <label>
                Wedding date
                <input
                  type="date"
                  value={draft.date}
                  onChange={(e) => edit({ date: e.target.value })}
                />
              </label>
              <label>
                Venue
                <input
                  maxLength={80}
                  value={draft.venue}
                  onChange={(e) => edit({ venue: e.target.value })}
                />
              </label>
              <label>
                Where should guest photos and videos go?
                <select
                  disabled={locked}
                  value={doc.memoryStorage}
                  onChange={(e) =>
                    edit({
                      doc: {
                        ...doc,
                        memoryStorage:
                          e.target.value === "drive" ? "drive" : "r2",
                      },
                    })
                  }
                >
                  <option value="r2">Nakathata managed · Cloudflare R2</option>
                  <option value="drive">Couple’s Google Drive</option>
                </select>
              </label>
              <p>
                {doc.memoryStorage === "drive"
                  ? "The couple connects their own Google account. Never ask for their password."
                  : "Nakathata stores the files. The couple does not need a Google account."}
              </p>
              <label>
                Guest welcome message
                <textarea
                  rows={3}
                  maxLength={180}
                  value={doc.memoryMessage ?? ""}
                  onChange={(e) =>
                    edit({ doc: { ...doc, memoryMessage: e.target.value } })
                  }
                />
              </label>
              <label>
                Team notes · private
                <textarea
                  rows={3}
                  maxLength={1000}
                  value={doc.notes}
                  onChange={(e) =>
                    edit({ doc: { ...doc, notes: e.target.value } })
                  }
                />
              </label>
            </fieldset>
            <section>
              <small>Welcome message preview</small>
              <article>
                <Camera size={38} strokeWidth={1.25} />
                <h2>{draft.couple || "Couple’s names"}</h2>
                {draft.date && (
                  <time>
                    {new Date(draft.date + "T12:00").toLocaleDateString(
                      "en-GB",
                      { dateStyle: "long" },
                    )}
                  </time>
                )}
                <p>{doc.memoryMessage}</p>
                <button disabled className="primary">
                  <Images /> Share memories
                </button>
              </article>
              {dirty && <p>Save the order to set up the guest QR.</p>}
            </section>
          </div>
        </details>
        {!dirty && (
          <AlbumPanel
            initialPanel={initialPanel}
            id={id}
            storage={doc.memoryStorage || "r2"}
            couple={draft.couple}
            date={draft.date}
            sample={sample}
            lock={() => lock(true)}
          />
        )}
        {sample && process.env.NODE_ENV === "development" && !dirty && (
          <a href={testLink} target="_blank" rel="noreferrer">
            Test guest flow locally · no storage ↗
          </a>
        )}
      </div>
    </div>
  );
}
