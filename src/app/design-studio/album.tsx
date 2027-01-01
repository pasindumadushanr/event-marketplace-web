import { QrCode, Link2, HardDrive, ImagePlus, SlidersHorizontal, Printer } from "lucide-react";
import { useEffect, useState } from "react";
import { MemoryCard } from "./memory-card";
import { studioRequest } from "./session";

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
function StoryThumb({src, file}:{src:string;file?:File}){
  const [url,setUrl]=useState("");
  useEffect(()=>{
    let cancelled=false,object="";
    (async()=>{
      try{
        const blob=file || await studioRequest(src,{},"blob");
        if(cancelled)return;
        object=URL.createObjectURL(blob);
        setUrl(object);
      }catch{if(!cancelled)setUrl("error")}
    })();
    return ()=>{cancelled=true;if(object)URL.revokeObjectURL(object)};
  },[src,file]);
  if(!url || url==="error")return <span>{url?"Preview unavailable":"Loading…"}</span>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt="Pre-shoot preview" />;
}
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
  const [editing, setEditing] = useState(false);
  const [panel, show] = useState("access");
  const [selection, select] = useState<File>();
  const [cover, setCover] = useState("");
  const [coverError, setCoverError] = useState("");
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
  const [previews,setPreviews]=useState(new Map<string,File>());
  const [progress,report]=useState("");
  const story=settings.story || [];
  async function addStory(files:File[]){
    if(!album||busy||!files.length||settings.storyLive)return;
    if(files.length+story.length>15||files.some(f=>!f.size||f.size>15*1048576||!["image/jpeg","image/png","image/webp"].includes(f.type))){
      report("Choose up to "+(15-story.length)+" JPG, PNG or WebP photos, each up to 15 MB.");
      return;
    }
    wait(true);notify("");
    let latest=album, count=0;
    try{
      for(const file of files){
        report("Adding photo "+(count+1)+" of "+files.length+"…");
        if(sample){
          const id=crypto.randomUUID();
          setPreviews(old=>new Map(old).set(id,file));
          latest={...latest,settings:{...(latest.settings||settings),story:[...(latest.settings?.story||[]),id]}};
        }else{
          const body=new FormData();
          body.append("revision",String(latest.revision));
          body.append("file",file);
          latest=await studioRequest(path+"/story",{method:"POST",body});
        }
        set(latest);count++;
      }
      report("Review the order, then publish when ready.");
    }catch(e){report(count+" added. "+(e instanceof Error?e.message:"Upload stopped. Refresh before retrying."))}
    finally{wait(false)}
  }
  async function updateStory(ids:string[],storyLive:boolean){
    if(!album || busy)return;
    wait(true);report("");
    try{
      await change("settings",{revision:album.revision,options:{story:ids,storyLive}});
      if(sample)setPreviews(old=>new Map([...old].filter(([id])=>ids.includes(id))));
      report(storyLive?"Story visible to QR guests.":"Story hidden from guests.");
    }catch(e){report(e instanceof Error?e.message:"Refresh and try again.")}
    finally{wait(false)}
  }
  function movePhoto(index:number,step:number){
    const order=[...story];
    order.splice(index+step,0,...order.splice(index,1));
    void updateStory(order,settings.storyLive);
  }
  useEffect(() => {
    let cancelled = false;
    let url = "";
    async function load() {
      setCover("");
      setCoverError("");
      if (!selection && (!settings.cover || sample)) return;
      try {
        const photo =
          selection || (await studioRequest(path + "/cover", {}, "blob"));
        if (cancelled) return;
        url = URL.createObjectURL(photo);
        const img = new Image();
        img.src = url;
        await img.decode();
        if (!cancelled) setCover(url);
      } catch {
        if (!cancelled)
          setCoverError(
            "Cannot display this photo. Try another JPG, PNG or WebP.",
          );
      }
    }
    void load();
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [selection, settings.cover, path, sample]);
  async function publishCover() {
    if (!selection || !album?.active || !cover || editing || sample) return;
    const body = new FormData();
    body.append("file", selection);
    body.append("revision", String(album.revision));
    wait(true);
    setCoverError("");
    notify("");
    try {
      const result = await studioRequest(path + "/cover", {
        method: "POST",
        body,
      });
      set(result);
      select(undefined);
      notify("Cover published. Open the guest page to check it.");
    } catch (e) {
      setCoverError(
        e instanceof Error ? e.message : "Could not publish cover.",
      );
    } finally {
      wait(false);
    }
  }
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
    else if (!data.settings?.slideshow && issued.includes("#screen-"))
      setIssued("");
    warn("");
    notify(action === "settings" ? "Album settings saved." : "");
  }
  const link = album?.token
    ? window.location.origin +
      "/memories#" +
      album.token +
      (sample ? "?" + new URLSearchParams({ couple }) : "")
    : "";
  const available = sample || !!album?.storage;
  const canPrint = !!link && (sample || !!album?.active);
  const tabs = [
    {
      id: "access",
      title: "Guest QR",
      hint: sample
        ? "Sample"
        : album?.active
          ? "On · Links & storage"
          : "Connect & activate",
      icon: QrCode,
    },
    {
      id: "settings",
      title: "Gallery settings",
      hint: editing ? "Unsaved changes" : "Privacy & uploads",
      icon: SlidersHorizontal,
    },
    {
      id: "cover",
      title: "Couple photos",
      hint: selection ? "Preview only" : "Cover & pre-shoot",
      icon: ImagePlus,
    },
    {
      id: "print",
      title: "Print / PDF",
      hint: "8 print formats",
      icon: Printer,
    },
  ];
  function navigate(next: string) {
    if (next === panel) return;
    if (editing) {
      warn("Save or discard your gallery changes before switching sections.");
      return;
    }
    warn("");
    notify("");
    show(next);
  }
  return (
    <div className="album-tools">
      <nav className="album-steps" aria-label="Wedding album tools">
        {tabs.map(({ id, title, hint, icon: Icon }, index) => (
          <button
            type="button"
            key={id}
            aria-pressed={panel === id}
            disabled={busy}
            onClick={() => navigate(id)}
          >
            <Icon size={20} aria-hidden />
            <span>
              {index + 1}. {title}
              <small>{hint}</small>
            </span>
          </button>
        ))}
      </nav>
      {notice && (
        <p role="status" className="album-message">
          {notice}
        </p>
      )}
      {error && (
        <p role="alert" className="album-message">
          {error}
          {!editing && (
            <button disabled={busy} onClick={() => request()}>
              Refresh
            </button>
          )}
        </p>
      )}
      {album &&
        panel !== "access" &&
        !(panel === "settings" ? available : canPrint) && (
          <div className="guest-access">
            <h2>Set up the guest QR first</h2>
            <p>
              {storage === "drive" && !album.folder
                ? "Connect the couple’s Google Drive, then activate the guest QR."
                : "Activate the guest QR to use this section."}
            </p>
            <button className="primary" onClick={() => navigate("access")}>
              Go to Guest QR
            </button>
          </div>
        )}
      {!album && !error && <p role="status">Loading album…</p>}
      {sample && <p>Sample QR · preview only, no files saved.</p>}
      {panel === "access" &&
        (sample ? (
          <div className="guest-access">
            <h2>Preview a wedding album</h2>
            <p>
              Choose gallery settings, try a cover photo or preview a print
              format.
            </p>
          </div>
        ) : (
          album && (
            <div className="guest-access">
              <strong>
                <QrCode aria-hidden="true" />
                Guest QR{" "}
                <span className={album.active ? "is-active" : ""}>
                  {album.active ? "On" : "Off"}
                </span>
                <span>
                  {settings.privacy === "moderated"
                    ? "Approval first"
                    : settings.privacy === "shared"
                      ? "Shared"
                      : "Private"}
                  {album.locked && settings.privacy !== "private"
                    ? " · PIN required"
                    : ""}
                </span>
              </strong>
              {album.active && (
                <p>
                  Check the guest page before sharing the link or printing the
                  QR.
                </p>
              )}
              {settings.paused && (
                <p>Uploads paused. Open Gallery settings to resume uploads.</p>
              )}
              {(settings.opens || settings.closes) && (
                <p>
                  Upload dates: {settings.opens || "Any start"} –{" "}
                  {settings.closes || "No end"} (Sri Lanka)
                </p>
              )}
              {storage === "drive" && !album.folder && (
                <p>
                  Send the Drive permission link to the couple. Once they
                  connect, check the connection here.
                </p>
              )}
              {!album.storage && (
                <p>
                  Setup locks your storage choice and unlocks gallery settings.
                </p>
              )}
              {album.folder && storage === "drive" && !album.active && (
                <p>
                  Drive connected. Confirm the folder with the couple before
                  activation.
                </p>
              )}
              {album.setup && (
                <label>
                  Drive permission only · single use, 30 min. Never print this.
                  <input
                    readOnly
                    onFocus={(e) => e.target.select()}
                    value={album.setup}
                  />
                </label>
              )}
              <div>
                {album.active && link && (
                  <>
                    {" "}
                    <a href={link} target="_blank" rel="noreferrer">
                      Open guest page ↗
                    </a>
                    <button
                      onClick={() =>
                        navigator.clipboard
                          .writeText(link)
                          .then(() => notify("Guest link copied."))
                          .catch(() =>
                            warn("Open the guest page to copy its address."),
                          )
                      }
                    >
                      Copy guest link
                    </button>
                  </>
                )}
                <button
                  disabled={busy}
                  className={album.active ? "" : "primary"}
                  onClick={() => {
                    if (
                      !album.active ||
                      confirm(
                        "Disable the guest QR and slideshow? Printed codes will stop working until you reactivate this album.",
                      )
                    )
                      void request(album.active ? "pause" : "enable");
                  }}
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
              </div>
            </div>
          )
        ))}
      {available && (
        <>
          {panel === "cover" && canPrint && (
            <div className="studio-cover">
              <div>
                <h2>Couple’s cover photo</h2>
                <p>
                  Choose a pre-shoot photo for the top of the guest page. JPG,
                  PNG or WebP · up to 15 MB.
                </p>
                {sample || album?.active ? (
                  <>
                    <label>
                      {settings.cover ? "Replace photo" : "Choose photo"}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        disabled={busy}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          e.target.value = "";
                          if (!file) return;
                          if (
                            !file.size ||
                            file.size > 15*1048576 ||
                            !["image/jpeg", "image/png", "image/webp"].includes(
                              file.type,
                            )
                          ) {
                            setCoverError(
                              "Choose a JPG, PNG or WebP up to 15 MB.",
                            );
                            return;
                          }
                          setCover("");
                          notify("");
                          select(file);
                        }}
                      />
                    </label>
                    {selection && (
                      <>
                        {!sample && (
                          <>
                            <p>
                              Anyone with the QR can see this photo, even in
                              Private mode. It’s also approved for the gallery
                              and slideshow. Previous photos stay in the album.
                            </p>
                            {editing && (
                              <p>Save album settings before publishing.</p>
                            )}
                            <button
                              type="button"
                              className="primary"
                              disabled={busy || editing || !cover}
                              onClick={publishCover}
                            >
                              Publish cover
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => select(undefined)}
                        >
                          Cancel preview
                        </button>
                      </>
                    )}
                  </>
                ) : (
                  <p>Activate the guest QR to upload a cover.</p>
                )}
                {coverError && <p role="alert">{coverError}</p>}
              </div>
              {cover && (
                <div className="studio-cover-photo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={cover} alt="Couple’s cover" />
                  <small>{selection ? "Preview only" : "Current cover"}</small>
                  <strong>{couple}</strong>
                </div>
              )}
            </div>
          )}
          {panel==="cover" && canPrint && (
            <section className="studio-story">
              <strong>PRE-SHOOT · {story.length}/15 · {settings.storyLive?"LIVE":"HIDDEN"}</strong>
              <h2>Our Love Story</h2>
              <p>A separate photo strip below the welcome card. These photos count towards album storage.</p>
              {!settings.storyLive && story.length<15 && <label>Add photos · JPG, PNG or WebP · 15 MB each
                <input type="file" multiple accept="image/jpeg,image/png,image/webp" disabled={busy}
                  onChange={e=>{const files=Array.from(e.target.files||[]);e.target.value="";void addStory(files)}}/>
              </label>}
              {!!story.length && <>
                <div className="studio-story-grid">{story.map((id,i)=><div key={id}>
                  <StoryThumb src={path+"/story/"+id} file={previews.get(id)} />
                  <div>
                    <button aria-label={"Move photo "+(i+1)+" earlier"} disabled={busy||!i} onClick={()=>movePhoto(i,-1)}>←</button>
                    <span>{i+1}</span>
                    <button aria-label={"Move photo "+(i+1)+" later"} disabled={busy||i===story.length-1} onClick={()=>movePhoto(i,1)}>→</button>
                  </div>
                  <button disabled={busy} onClick={()=>{if(confirm("Remove this photo from the story? It stays hidden in the couple’s album and still uses storage."))void updateStory(story.filter(x=>x!==id),settings.storyLive && story.length>1)}}>Remove</button>
                </div>)}</div>
                <p>{settings.storyLive?"Hide the story before adding more photos.":"Anyone with the QR can see published photos, even in Private mode or without the gallery PIN."}</p>
                <button disabled={busy} className="primary" onClick={()=>{
                  if(settings.storyLive||confirm("Show these photos to everyone with the QR, without a PIN?"))void updateStory(story,!settings.storyLive)
                }}>{settings.storyLive?"Hide story":"Publish story"}</button>
              </>}
              <p role="status">{progress}</p>
            </section>
          )}
          {panel === "settings" && (
            <OptionsForm
              key={album?.revision}
              staff
              onEditing={setEditing}
              value={settings}
              locked={!!album?.locked}
              save={(payload) =>
                change("settings", { ...payload, revision: album?.revision })
              }
            />
          )}
          {panel === "access" && !sample && (
            <details>
              <summary>
                <Link2 size={19} />
                Couple dashboard & slideshow links
              </summary>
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
                    ? "Create private dashboard link"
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
            </details>
          )}
        </>
      )}
      {panel === "access" && album?.storage && !sample && (
        <details>
          <summary>
            <HardDrive size={19} />
            Storage · {storage === "drive"
              ? "Google Drive"
              : "Cloudflare R2"} · {settings.plan} · {album.files || 0} entries
          </summary>
          <p>
            {((album.bytes || 0) / 1048576).toFixed(1)} /{" "}
            {capacity[settings.plan]} MB
          </p>
          {album.folder && (
            <p>
              Folder: <code>{album.folder}</code>
            </p>
          )}
        </details>
      )}
      {panel === "print" && canPrint && (
        <>
          <MemoryCard
            saveLayout={async (layout) => {
              wait(true);
              warn("");
              notify("");
              try {
                await change("settings", {
                  options: { layout },
                  revision: album?.revision,
                });
                notify("Print layout saved for this order.");
              } catch (e) {
                warn(e instanceof Error ? e.message : "Could not save layout.");
              } finally {
                wait(false);
              }
            }}
            busy={busy}
            settings={settings}
            link={link}
            couple={couple}
            date={date}
            sample={sample}
          />
          <p>
            Guest QR ·{" "}
            {settings.privacy === "private"
              ? "upload only"
              : settings.privacy === "shared"
                ? "new submissions visible immediately"
                : "approved entries only"}
            .
            {album?.locked &&
              settings.privacy !== "private" &&
              " Gallery PIN required."}
            {storage === "drive" && " Drive folder sharing is separate."}
          </p>
        </>
      )}
      {panel !== "print" && available && (
        <div className="album-next">
          <button
            className="primary"
            disabled={busy || editing}
            onClick={() =>
              navigate(
                panel === "access"
                  ? "settings"
                  : panel === "settings"
                    ? canPrint
                      ? "cover"
                      : "access"
                    : "print",
              )
            }
          >
            {panel === "access"
              ? "Next: Gallery settings"
              : panel === "settings"
                ? canPrint
                  ? "Next: Couple photos"
                  : "Back to Guest QR"
                : "Continue to Print / PDF"}{" "}
            →
          </button>
        </div>
      )}
    </div>
  );
}
