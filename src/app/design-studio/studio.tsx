"use client";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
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
  Flower2,
  ChevronRight,
} from "lucide-react";
import { studioRequest } from "./session";

import { Board, overflow } from "./board";
import {
  type Draft,
  type Table,
  fresh,
  layout,
  review,
  parseList,
  numberLabel,
  sizes,
  themes,
  stages,
} from "./engine";
type Summary = Pick<Draft, "couple" | "venue" | "theme" | "status" | "date"> & {
  id: string;
  count: number;
};
type Project = { draft: Draft; revision: number; id: string };
const root = "/design-studio",
  api = root + "/projects";
const blank = (draft: Draft): Project => ({ draft, revision: 0, id: "" });
const reason = (e: unknown) =>
  e instanceof Error ? e.message : "Please try again.";
export default function Studio({ sample = false }: { sample?: boolean }) {
  const router = useRouter();
  const [user, setUser] = useState(sample ? "Sample studio" : "");
  const [cards, setCards] = useState<Summary[]>([]);
  const [project, setProject] = useState<Project | null>(null);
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
      .catch((e) => {
        if (active) setError(reason(e));
      });
    return () => {
      active = false;
      window.removeEventListener("design-session-expired", expired);
    };
  }, [sample, router]);
  async function open(id: string, copy = false) {
    setError("");
    setWorking(true);
    try {
      const p: Project = sample
        ? memory.current.get(id)
        : await studioRequest(api + "/" + id);
      setProject(
        copy
          ? blank({
              ...p.draft,
              status: "Draft",
              couple: p.draft.couple.slice(0, 72) + " (copy)",
            })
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
        couple: draft.couple,
        theme: draft.theme,
        status: draft.status,
        date: draft.date,
        venue: draft.venue,
        count: draft.tables.length,
      },
      ...current.filter((c) => c.id !== saved.id),
    ]);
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
  const visible = cards.filter((c) =>
    [c.couple, c.date, c.venue, c.status]
      .join(" ")
      .toLowerCase()
      .includes(filter.toLowerCase()),
  );
  return (
    <main className="ds">
      {project ? (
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
                <Flower2 /> Nakathata.lk <small>Design Studio</small>
              </div>
              <span className="grow" />
              {user && (
                <>
                  <span>{user}</span>
                  <button onClick={logout} aria-label="Sign out">
                    <LogOut />
                  </button>
                </>
              )}
            </div>
          </header>
          <div className="wrap">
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
                <section className="feature">
                  <small>THE SEATING COLLECTION　 /　 SC01</small>
                  <h1>
                    Draw your <i>memory.</i>
                  </h1>
                  <p>Turn the guest list into a wedding keepsake.</p>
                  <div className="row">
                    <button
                      className="primary"
                      onClick={() => setProject(blank(fresh()))}
                    >
                      <Plus /> New seating chart
                    </button>
                    <button
                      onClick={() => setProject(blank(fresh(15, 10, true)))}
                    >
                      <BookOpen /> Try 150 guests
                    </button>
                  </div>
                </section>
                <div className="stats">
                  {["All projects", "Draft", "Proof sent", "Approved"].map(
                    (s, i) => (
                      <button key={s} onClick={() => setFilter(i ? s : "")}>
                        <small>{s}</small>
                        <b>
                          {i
                            ? cards.filter((c) => c.status === s).length
                            : cards.length}
                        </b>
                      </button>
                    ),
                  )}
                </div>
                <div className="row">
                  <h2 className="grow">Wedding projects</h2>
                  <label className="search">
                    <Search />
                    <input
                      placeholder="Search projects"
                      value={filter}
                      onChange={(e) => setFilter(e.target.value)}
                    />
                  </label>
                </div>
                <div className="cards">
                  {visible.map((c) => (
                    <article
                      key={c.id}
                      style={{ background: themes[c.theme][0] }}
                    >
                      <small>
                        {c.status}　·　{c.count} tables
                      </small>
                      <h2>{c.couple || "Untitled wedding"}</h2>
                      <p>
                        {c.date} {c.venue}
                      </p>
                      <div className="row">
                        <button disabled={working} onClick={() => open(c.id)}>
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
                    {cards.length
                      ? "No matching weddings."
                      : "No saved weddings yet. Create a seating chart or try the sample above."}
                  </p>
                )}
              </>
            )}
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
    if (guests && !window.confirm("Replace the current guest list and tables?"))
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
            <strong>{d.couple || "New seating chart"}</strong>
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
            {["Wedding", "Tables", "Import"].map((s, i) => (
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
                {s}
              </button>
            ))}
          </nav>
          {tab === "Wedding" ? (
            <>
              <h2>Wedding details</h2>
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
                        : s.replace("x", " × ") + " ft"}
                    </option>
                  ))}
                </select>
              </label>
              <button onClick={() => switchTab("Tables")}>
                Arrange guests <ChevronRight />
              </button>
            </>
          ) : null}

          {tab === "Tables" && (
            <>
              <h2>Tables & guests</h2>
              <details open={!guests}>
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
                  Create empty tables
                </button>
              </details>
              <label>
                Selected table
                <select value={idx} onChange={(e) => select(+e.target.value)}>
                  {d.tables.map((t, i) => (
                    <option value={i} key={i}>
                      {t.label} · {t.names.filter(Boolean).length}/{t.capacity}{" "}
                      guests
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
                Guest names · one per line
                <textarea
                  rows={10}
                  value={table.names.join("\n")}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\r/g, "");
                    update({ names: value ? value.split("\n") : [] });
                  }}
                />
              </label>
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
              <small>SC01 · Royal {d.theme}</small>
              <h2>
                {guests} guests · {d.tables.length} tables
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
              {p.groups.map((_, i) => (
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
