"use client";
import { DocumentEditor, DocumentMenu } from "./document-editor";
import { MemoriesEditor } from "./memories";
import { newDoc, type Kind } from "./documents";
import { CrosswordEditor, CrosswordGallery } from "./crossword-editor";
import Link from "next/link";
import Image from "next/image";
import navbar from "@/components/home/Navbar.module.css";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ImagePlus,
  SlidersHorizontal,
  QrCode,
  Layers,
  FolderOpen,
  Settings2,
  CircleCheck,
  PanelsTopLeft,
  Clock3,
  Plus,
  ArrowLeft,
  ArrowRight,
  Printer,
  BookOpen,
  Copy,
  LogOut,
  Search,
  Save,
  Users,
  Grid2X2,
  CalendarDays,
  Undo2,
  Redo2,
  FileUp,
  Minus,
  Download,
  ChevronRight,
} from "lucide-react";
import { studioRequest } from "./session";
import { GuestbookEditor, GuestbookGallery } from "./guestbook";
import { services, ServiceArt } from "./service-art";
import { Board, TableArt, overflow } from "./board";
import {
  type Draft,
  type Table,
  fresh,
  artworks,
  defaultHeader,
  templates,
  geometry,
  type Template,
  layout,
  review,
  parseList,
  numberLabel,
  sizes,
  boardSize,
  themes,
  stages,
} from "./engine";
type Summary = Pick<
  Draft,
  "artwork" | "couple" | "venue" | "theme" | "status" | "date" | "faceCount"
> & {
  id: string;
  count: number;
  isCrossword?: boolean;
  docKind?: Kind;
  docNumber?: string;
  weddingId?: string;
};
type Project = { draft: Draft; revision: number; id: string };
const root = "/design-studio",
  api = root + "/projects";
const blank = (draft: Draft): Project => ({ draft, revision: 0, id: "" });
const reason = (e: unknown) =>
  e instanceof Error ? e.message : "Please try again.";
const styles = Object.keys(templates) as Template[];
const sections = [
  "Dashboard",
  "Memories",
  "Create design",
  "Documents",
  "All projects",
  "Template library",
  "Print queue",
  "Completed orders",
  "Settings",
] as const;
type Section = (typeof sections)[number];
const icons = [
  LayoutDashboard,
  QrCode,
  Plus,
  BookOpen,
  FolderOpen,
  Layers,
  Printer,
  CircleCheck,
  Settings2,
];
function NewChart({ create }: { create: (project: Project) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [example, setExample] = useState(false);
  function open(withGuests: boolean) {
    setExample(withGuests);
    dialog.current?.showModal();
  }
  const preview = fresh(15, 10, true);
  const table = preview.tables[0];
  return (
    <>
      <article className="design-preview">
        <div className="preview-sheet" aria-hidden="true">
          <Board draft={preview} plan={layout(preview)} />
        </div>
        <div>
          <small>SC01 · Seating chart</small>
          <h3>
            Find Your Seat, <i>Draw Yourself</i>
          </h3>
          <p>
            Each guest finds their table and draws a portrait beside their name.
          </p>
          <button className="primary" onClick={() => open(false)}>
            Select design <ArrowRight />
          </button>
          <button onClick={() => open(true)}>
            <BookOpen /> Try 150 guests
          </button>
        </div>
      </article>
      <dialog
        ref={dialog}
        className="collection"
        aria-labelledby="choose-layout"
      >
        <div className="row">
          <small className="grow">
            SC01 · Find Your Seat, Draw Yourself {example && " · Sample"}
          </small>
          <button onClick={() => dialog.current?.close()}>Cancel</button>
        </div>
        <h2 id="choose-layout">Choose your table shape</h2>
        <div className="layouts">
          {styles.map((shape) => {
            const { width, height } = geometry(shape, 10, 10, 5);
            return (
              <button
                key={shape}
                onClick={() => {
                  dialog.current?.close();
                  create(blank({ ...fresh(15, 10, example), template: shape }));
                }}
              >
                <svg
                  aria-hidden="true"
                  viewBox={`${-width / 2} ${-height / 2} ${width} ${height}`}
                >
                  <TableArt
                    table={table}
                    shape={shape}
                    theme="Ivory"
                    across={5}
                  />
                </svg>

                <b>{shape}</b>
                <em>{templates[shape]}</em>
              </button>
            );
          })}
        </div>
        <p>Mix different shapes later in Tables &amp; guests.</p>
      </dialog>
    </>
  );
}
const memoriesPath = root + "/memories";
const albumActions = [
  ["access", "QR & links", QrCode],
  ["settings", "Guest access", SlidersHorizontal],
  ["cover", "Couple photos", ImagePlus],
  ["print", "Print QR", Printer],
] as const;
type AlbumAction = typeof albumActions[number][0];

export default function Studio({ sample = false, memoriesHome = false }: { sample?: boolean; memoriesHome?: boolean }) {
  const router = useRouter();
  const [user, setUser] = useState(sample ? "Sample studio" : "");
  const [cards, setCards] = useState<Summary[]>([]);
  const [weddingId,selectWedding]=useState("");
  const weddings = new Map<string,Summary>();
  for(const card of cards){
    const key=card.weddingId||card.id;
    if(card.docKind&&!weddings.has(key)) weddings.set(key,card);
  }
  const wedding=weddings.get(weddingId);
  const [project, setProject] = useState<Project | null>(null);
  const [section, setSection] = useState<Section>(memoriesHome ? "Memories" : "Dashboard");
  const [albumAction, setAlbumAction] = useState<AlbumAction>("access");
  const [loadingOrders, setLoadingOrders] = useState(!sample);
  useEffect(() => {
    if (sample) return;
    const restore = () => {
      setSection(window.location.pathname === memoriesPath ? "Memories" : "Dashboard");
      setStage("");
      setFilter("");
    };
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, [sample]);
  const [gallery, setGallery] = useState("");
  useEffect(() => {
    const sync = () => {
      const hash = window.location.hash;
      setGallery(
        services.some((service) => service.href === hash)
          ? hash
          : "",
      );
      window.scrollTo(0, 0);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  const [stage, setStage] = useState("");
  const [compact, setCompact] = useState(false);
  function go(next: Section, status = "") {
    if (gallery) {
      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search,
      );
      setGallery("");
    }
    if (!sample && (next === "Memories") !== (window.location.pathname === memoriesPath)) {
      window.history.pushState(null, "", next === "Memories" ? memoriesPath : root);
    }
    setSection(next);
    setStage(status);
    setFilter("");
    window.scrollTo(0, 0);
  }
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");
  const [working, setWorking] = useState(false);
  const memory = useRef(new Map<string, Project>());
  useEffect(() => {
    if (sample) return;
    let active = true;
    const expired = () => router.replace(root + "/login");
    window.addEventListener("design-session-expired", expired);
    studioRequest(root + "/session")
      .then(async (result) => {
        if (!active) return;
        if (!result.name) return expired();
        setUser(result.name);
        const results = await studioRequest(api);
        if (active) setCards(results);
      })
      .finally(() => { if (active) setLoadingOrders(false); })
      .catch((e) => {
        if (active) setError(reason(e));
      });
    return () => {
      active = false;
      window.removeEventListener("design-session-expired", expired);
    };
  }, [sample, router]);
  async function open(id: string, copy = false, action: AlbumAction = "access") {
    setError("");
    setWorking(true);
    try {
      const p: Project = sample
        ? memory.current.get(id)
        : await studioRequest(api + "/" + id);
      setAlbumAction(action);
      window.scrollTo(0, 0);
      setProject(
        copy
          ? blank({
              ...p.draft,
              ...(p.draft.doc && {doc:{...p.draft.doc, weddingId:p.draft.doc.weddingId||p.id, number:newDoc(p.draft.doc.kind).number}}),
              status: "Draft",
              couple: p.draft.doc ? p.draft.couple : p.draft.couple.slice(0, 72) + " (copy)",
            })
          : p.draft.doc && !p.draft.doc.weddingId
            ? {...p,draft:{...p.draft,doc:{...p.draft.doc,weddingId:p.id}}}
            : p,
      );
    } catch (e) {
      setError(reason(e));
    } finally {
      setWorking(false);
    }
  }
  async function save(p: Project) {
    const { draft, revision, id } = p;
    const saved = sample
      ? { id: id || crypto.randomUUID(), revision: revision + 1 }
      : await studioRequest(api + (id ? "/" + id : ""), {
          method: id ? "PATCH" : "POST",
          body: JSON.stringify({ draft, revision }),
        });
    const next = { draft, ...saved };
    if (sample) memory.current.set(saved.id, next);
    setCards((current) => [
      {
        id: saved.id,
        artwork: draft.artwork,
        docKind: draft.doc?.kind,
        weddingId:draft.doc?.weddingId,
        docNumber: draft.doc?.number,
        faceCount: draft.faceCount,
        couple: draft.couple,
        theme: draft.theme,
        status: draft.status,
        date: draft.date,
        venue: draft.venue,
        isCrossword: !!draft.crossword,
        count: draft.tables.length,
      },
      ...current.filter((c) => c.id !== saved.id),
    ]);
    if(draft.doc){
      selectWedding(draft.doc.weddingId||saved.id);
      setFilter("");
    }
    setProject(next);
  }
  async function logout() {
    try {
      if (!sample) sessionStorage.removeItem("designStudioToken");
      router.replace(root + "/login");
    } catch (e) {
      setError(reason(e));
    }
  }
  const visible = cards.filter(
    (c) =>
      (!stage || c.status === stage) &&
      (section !== "Documents" || (!!c.docKind && (!weddingId || (c.weddingId||c.id)===weddingId))) &&
      [c.couple, c.date, c.venue, c.status, c.docKind, c.docNumber]
        .join(" ")
        .toLowerCase()
        .includes(filter.toLowerCase()),
  );
  const home = !gallery && section === "Dashboard";
  const orders = visible.filter(c => c.docKind === "Nakathata Memories");
  const metrics = [
    { label: "Total projects", state: "", icon: PanelsTopLeft },
    { label: "Pending approval", state: "Proof sent", icon: Clock3 },
    { label: "Ready to print", state: "Approved", icon: Printer },
    { label: "Completed", state: "Delivered", icon: CircleCheck },
  ];
  const workList =
    !gallery &&
    (home ||
      section === "All projects" ||
      section === "Documents" ||
      section === "Print queue" ||
      section === "Completed orders");
  return (
    <main className={project ? "ds" : "ds studio-home wedding-typography"}>
      {project?.draft.doc?.kind === "Nakathata Memories" ? (
        <MemoriesEditor key={project.id} id={project.id} initial={project.draft} sample={sample}
          saved={!!project.id} save={draft=>save({...project,draft})}
          initialPanel={albumAction}
          close={()=>{setProject(null); if (section !== "Memories") go("Memories"); else window.scrollTo(0,0);}} />
      ) : project?.draft.doc ? (
        <DocumentEditor key={project.draft.doc.number + project.id}
          initial={project.draft} sample={sample} saved={!!project.id}
          save={(draft) => save({...project, draft})}
          create={(draft) => setProject(blank(draft))}
          close={() => setProject(null)} />
      ) : project?.draft.crossword ? (
        <CrosswordEditor
          initial={project.draft}
          save={(draft) => save({ ...project, draft })}
          close={() => setProject(null)}
          sample={sample}
        />
      ) : project?.draft.artwork ? (
        <GuestbookEditor
          initial={project.draft}
          save={(draft) => save({ ...project, draft })}
          close={() => setProject(null)}
          sample={sample}
        />
      ) : project ? (
        <Editor
          initial={project}
          save={save}
          close={() => setProject(null)}
          sample={sample}
        />
      ) : (
        <>
          <header>
            <div className="bar">
              <div className="brand">
                <Link
                  href="/"
                  aria-label="Nakathata.lk home"
                  className={navbar.goldLogo}
                >
                  <Image
                    priority
                    src="/images/brand/nakathata-gold-horizontal.svg"
                    width={244}
                    height={45}
                    alt="Nakathata.lk"
                  />
                </Link>
                <small>Design Studio</small>
              </div>
              <span className="grow" />
              {user && (
                <>
                  <span className="studio-user">{user}</span>
                  <button onClick={logout} aria-label="Sign out">
                    <LogOut />
                  </button>
                </>
              )}
            </div>
          </header>
          <div className="hub">
            {user && (
              <nav aria-label="Design studio">
                {sections.map((item, i) => {
                  const Icon = icons[i];
                  return (
                    <button
                      key={item}
                      aria-current={
                        item === (gallery ? "Template library" : section)
                          ? "page"
                          : undefined
                      }
                      onClick={() =>
                        go(
                          item,
                          item === "Print queue"
                            ? "Approved"
                            : item === "Completed orders"
                              ? "Delivered"
                              : "",
                        )
                      }
                    >
                      <Icon />
                      {item}
                    </button>
                  );
                })}
              </nav>
            )}
            <div className="hub-content">
              {sample && (
                <p className="notice">
                  Local sample · Changes stay in this tab until refresh. Use
                  fictional names only.
                </p>
              )}
              {error && (
                <p role="alert">
                  {error} <Link href="/design-studio/login">Staff login →</Link>
                </p>
              )}
              {!user ? (
                !error && "Checking staff access…"
              ) : (
                <>
                  {!gallery && section === "Memories" && (
                    <section className="memory-hub" aria-label="Nakathata Memories">
                      <div className="row memory-service">
                        <div className="grow">
                          <small>Wedding photo &amp; video albums</small>
                          <h1>Nakathata Memories</h1>
                          <p>Start a new order or choose a couple below to manage their album.</p>
                        </div>
                        <button className="primary" disabled={working || loadingOrders} onClick={()=>{
                          setAlbumAction("access");
                          setProject(blank({...fresh(0),doc:newDoc("Nakathata Memories")}));
                          window.scrollTo(0,0);
                        }}><Plus/> New Memories order</button>
                      </div>
                      {wedding && <button className="reuse-wedding" disabled={working} onClick={()=>{
                        setAlbumAction("access");
                        setProject(blank({...fresh(0),couple:wedding.couple,date:wedding.date,venue:wedding.venue,
                          doc:{...newDoc("Nakathata Memories"),weddingId}}));
                        window.scrollTo(0,0);
                      }}>Use wedding details from {wedding.couple || wedding.date} <ArrowRight/></button>}
                      <div className="row">
                        <h2 className="grow">Saved orders</h2>
                        <input type="search" aria-label="Search Memories orders" placeholder="Couple, date, venue or order no."
                          value={filter} onChange={e=>setFilter(e.target.value)}/>
                      </div>
                      {loadingOrders ? <p role="status">Loading orders…</p> : orders.map(c=>(
                        <article key={c.id}>
                          <div className="row">
                            <div className="grow">
                              <small>{c.docNumber}</small>
                              <h3>{c.couple || "Untitled wedding"}</h3>
                              <p>{[c.date,c.venue].filter(Boolean).join(" · ")}</p>
                            </div>
                            <button disabled={working} className="primary" onClick={()=>open(c.id)}>Open order <ArrowRight/></button>
                          </div>
                          <div className="memory-shortcuts">
                            {albumActions.map(([action,label,Icon])=>(
                              <button key={action} disabled={working} onClick={()=>open(c.id,false,action)}><Icon/>{label}</button>
                            ))}
                          </div>
                        </article>
                      ))}
                      {!loadingOrders && !error && !orders.length && <p className="empty">{filter ? "No matching orders. Try a different name or order number." : "No saved orders yet. Save a new order to set up the QR, gallery and print cards."}</p>}
                    </section>
                  )}
                  {home && (
                    <>
                      <section className="feature">
                        <small>Weddings &amp; events in Sri Lanka</small>
                        <h1>
                          Wedding <i>studio.</i>
                        </h1>
                        <button
                          className="primary"
                          onClick={() => go("Create design")}
                        >
                          <Plus /> Create new design
                        </button>
                      </section>
                      <div className="stats">
                        {metrics.map(({ label, state, icon: Icon }) => (
                          <button
                            key={label}
                            onClick={() =>
                              go(
                                state === "Approved"
                                  ? "Print queue"
                                  : state === "Delivered"
                                    ? "Completed orders"
                                    : "All projects",
                                state,
                              )
                            }
                          >
                            <Icon />
                            <small>{label}</small>
                            <b>
                              {
                                cards.filter(
                                  (c) => !state || c.status === state,
                                ).length
                              }
                            </b>
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                  {(home || (!gallery && section === "Create design")) && (
                    <>
                      <h2>{home ? "Design collection" : "Choose a service"}</h2>
                      <div className="services">
                        {services.map((item) => (
                          <article key={item.title}>
                            <ServiceArt service={item} />
                            <h3>{item.title}</h3>
                            {item.href ? (
                              <a
                                className="browse-designs"
                                href={item.href}
                                aria-label={"View " + item.title + " designs"}
                              >
                                View designs <ArrowRight />
                              </a>
                            ) : (
                              <small>Coming soon</small>
                            )}
                          </article>
                        ))}
                      </div>
                    </>
                  )}
                  {(home || (!gallery && section === "Documents")) && (
                    <>
                      <div className="wedding-picker">
                        <div className="row">
                          <label className="grow">Wedding project
                            <select value={weddingId} onChange={e=>{selectWedding(e.target.value);setFilter("");}}>
                              <option value="">All weddings · Start a new project</option>
                              {Array.from(weddings,([id,c])=>
                                <option value={id} key={id}>{[c.couple||"Untitled",c.date,c.venue,id.slice(0,6)].filter(Boolean).join(" · ")}</option>
                              )}
                            </select>
                          </label>
                          {wedding && <button onClick={()=>{selectWedding("");setFilter("")}}><Plus/> New wedding</button>}
                          {home&&wedding&&<button onClick={()=>go("Documents")}>View wedding documents <ArrowRight/></button>}
                        </div>
                        <p>{wedding?"New documents will use this wedding’s latest saved details. Existing documents stay unchanged.":"Choose a template and save your first document to create a wedding project."}</p>
                      </div>
                      <div className="row memory-service">
                        <QrCode aria-hidden size={36}/>
                        <div className="grow"><h2>Nakathata Memories</h2>
                        <p>Plan a QR photo &amp; video album for {wedding?.couple || "a new wedding"}.</p></div>
                        <button className="primary" onClick={()=>go("Memories")}>Open Memories <ArrowRight/></button>
                      </div>
                      <DocumentMenu wedding={wedding?{...wedding,weddingId}:undefined} create={(draft) => setProject(blank(draft))} />
                    </>
                  )}
                  {(gallery || section === "Template library") && (
                    <>
                      <button
                        onClick={() => go(gallery ? section : "Dashboard")}
                      >
                        <ArrowLeft /> Back to {gallery ? section : "Dashboard"}
                      </button>
                      {(!gallery || gallery === "#crossword") && (
                        <CrosswordGallery
                          create={(draft) => setProject(blank(draft))}
                        />
                      )}
                      {(!gallery || gallery === "#draw-your-seat") && (
                        <>
                          <h2>Draw Your Seat</h2>
                          <p className="gallery-intro">
                            Select a design first. Choose your table shape next.
                          </p>
                          <NewChart create={setProject} />
                        </>
                      )}
                      {(!gallery || gallery === "#draw-yourself") && (
                        <article className="design-preview">
                          <div className="preview-sheet" aria-hidden="true">
                            <FacePreview />
                          </div>
                          <div>
                            <small>DY01 · Portrait guestbook</small>
                            <h3>Draw Yourself</h3>
                            <p>One blank face per guest. No tables or guest list needed.</p>
                            <button className="primary" onClick={() => setProject(blank({ ...fresh(0), faceCount: 150 }))}>
                              Create face board <ArrowRight />
                            </button>
                          </div>
                        </article>
                      )}
                      {(!gallery || gallery === "#fingerprints") && (
                        <GuestbookGallery
                          choose={(artwork) =>
                            setProject(blank({ ...fresh(0), artwork }))
                          }
                        />
                      )}
                    </>
                  )}
                  {!gallery && section === "Settings" && (
                    <>
                      <h2>Studio settings</h2>
                      <label className="compact-setting">
                        <input
                          type="checkbox"
                          checked={compact}
                          onChange={(e) => setCompact(e.target.checked)}
                        />{" "}
                        Compact project list for this session
                      </label>
                    </>
                  )}
                  {workList && (
                    <>
                      <div className="row">
                        <h2 className="grow">
                          {home ? "Recent projects" : section === "Documents" ? "Saved documents" : section}
                        </h2>
                        {home ? (
                          <button onClick={() => go("All projects")}>
                            View all <ArrowRight />
                          </button>
                        ) : (
                          <>
                            {section === "All projects" && (
                              <select
                                aria-label="Order stage"
                                value={stage}
                                onChange={(e) => setStage(e.target.value)}
                              >
                                <option value="">All stages</option>
                                {stages.map((s) => (
                                  <option key={s}>{s}</option>
                                ))}
                              </select>
                            )}
                            <label className="search">
                              <Search />
                              <input
                                aria-label="Search projects"
                                placeholder="Search projects"
                                value={filter}
                                onChange={(e) => setFilter(e.target.value)}
                              />
                            </label>
                          </>
                        )}
                      </div>
                      <div className={compact ? "cards condensed" : "cards"}>
                        {(home ? visible.slice(0, 4) : visible).map((c) => (
                          <article
                            key={c.id}
                            style={{ background: themes[c.theme][0] }}
                          >
                            {!compact && (
                              <p style={{ color: themes[c.theme][1] }}>
                                {c.docKind ?? (c.faceCount ? "Draw Yourself" : c.isCrossword
                                  ? "Wedding Crossword"
                                  : c.artwork
                                    ? artworks[c.artwork]
                                    : "Draw Your Seat · " + c.theme)}
                              </p>
                            )}
                            <small>
                              {c.status}　·　
                              {c.docKind ? c.docNumber : c.faceCount ? c.faceCount + " faces" : c.isCrossword
                                ? "Wedding Crossword"
                                : c.artwork
                                  ? "Fingerprint guestbook"
                                  : c.count + " tables"}
                            </small>
                            <h2>{c.couple || (c.faceCount ? "Draw Yourself" : "Untitled wedding")}</h2>
                            <p>
                              {c.date} {c.venue}
                            </p>
                            <div className="row">
                              <button
                                disabled={working}
                                onClick={() => open(c.id)}
                              >
                                Open <ArrowRight />
                              </button>
                              <button
                                disabled={working}
                                onClick={() => open(c.id, true)}
                              >
                                <Copy /> Duplicate
                              </button>
                            </div>
                          </article>
                        ))}
                      </div>
                      {!visible.length && (
                        <p className="empty">
                          {section === "Documents" ? "No matching documents. Choose a template above to start." : cards.length
                            ? "No matching weddings."
                            : "No saved weddings yet. Start with Draw Your Seat."}
                        </p>
                      )}
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        </>
      )}
    </main>
  );
}
function Editor({
  initial,
  save,
  close,
  sample,
}: {
  initial: Project;
  save: (p: Project) => Promise<void>;
  close: () => void;
  sample: boolean;
}) {
  const [d, set] = useState(initial.draft);
  const [past, setPast] = useState<Draft[]>([]),
    [future, setFuture] = useState<Draft[]>([]);
  const [index, select] = useState(0),
    [tab, switchTab] = useState("Wedding");
  const [raw, paste] = useState(""),
    [cap, setCap] = useState(10),
    [zoom, scale] = useState(100);
  const [busy, setBusy] = useState(false),
    [err, notify] = useState("");
  const [count, changeCount] = useState(15);
  const output = useRef<HTMLDivElement>(null);
  const faces = d.faceCount != null;
  const header = d.header ?? defaultHeader;
  const dirty = d !== initial.draft || !initial.id;
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = true;
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const p = layout(d),
    { issues, guests, duplicates } = review(d);
  if (p.invalid) issues.push("Choose a bigger board. Preview shows Auto.");
  const idx = Math.min(index, d.tables.length - 1),
    table = d.tables[idx];
  function edit(patch: Partial<Draft>) {
    setPast([...past.slice(-39), d]);
    setFuture([]);
    notify("");
    set({
      ...d,
      ...patch,
      ...(!patch.status && d.status !== "Draft" ? { status: "Draft" } : {}),
    });
  }
  function update(t: Partial<Table>) {
    edit({
      tables: d.tables.map((item, i) => (i === idx ? { ...item, ...t } : item)),
    });
  }
  function replace(tables: Table[]) {
    if (d.tables.some(t => t.names.length) && !window.confirm("Replace the current guest list and tables?"))
      return;
    edit({ tables });
    select(0);
    switchTab("Tables");
  }
  async function check() {
    await document.fonts.ready;
    if (issues.length) throw Error(issues[0]);
    const long = overflow(output.current!);
    if (long.length)
      throw Error("Shorten overflowing text: " + long.slice(0, 3).join(", "));
  }
  async function commit(copy = false) {
    setBusy(true);
    notify("");
    try {
      if (faces && issues.length) throw Error(issues[0]);
      if (stages.indexOf(d.status) >= 2) await check();
      await save(
        copy ? blank({ ...d, status: "Draft" }) : { ...initial, draft: d },
      );
    } catch (e) {
      notify(reason(e));
    } finally {
      setBusy(false);
    }
  }
  async function print() {
    try {
      await check();
      if (
        duplicates.length &&
        !window.confirm("Repeated guest names found. Print anyway?")
      )
        return;
      notify("");
      window.print();
    } catch (e) {
      notify(reason(e));
    }
  }
  return (
    <>
      <header>
        <div className="bar">
          <button
            aria-label="Projects"
            onClick={() => {
              if (!dirty || confirm("Leave without saving changes?")) close();
            }}
            disabled={busy}
          >
            <ArrowLeft />
          </button>
          <div className="grow">
            <strong>{d.couple || (faces ? "Draw Yourself" : "New seating chart")}</strong>
            <small>
              {sample ? "Sample · " : ""}
              {dirty ? "Unsaved changes" : "Saved · v" + initial.revision}
            </small>
          </div>
          <button
            disabled={!past.length || busy}
            aria-label="Undo"
            onClick={() => {
              setFuture([d, ...future]);
              set(past[past.length - 1]);
              setPast(past.slice(0, -1));
              notify("");
            }}
          >
            <Undo2 />
          </button>
          <button
            disabled={!future.length || busy}
            aria-label="Redo"
            onClick={() => {
              setPast([...past, d]);
              set(future[0]);
              setFuture(future.slice(1));
              notify("");
            }}
          >
            <Redo2 />
          </button>
          <button disabled={busy || !dirty} onClick={() => commit()}>
            <Save /> Save
          </button>
          <button className="primary" onClick={print}>
            <Printer /> Print / PDF
          </button>
        </div>
      </header>
      <div className="desk">
        <fieldset disabled={busy}>
          <nav>
            {(faces ? ["Wedding"] : ["Wedding", "Tables", "Import"]).map((s, i) => (
              <button
                key={s}
                aria-pressed={tab === s}
                onClick={() => switchTab(s)}
              >
                {
                  [
                    <CalendarDays key="a" />,
                    <Grid2X2 key="b" />,
                    <FileUp key="c" />,
                  ][i]
                }
                {faces ? "Draw Yourself" : s}
              </button>
            ))}
          </nav>
          {!faces && (
            <label>
              Seating chart style
              <select
                value={d.hideGuestNames ? "blank" : "named"}
                onChange={(e) => edit({ hideGuestNames: e.target.value === "blank" })}
              >
                <option value="named">Tables + faces + names</option>
                <option value="blank">Tables + faces only</option>
              </select>
              {d.hideGuestNames && <small>One face per seat. Guest names stay saved but won’t print.</small>}
            </label>
          )}
          {tab === "Wedding" ? (
            <>
              {faces && <>
                <h2>Draw Yourself</h2>
                <label>Guest count
                  <input type="number" min={1} max={2000} step={1}
                    value={d.faceCount || ""}
                    onChange={(e) => edit({ faceCount: Number(e.target.value) })} />
                </label>
                <p>One blank face per guest. Leave the wedding details empty for faces only.</p>
              </>}
              <h2>{faces ? "Wedding details · optional" : "Wedding details"}</h2>
              {(["couple", "date", "venue", "contact"] as const).map((k, i) => (
                <label key={k}>
                  {
                    [
                      "Couple’s names",
                      "Wedding date",
                      "Venue",
                      "WhatsApp · private",
                    ][i]
                  }
                  <input
                    type={k === "date" ? "date" : "text"}
                    maxLength={k === "contact" ? 40 : 80}
                    value={d[k]}
                    onChange={(e) => edit({ [k]: e.target.value })}
                  />
                </label>
              ))}
              {p.showHeader && <details className="header-settings" open>
                <summary>Text size &amp; spacing</summary>
                {(["heading", "names", "details", "spacing"] as const).map(
                  (key, i) => (
                    <label key={key}>
                      <span>
                        {
                          [
                            "Heading",
                            "Couple’s names",
                            "Date & venue",
                            "Line spacing",
                          ][i]
                        }
                      </span>
                      <output>{header[key]}%</output>
                      <input
                        type="range"
                        min={50}
                        max={key === "spacing" ? 200 : 150}
                        step={5}
                        value={header[key]}
                        onChange={(e) =>
                          edit({
                            header: {
                              ...header,
                              [key]: e.target.valueAsNumber,
                            },
                          })
                        }
                      />
                    </label>
                  ),
                )}
                <p>Sizes adjust to fit the space above the {faces ? "faces" : "tables"}.</p>
                <button
                  type="button"
                  onClick={() => edit({ header: defaultHeader })}
                >
                  Reset text settings
                </button>
              </details>}
              <label>
                Order stage
                <select
                  value={d.status}
                  onChange={(e) => edit({ status: e.target.value })}
                >
                  {stages.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              {!faces && <label>
                Default table layout
                <select
                  value={d.template ?? "Classic"}
                  onChange={(e) =>
                    edit({ template: e.target.value as Template })
                  }
                >
                  {styles.map((shape) => (
                    <option key={shape}>{shape}</option>
                  ))}
                </select>
              </label>}
              <h2>Paper & ink</h2>
              <div className="row">
                {(Object.keys(themes) as Draft["theme"][]).map((k) => (
                  <button
                    key={k}
                    aria-pressed={d.theme === k}
                    style={{ background: themes[k][0], color: themes[k][2] }}
                    onClick={() => edit({ theme: k })}
                  >
                    <span style={{ background: themes[k][1] }} />
                    {k}
                  </button>
                ))}
              </div>
              <div role="group" aria-label="Board orientation" className="row">
                {(["Landscape", "Portrait"] as const).map((orientation) => (
                  <button
                    key={orientation}
                    type="button"
                    aria-pressed={(d.orientation ?? "Landscape") === orientation}
                    onClick={() => {
                      if ((d.orientation ?? "Landscape") !== orientation)
                        edit({ orientation });
                    }}
                  >
                    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                      <rect x="2" y="5" width="16" height="10" rx="2"
                        fill="none" stroke="currentColor" strokeWidth="1.5"
                        transform={orientation === "Portrait" ? "rotate(90 10 10)" : undefined}
                      />
                    </svg>
                    {orientation}
                  </button>
                ))}
              </div>
              <label>
                Board size · feet
                <select
                  value={d.size}
                  onChange={(e) => edit({ size: e.target.value })}
                >
                  {sizes.map((s) => (
                    <option key={s} value={s}>
                      {s === "Auto"
                        ? "Auto · recommend a size"
                        : boardSize(s, d.orientation).replace("x", " × ") + " ft"}
                    </option>
                  ))}
                </select>
              </label>
              {!faces && <button onClick={() => switchTab("Tables")}>
                Arrange guests <ChevronRight />
              </button>}
            </>
          ) : null}

          {tab === "Tables" && (
            <>
              <h2>Tables & guests</h2>
              <details open={!guests || d.hideGuestNames}>
                <summary>Set up tables</summary>
                <div className="row">
                  <label>
                    Tables
                    <input
                      type="number"
                      min="1"
                      max="100"
                      value={count || ""}
                      onChange={(e) => changeCount(+e.target.value)}
                    />
                  </label>
                  <label>
                    Seats each
                    <input
                      type="number"
                      min="1"
                      max="20"
                      value={cap || ""}
                      onChange={(e) => setCap(+e.target.value)}
                    />
                  </label>
                </div>
                <button
                  disabled={
                    !Number.isInteger(count) ||
                    count < 1 ||
                    count > 100 ||
                    !Number.isInteger(cap) ||
                    cap < 1 ||
                    cap > 20
                  }
                  onClick={() => replace(fresh(count, cap).tables)}
                >
                  {d.hideGuestNames ? "Create tables with faces" : "Create empty tables"}
                </button>
              </details>
              <label>
                Selected table
                <select value={idx} onChange={(e) => select(+e.target.value)}>
                  {d.tables.map((t, i) => (
                    <option value={i} key={i}>
                      {t.label} · {d.hideGuestNames ? t.capacity + " faces" : t.names.filter(Boolean).length + "/" + t.capacity + " guests"}
                    </option>
                  ))}
                </select>
              </label>
              <div className="row">
                <label>
                  Table label
                  <input
                    maxLength={24}
                    value={table.label}
                    onChange={(e) => update({ label: e.target.value })}
                  />
                </label>
                <label>
                  Capacity
                  <select
                    value={table.capacity}
                    onChange={(e) => update({ capacity: +e.target.value })}
                  >
                    {Array.from({ length: 20 }, (_, i) => (
                      <option key={i}>{i + 1}</option>
                    ))}
                  </select>
                </label>
              </div>
              <label>
                Table shape
                <select
                  value={table.shape ?? ""}
                  onChange={(e) =>
                    update({
                      shape: (e.target.value || undefined) as
                        Template | undefined,
                    })
                  }
                >
                  <option value="">Default · {d.template ?? "Classic"}</option>
                  {styles.map((shape) => (
                    <option key={shape}>{shape}</option>
                  ))}
                </select>
              </label>
              {!d.hideGuestNames && <label>
                Guest names · one per line
                <textarea
                  rows={10}
                  value={table.names.join("\n")}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\r/g, "");
                    update({ names: value ? value.split("\n") : [] });
                  }}
                />
              </label>}
              <div className="row">
                <button
                  disabled={idx === d.tables.length - 1}
                  onClick={() => select(idx + 1)}
                >
                  Next <ArrowRight />
                </button>
                <button
                  disabled={d.tables.length >= 100}
                  onClick={() => {
                    edit({
                      tables: [
                        ...d.tables,
                        {
                          label: numberLabel(d.tables.length),
                          capacity: table.capacity,
                          names: [],
                        },
                      ],
                    });
                    select(d.tables.length);
                  }}
                >
                  + Table
                </button>
                <button
                  disabled={d.tables.length === 1}
                  onClick={() => {
                    if (
                      !table.names.length ||
                      confirm("Remove this table and its guests?")
                    )
                      edit({ tables: d.tables.filter((_, i) => i !== idx) });
                  }}
                >
                  Remove
                </button>
              </div>
            </>
          )}
          {tab === "Import" && (
            <>
              <h2>Bring your guest list</h2>
              <p>
                Paste Excel rows or choose a UTF-8 CSV. Use columns in this
                order: Name, Table, Seat, Capacity. The last two are optional.
              </p>
              <a
                download="Nakathata-guests.csv"
                href="data:text/csv;charset=utf-8,Name%2CTable%2CSeat%2CCapacity%0ANimali%2C01%2C1%2C10%0AAmila%2C01%2C2%2C10%0ASahan%2CVIP%2C1%2C6"
              >
                <Download /> CSV sample
              </a>
              <input
                aria-label="Choose CSV"
                type="file"
                accept=".csv,.tsv,.txt"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    if (f.size > 500000) return notify("File too large.");
                    paste(await f.text());
                  }
                }}
              />
              <label>
                Default seats
                <select value={cap} onChange={(e) => setCap(+e.target.value)}>
                  {Array.from({ length: 20 }, (_, i) => (
                    <option key={i}>{i + 1}</option>
                  ))}
                </select>
              </label>
              <textarea
                aria-label="Guest list"
                rows={10}
                placeholder="Name,Table,Seat,Capacity"
                value={raw}
                onChange={(e) => paste(e.target.value)}
              />
              <button
                className="primary"
                onClick={() => {
                  try {
                    replace(parseList(raw, cap));
                  } catch (e) {
                    notify(reason(e));
                  }
                }}
              >
                <Users /> Import list
              </button>
            </>
          )}
          {err && <p role="alert">{err}</p>}
          {err && initial.id && (
            <button onClick={() => commit(true)}>Save as new draft</button>
          )}
        </fieldset>
        <section className="workspace">
          <div className="row">
            <div className="grow">
              <small>
                {faces ? "Draw Yourself" : d.template ?? "Classic"} · Royal {d.theme}
              </small>
              <h2>
                {faces ? guests + " blank faces" : guests + (d.hideGuestNames ? " faces · " : " guests · ") + d.tables.length + " tables"}
              </h2>
            </div>
            <button
              aria-label="Zoom out"
              disabled={zoom <= 50}
              onClick={() => scale(zoom - 25)}
            >
              <Minus />
            </button>
            <button onClick={() => scale(100)}>{zoom}%</button>
            <button
              aria-label="Zoom in"
              disabled={zoom >= 300}
              onClick={() => scale(zoom + 25)}
            >
              <Plus />
            </button>
          </div>
          <p>
            {p.pages} {p.pages === 1 ? "board" : "boards"} ·{" "}
            {p.size.replace("x", " × ")} ft each · 38 mm faces · Print at 100%,
            no margins or headers
          </p>
          {issues.length > 0 && (
            <p className="notice">
              {issues[0]}{" "}
              {issues.length > 1 ? " + " + (issues.length - 1) + " more" : ""}
            </p>
          )}
          {duplicates.length > 0 && (
            <p className="notice">
              Check repeated names: {duplicates.slice(0, 5).join(", ")}
            </p>
          )}
          <div className="viewport">
            <div className="sheets" ref={output} style={{ width: zoom + "%" }}>
              {(!faces || !issues.length) && p.pageCounts.map((_, i) => (
                <Board key={i} draft={d} plan={p} page={i} />
              ))}
            </div>
          </div>
        </section>
      </div>
      <style>{"@page {size: " + p.w + "mm " + p.h + "mm;margin:0;}"}</style>
    </>
  );
}

function FacePreview() {
  const draft = { ...fresh(0), faceCount: 90 };
  return <Board draft={draft} plan={layout(draft)} />;
}
