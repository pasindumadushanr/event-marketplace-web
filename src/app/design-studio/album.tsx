import { QrCode, Link2, HardDrive, ImagePlus, SlidersHorizontal, Printer } from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { MemoryCard } from "./memory-card";
import { studioRequest } from "./session";

import {
  OptionsForm,
  initialOptions,
  capacity,
  driveSpace,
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
  driveFreeBytes?: number | null;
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
  initialPanel,
  id,
  storage,
  couple,
  date,
  sample,
  lock,
}: {
  id: string;
  storage: string;
  initialPanel: string;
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
  const [panel, show] = useState(initialPanel);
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
  const active = sample || !!album?.active;
  const drive = (album?.storage || storage) === "drive";
  const needsDrive = !sample && drive && !album?.folder;
  const used = (album?.bytes || 0) / 1048576;
  const total = capacity[settings.plan];
  const free = Math.max(0, total - used);
  const savingTo = drive ? "Couple’s Google Drive" : "Nakathata storage";
  const tabs = [
    {id:"access", title:active ? "Guest link & QR" : "Set up QR", hint:active ? "Test & share" : "Connect storage", icon:QrCode},
    {id:"settings", title:"Guest access", hint:editing ? "Unsaved changes" : "Privacy & uploads", icon:SlidersHorizontal},
    {id:"cover", title:"Couple photos", hint:selection ? "Preview only" : "Cover & pre-shoot", icon:ImagePlus},
    {id:"print", title:"Print QR", hint:"Choose a design & PDF", icon:Printer},
  ];
  const stepsRef = useRef<HTMLDivElement>(null);
  const packageRequested = useRef(false);
  useEffect(()=>{
    if(panel!=="settings" || !packageRequested.current)return;
    packageRequested.current=false;
    const details=stepsRef.current?.parentElement?.querySelector<HTMLDetailsElement>(".album-package");
    if(details){
      details.open=true;
      details.scrollIntoView({block:"center"});
      details.querySelector("select")?.focus({preventScroll:true});
    }
  },[panel]);
  function goToStep(next:string){
    navigate(next);
    if(!editing) stepsRef.current?.scrollIntoView({block:"start"});
  }
  async function copyLink(url:string, label:string){
    try {
      await navigator.clipboard.writeText(url);
      notify(label+" copied.");
    } catch {
      warn("Copy the link manually from the address field.");
    }
  }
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
      <div ref={stepsRef} className="album-steps" role="group" aria-label="Wedding album tools">
        {tabs.map(({ id, title, hint, icon: Icon }, index) => (
          <button type="button" key={id} aria-pressed={panel === id}
            disabled={busy} onClick={() => navigate(id)}>
            <Icon size={20} aria-hidden />
            <span className="step-copy">{index+1}. {title}<small>{hint}</small></span>
          </button>
        ))}
      </div>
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
            <button className="primary" onClick={() => goToStep("access")}>
              Return to step 1
            </button>
          </div>
        )}
      {!album && !error && <p role="status">Loading album…</p>}
      {sample && <p>Preview only · No guest files are saved.</p>}
      {panel==="access" && album && (
        <div className="album-overview">
          <div className="album-task">
            <div className="album-caption"><QrCode size={17}/>
              {sample ? "Sample QR" : active ? "Guest QR is on" : needsDrive ? "Google Drive setup" : "Guest QR is off"}
            </div>
            <h2>{sample ? "Try the guest experience" : !active ?
              needsDrive ? "Connect the couple’s Drive" : "Turn on the guest QR" :
              settings.paused ? "Uploads are paused" : "Check the guest page"}</h2>
            {!available && <p>Starting setup locks this order to {savingTo}. To change it first, edit the wedding details above.</p>}
            {active ? <>
              <p>{settings.paused ? "Go to Guest access → Guest access dates & upload pause to resume." :
                "Open the page guests will see. Check the names and privacy before sending the link or printing cards."}</p>
              <div className="album-rule">
                <strong>{settings.privacy==="private"?"Private":settings.privacy==="shared"?"Shared":"Approval first"}</strong>
                {settings.privacy==="private" ? "Guests cannot browse other guests’ uploads." :
                 settings.privacy==="shared" ? "New uploads appear in the guest gallery immediately." :
                 "Only approved uploads appear in the guest gallery."}
                {album.locked && settings.privacy!=="private" && " A PIN is required to view the gallery."}
                {settings.storyLive && " Published couple photos are visible without a PIN."}
              </div>
              {(settings.opens||settings.closes) && <p>Guest access: {settings.opens||"Any start"} – {settings.closes||"No end"} (Sri Lanka)</p>}
              {link && <div className="album-actions">
                <a href={link} target="_blank" rel="noreferrer">Open guest page ↗</a>
                {!sample && <button onClick={()=>copyLink(link,"Guest link")}>Copy guest link</button>}
              </div>}
            </> : needsDrive ? <>
              <ol>
                <li>Create a link and send it privately to the couple.</li>
                <li>Ask them to sign in with Google and allow access.</li>
                <li>Check the connection here, then turn on the QR.</li>
              </ol>
              {album.setup && <label>For the couple only · one use · expires in 30 minutes
                <input readOnly value={album.setup} onFocus={e=>e.target.select()}/>
              </label>}
              <div className="album-actions">
                {album.setup && <button className="primary" onClick={()=>copyLink(album.setup!,"Drive setup link")}>Copy setup link</button>}
                {album.storage && <button disabled={busy} onClick={()=>request()}>Check connection</button>}
                <button className={album.setup?"":"primary"} disabled={busy} onClick={()=>request("enable")}>
                  {album.setup?"Replace setup link":"Create setup link"}
                </button>
              </div>
              <p>Do not print this link or share it with guests.</p>
            </> : <>
              <p>{drive?"Drive connected. Confirm the folder with the couple. ":""}Activate the QR to get a guest link, add couple photos and print cards.</p>
              <button className="primary" disabled={busy} onClick={()=>request("enable")}>Activate guest QR</button>
            </>}
          </div>
          <div className="album-storage">
            <div className="album-caption"><HardDrive size={17}/> Album storage</div>
            <dl>
              <div><dt>Save files to</dt><dd>{savingTo}</dd></div>
              <div><dt>Package</dt><dd>{settings.plan}</dd></div>
              <div><dt>Saved items</dt><dd>{album.files || 0}</dd></div>
            </dl>
            <p>Each photo, video or written wish counts as one item.</p>
            {drive ? <>
              <strong>{needsDrive || sample ? "Uses available Google storage" : driveSpace(album.driveFreeBytes)}</strong>
              <p>{used.toFixed(1)} MB in this album · No package storage cap. Uploads can fill the space shared with Gmail and Google Photos.</p>
              {album.driveFreeBytes != null && album.driveFreeBytes < 104857600 && <p role="alert">Low space. Ask the couple to free up Google storage before more uploads.</p>}
              {!needsDrive && !sample && <button disabled={busy} onClick={()=>request()}>Refresh Drive space</button>}
            </> : <>
            <strong>{free<0.1 && free>0 ? "< 0.1":free.toFixed(1)} MB left</strong>
            <progress aria-label="Album space used" value={Math.min(used,total)} max={total}/>
            <p>{used.toFixed(1)} MB used of {total} MB · Album limit</p>
            </>}
            {available && <button disabled={busy} onClick={()=>{packageRequested.current=true;navigate("settings")}}>{drive ? "Change per-file limits" : "Change storage package"} →</button>}
          </div>
        </div>
      )}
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
              drive={drive}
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
                Private links for the couple and venue screen
              </summary>
              <p>
                The dashboard lets the couple manage their album. Never send it to guests.
                Creating a new link replaces the previous link of that type.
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
      {panel==="access" && album?.storage && !sample && (
        <details>
          <summary>Folder details & QR controls</summary>
          {album.folder && <p>{drive?"Google Drive folder ID":"Storage path"}: <code>{album.folder}</code></p>}
          {album.active && <>
            <p>Turning off the QR stops guest access and the slideshow. Printed codes will not work until you reactivate the album.</p>
            <button disabled={busy} onClick={()=>{if(confirm("Turn off the guest QR and slideshow?"))void request("pause")}}>Turn off guest QR & slideshow</button>
          </>}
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
              goToStep(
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
              ? "Next: Guest access"
              : panel === "settings"
                ? canPrint
                  ? "Next: Couple photos"
                  : "Return to step 1"
                : "Next: Print QR"}{" "}
            →
          </button>
        </div>
      )}
    </div>
  );
}
