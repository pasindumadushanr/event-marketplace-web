import { useEffect, useState } from "react";
import { MemoryCard } from "./memory-card";
import { studioRequest } from "@/lib/invitations";

import {
  OptionsForm,
  initialOptions,
  capacity,
  type Options,
} from "../memories/options";
type Album = {
  revision: number;
  locked: boolean;
  settings: Options;
  issued?: string;
  storage?: string;
  token?: string;
  setup?: string;
  folder?: string;
  files: number;
  bytes: number;
  active?: boolean;
};
export function AlbumPanel({
  id,
  storage,
  couple,
  date,
  sample,
  lock,
}: {
  id: string;
  storage: string;
  couple: string;
  date: string;
  sample: boolean;
  lock: () => void;
}) {
  const [album, set] = useState<Album>();
  const [error, warn] = useState("");
  const [notice, notify] = useState("");
  const [busy, wait] = useState(false);
  const path = "/design-studio/projects/" + id + "/memories";
  async function request(action = "") {
    wait(true);
    warn("");
    notify("");
    try {
      const data = sample
        ? { token: "demo-" + id }
        : await studioRequest(
            path + (action ? "/" + action + "?storage=" + storage : ""),
            action ? { method: "POST" } : {},
          );
      if (data.storage) lock();
      set(data);
    } catch (e) {
      warn(e instanceof Error ? e.message : "Could not load album.");
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) void request();
    });
    return () => {
      cancelled = true;
    };
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  const settings = album?.settings || initialOptions;
  const [issued, setIssued] = useState("");
  async function change(action: string, body: unknown = {}) {
    const data = sample
      ? {
          ...album,
          settings: {
            ...settings,
            ...(body as { options?: Partial<Options> }).options,
          },
          revision: (album?.revision || 0) + 1,
        }
      : await studioRequest(path + "/" + action, {
          method: "POST",
          body: JSON.stringify(body),
        });
    set(data);
    if (data.issued) setIssued(location.origin + "/memories#" + data.issued);
    else if(!data.settings?.slideshow && issued.includes("#screen-")) setIssued("");
    warn("");
    notify(action === "settings" ? "Album settings saved." : "");
  }
  const link = album?.token
    ? window.location.origin +
      "/memories#" +
      album.token +
      (sample ? "?" + new URLSearchParams({ couple }) : "")
    : "";
  return (
    <div className="album-tools">
      {sample ? (
        <p>Sample QR · preview only, no files saved.</p>
      ) : (
        album && (
          <>
            <p>
              {album.active
                ? settings.paused ? "Uploads paused · QR active" : "QR active"
                : album.storage
                  ? "Uploads off"
                  : "Ready for setup"}{" "}
              · {album.files || 0} entries ·{" "}
              {((album.bytes || 0) / 1048576).toFixed(1)} /{" "}
              {capacity[settings.plan]} MB
            </p>
            {album.folder && (
              <p>
                {storage === "drive"
                  ? "Drive connected · verify the folder with the couple before activation."
                  : "Private R2 folder"}{" "}
                <code>{album.folder}</code>
              </p>
            )}
            {album.setup && (
              <label>
                Private couple link · single use, 30 min. Never print this.
                <input
                  readOnly
                  onFocus={(e) => e.target.select()}
                  value={album.setup}
                />
              </label>
            )}
            <button
              disabled={busy}
              className="primary"
              onClick={() => request(album.active ? "pause" : "enable")}
            >
              {album.active
                ? "Disable guest QR & screen"
                : storage === "drive" && !album.folder
                  ? "Create Drive permission link"
                  : "Activate guest QR"}
            </button>
            {album.storage === "drive" && !album.folder && (
              <button disabled={busy} onClick={() => request()}>
                Check connection
              </button>
            )}
          </>
        )
      )}
      {(sample || album?.storage) && (
        <>
          <OptionsForm
            key={album?.revision}
            staff
            value={settings}
            locked={!!album?.locked}
            save={(payload) =>
              change("settings", { ...payload, revision: album?.revision })
            }
          />
          {!sample && (
            <>
              <p>
                Creating a new link replaces the previous link of that type.
                Send the private dashboard only to the couple.
              </p>
              {[
                "manager",
                ...(settings.slideshow && album?.active ? ["screen"] : []),
              ].map((action) => (
                <button
                  key={action}
                  disabled={busy}
                  onClick={async () => {
                    if (!confirm("Replace the existing " + action + " link?"))
                      return;
                    wait(true);
                    try {
                      await change(action);
                    } catch {
                      warn("Could not create link.");
                    } finally {
                      wait(false);
                    }
                  }}
                >
                  {action === "manager"
                    ? "Create private couple link"
                    : "Create slideshow link"}
                </button>
              ))}
              {issued && (
                <label>
                  {issued.includes("#manager-")
                    ? "Private · full album control"
                    : "Screen · approved photos only"}
                  <input
                    readOnly
                    value={issued}
                    onFocus={(e) => e.target.select()}
                  />
                </label>
              )}
            </>
          )}
        </>
      )}
      {notice && <p role="status">{notice}</p>}
      {error && (
        <p role="alert">
          {error}{" "}
          <button disabled={busy} onClick={() => request()}>
            Refresh
          </button>
        </p>
      )}
      {link && (
        <>
          <MemoryCard
            key={album?.revision}
            settings={settings}
            link={link}
            couple={couple}
            date={date}
            sample={sample}
          />
          <p>
            Guest QR · {settings.privacy==="private"?"upload only":settings.privacy==="shared"?"new submissions visible immediately":"approved entries only"}.
            {album?.locked && settings.privacy!=="private" && " Gallery PIN required."}
            {storage==="drive" && " Drive folder sharing is separate."}
          </p>
          <a href={link} target="_blank" rel="noreferrer">
            Open guest page ↗
          </a>
          <button
            onClick={() =>
              navigator.clipboard
                .writeText(link)
                .catch(() => warn("Open the guest page to copy its address."))
            }
          >
            Copy guest link
          </button>
        </>
      )}
    </div>
  );
}
