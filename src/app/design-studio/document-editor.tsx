import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import { agendaDesigns, agendaArt, type AgendaDesign } from "./agenda-art";
import { PlanPaper, PlanFields } from "./planning";
import {
  ArrowLeft,
  Download,
  Clock3,
  BookOpen,
  Contact,
  ListChecks,
  Users,
  PhoneCall,
  Camera,
  Calculator,
  FileText,
  Receipt,
  Wallet,
  Plus,
  Trash2,
  Printer,
  Save,
} from "lucide-react";
import { fresh, stages, type Draft } from "./engine";
import {
  kinds,
  isPlan,
  newDoc,
  localDate,
  convert,
  checkDoc,
  emptyTask,
  emptyItem,
  schedule,
  money,
  line,
  cents,
  total,
  type StudioDoc,
} from "./documents";
import "./documents.css";

type Create = (draft: Draft) => void;
export function DocumentMenu({
  create,
  wedding,
}: {
  create: Create;
  wedding?: Pick<Draft, "date" | "couple" | "venue"> & { weddingId: string };
}) {
  return (
    <>
      <div className="row">
        <h2 className="grow">Planning &amp; documents</h2>
        <a href="/Nakathata-Professional-A4.docx" download>
          <Download /> Word letterhead (.docx)
        </a>
      </div>
      <div className="doc-menu">
        {kinds.map((kind, i) => {
          const Icon = [
            Clock3,
            BookOpen,
            FileText,
            Receipt,
            Wallet,
            Contact,
            ListChecks,
            Users,
            PhoneCall,
            Camera,
            Calculator,
          ][i];
          return (
            <button
              key={kind}
              onClick={() =>
                create({
                  ...fresh(0),
                  date:
                    wedding?.date ??
                    (kind === "Wedding Timeline" || kind === "Wedding Agenda"
                      ? localDate(1)
                      : ""),
                  couple: wedding?.couple ?? "",
                  venue: wedding?.venue ?? "",
                  doc: {
                    ...newDoc(kind),
                    ...(wedding && { weddingId: wedding.weddingId }),
                  },
                })
              }
            >
              <Icon />
              <strong>{kind}</strong>
              <small>
                {
                  [
                    "Plan the day",
                    "Programme for guests",
                    "Estimate services",
                    "Request payment",
                    "Record payment",
                    "Vendors & arrivals",
                    "Track tasks",
                    "Assign responsibilities",
                    "Key contacts",
                    "Plan photo groups",
                    "Costs & balance",
                  ][i]
                }
              </small>
            </button>
          );
        })}
      </div>
    </>
  );
}

function displayDate(date: string) {
  return date
    ? new Date(date + "T12:00").toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";
}
function clock(s: string) {
  if (!s) return "—";
  const h = Number(s.slice(0, 2));
  return (h % 12 || 12) + s.slice(2) + (h >= 12 ? " PM" : " AM");
}
function DocumentFooter() {
  return (
    <div className="doc-end">
      <span>www.nakathata.lk</span>
      <span>076 076 2353</span>
      <span>hello@nakathata.lk</span>
    </div>
  );
}
function Paper({ draft: d }: { draft: Draft }) {
  const doc = d.doc!,
    timeline = doc.kind === "Wedding Timeline";
  if (doc.kind === "Wedding Agenda")
    return (
      <div className="doc-paper guest-agenda">
        {doc.agendaDesign && doc.agendaDesign !== "basic" && (
          <Image unoptimized loading="eager" className="agenda-art" src={agendaArt(doc.agendaDesign)} alt="" width={630} height={1000} />
        )}
        <div className="agenda-brand">
        <Image
          unoptimized
          loading="eager"
          src="/images/brand/nakathata-gold-horizontal.svg"
          alt="Nakathata.lk"
          width={182}
          height={34}
        />
        </div>
        <h1>Wedding Agenda</h1>
        <h2>{d.couple || "Couple’s names"}</h2>
        <p>{[displayDate(d.date), d.venue].filter(Boolean).join(" · ")}</p>
        <table>
          <thead>
            <tr>
              <th>Time</th>
              <th>Programme</th>
            </tr>
          </thead>
          <tbody>
            {schedule(doc.tasks).map(({ time, activity }, i) => (
              <tr key={i}>
                <td>{clock(time)}</td>
                <td>{activity}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {doc.notes && <div className="doc-notes">{doc.notes}</div>}
        <DocumentFooter />
      </div>
    );
  return (
    <div className="doc-paper">
      <div className="doc-mast">
        <Image
          unoptimized
          src="/images/brand/nakathata-gold-horizontal.svg"
          alt="Nakathata.lk"
          width={205}
          height={38}
        />
        <div>
          {doc.number}
          <br />
          {displayDate(doc.issued)}
        </div>
      </div>
      <h1>{doc.kind}</h1>
      <h2>{d.couple || "Couple’s names"}</h2>
      <p>{[displayDate(d.date), d.venue].filter(Boolean).join("   ·   ")}</p>
      {doc.source && <p>Reference: {doc.source}</p>}
      {isPlan(doc.kind) ? (
        <PlanPaper kind={doc.kind} rows={doc.entries ?? []} />
      ) : timeline ? (
        <table>
          <thead>
            <tr>
              <th style={{ width: "21%" }}>Time</th>
              <th style={{ width: "29%" }}>Activity</th>
              <th style={{ width: "21%" }}>Lead</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {schedule(doc.tasks).map((t, i) => (
              <tr key={i}>
                <td>{clock(t.time)}</td>
                <td>
                  <strong>{t.activity}</strong>
                </td>
                <td>{t.lead}</td>
                <td>{t.notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : doc.kind === "Payment Receipt" ? (
        <>
          <div className="doc-sum">
            Payment received · LKR {money(cents(doc.paid))}
          </div>
          <p>
            Received via {doc.method} on {displayDate(doc.issued)}
          </p>
        </>
      ) : (
        <>
          <table>
            <thead>
              <tr>
                <th style={{ width: "35%" }}>Service</th>
                <th style={{ width: "10%" }}>Qty</th>
                <th>Rate (LKR)</th>
                <th>Amount (LKR)</th>
              </tr>
            </thead>
            <tbody>
              {doc.items.map((item, i) => (
                <tr key={i}>
                  <td>{item.description}</td>
                  <td>{item.quantity}</td>
                  <td>{money(cents(item.rate))}</td>
                  <td>{money(line(item))}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="doc-sum">
            {doc.kind === "Quotation" ? "Estimated total" : "Invoice total"} ·
            LKR {money(total(doc.items))}
          </div>
        </>
      )}
      {doc.notes && <div className="doc-notes">{doc.notes}</div>}
      <DocumentFooter />
    </div>
  );
}

export function DocumentEditor({
  initial,
  saved,
  sample,
  save,
  create,
  close,
}: {
  initial: Draft;
  saved: boolean;
  sample: boolean;
  save: (draft: Draft) => Promise<void>;
  create: Create;
  close: () => void;
}) {
  const [d, set] = useState(initial),
    [exporting, setExporting] = useState<"docx" | "png" | null>(null),
    preview = useRef<HTMLElement>(null),
    [busy, wait] = useState(false),
    [error, warn] = useState("");
  const doc = d.doc!,
    agenda = doc.kind === "Wedding Agenda",
    timeline = doc.kind === "Wedding Timeline" || agenda,
    receipt = doc.kind === "Payment Receipt",
    dirty = !saved || d !== initial;
  const problem = !d.couple.trim()
    ? "Add the couple or client name."
    : timeline && !d.date
      ? "Add the wedding date."
      : checkDoc(doc);
  useEffect(() => {
    if (!dirty) return;
    function protect(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    window.addEventListener("beforeunload", protect);
    return () => window.removeEventListener("beforeunload", protect);
  }, [dirty]);
  function edit(p: Partial<Draft>) {
    warn("");
    set({ ...d, status: "Draft", ...p });
  }
  function change(p: Partial<StudioDoc>) {
    edit({ doc: { ...doc, ...p } });
  }
  async function download(format: "docx" | "png") {
    if (problem) return warn(problem);
    wait(true);
    setExporting(format);
    warn("");
    try {
      const { downloadDocument } = await import("./document-download");
      await downloadDocument(
        preview.current!.querySelector<HTMLElement>(".doc-paper")!,
        d,
        format,
      );
    } catch {
      warn("Download failed. Please retry or use Print / Save PDF.");
    } finally {
      setExporting(null);
      wait(false);
    }
  }
  async function commit() {
    if (problem && d.status !== "Draft") return warn(problem);
    wait(true);
    warn("");
    try {
      await save(d);
    } catch (e) {
      warn(e instanceof Error ? e.message : "Save failed. Please retry.");
    } finally {
      wait(false);
    }
  }
  function field(
    title: string,
    value: string,
    onChange: (value: string) => void,
    max = 80,
    type = "text",
  ) {
    return (
      <label>
        {title}
        <input
          type={type}
          maxLength={max}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
    );
  }
  return (
    <div className="docs">
      <style>{agenda ? "@page {size: A4 portrait; margin: 10mm 0 13mm;}" : "@page {size: A4 portrait; margin: 14mm;}"}</style>
      <header>
        <div className="bar">
          <button
            disabled={busy}
            onClick={() => {
              if (!dirty || confirm("Close without saving your changes?"))
                close();
            }}
          >
            <ArrowLeft /> Studio
          </button>
          <div className="grow">
            <strong>{doc.kind}</strong>
            <small>
              {sample ? "Demo · tab only · " : ""}
              {dirty ? "Unsaved" : "Saved"}
            </small>
          </div>
          <button disabled={busy} onClick={commit}>
            <Save /> {busy && !exporting ? "Saving…" : "Save"}
          </button>
          <button disabled={busy} onClick={() => download("docx")}>
            <Download /> {exporting === "docx" ? "Preparing…" : "Word (.docx)"}
          </button>
          <button disabled={busy} onClick={() => download("png")}>
            <Download /> {exporting === "png" ? "Preparing…" : "Image (.png)"}
          </button>
          <button
            className="primary"
            disabled={busy}
            onClick={async () => {
              if (problem) return warn(problem);
              await document.fonts.ready;
              window.print();
            }}
          >
            <Printer /> Print / Save PDF
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
      </header>
      <div className="doc-body">
        <fieldset disabled={busy}>
          {sample && (
            <p className="notice">
              Demo · Use fictional details only. Saved drafts disappear on
              refresh.
            </p>
          )}
          <h2>
            {timeline || isPlan(doc.kind)
              ? "Wedding details"
              : "Client details"}
          </h2>
          {agenda && <div role="group" aria-label="Agenda design" className="agenda-choices">
            {(Object.keys(agendaDesigns) as AgendaDesign[]).map(key =>
              <button type="button" key={key} aria-pressed={(doc.agendaDesign ?? "basic") === key}
                onClick={()=>change({agendaDesign:key})}>
                <span aria-hidden style={{backgroundImage:key==="basic"?"none":'url("'+agendaArt(key,true)+'")'}}/>
                {agendaDesigns[key]}
              </button>)}
          </div>}
          {field("Couple / client", d.couple, (couple) => edit({ couple }))}
          <div className="row">
            {field(
              "Wedding date",
              d.date,
              (date) => edit({ date }),
              10,
              "date",
            )}
            {field("Venue", d.venue, (venue) => edit({ venue }))}
          </div>
          <div className="row">
            {field(
              "Document no.",
              doc.number,
              (number) => change({ number }),
              40,
            )}
            {field(
              receipt ? "Payment date" : "Issue date",
              doc.issued,
              (issued) => change({ issued }),
              10,
              "date",
            )}
          </div>
          {!timeline &&
            !isPlan(doc.kind) &&
            field(
              "Reference (optional)",
              doc.source,
              (source) => change({ source }),
              40,
            )}

          {isPlan(doc.kind) ? (
            <PlanFields
              kind={doc.kind}
              rows={doc.entries ?? []}
              onChange={(entries) => change({ entries })}
            />
          ) : timeline ? (
            <>
              <div className="row">
                <h2 className="grow">
                  {agenda ? "Guest programme" : "Run of show"}
                </h2>
                <button onClick={() => change({ tasks: schedule(doc.tasks) })}>
                  Sort by time
                </button>
              </div>
              <p>
                Check the sample times against the couple’s confirmed schedule.
                Preview sorts by time automatically.
              </p>
              {doc.tasks.map((t, i) => {
                const patch = (p: Partial<typeof t>) =>
                  change({
                    tasks: doc.tasks.map((v, j) =>
                      i === j ? { ...v, ...p } : v,
                    ),
                  });
                return (
                  <div className="doc-entry" key={i}>
                    <div className="row">
                      {field(
                        "Time",
                        t.time,
                        (time) => patch({ time }),
                        5,
                        "time",
                      )}
                      {field(
                        agenda ? "Programme" : "Activity",
                        t.activity,
                        (activity) => patch({ activity }),
                        100,
                      )}
                      <button
                        aria-label={"Remove event " + (i + 1)}
                        onClick={() =>
                          change({ tasks: doc.tasks.filter((_, j) => j !== i) })
                        }
                      >
                        <Trash2 />
                      </button>
                    </div>
                    {!agenda && (
                      <div className="row">
                        {field("Lead", t.lead, (lead) => patch({ lead }))}
                        {field(
                          "Details / location",
                          t.notes,
                          (notes) => patch({ notes }),
                          200,
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
              <div className="row">
                <button
                  disabled={doc.tasks.length >= 80}
                  onClick={() => change({ tasks: [...doc.tasks, emptyTask()] })}
                >
                  <Plus />
                  Add event
                </button>
                <button
                  onClick={() => {
                    if (
                      confirm(
                        "Clear all events and start with a blank schedule?",
                      )
                    )
                      change({ tasks: [emptyTask()] });
                  }}
                >
                  Start blank
                </button>
              </div>
            </>
          ) : receipt ? (
            <>
              {field(
                "Amount received (LKR)",
                doc.paid,
                (paid) => change({ paid }),
                12,
              )}
              {field(
                "Payment method",
                doc.method,
                (method) => change({ method }),
                60,
              )}
            </>
          ) : (
            <>
              <h2>Services</h2>
              {doc.items.map((item, i) => {
                const patch = (p: Partial<typeof item>) =>
                  change({
                    items: doc.items.map((v, j) =>
                      i === j ? { ...v, ...p } : v,
                    ),
                  });
                return (
                  <div className="doc-entry" key={i}>
                    {field(
                      "Service",
                      item.description,
                      (description) => patch({ description }),
                      150,
                    )}
                    <div className="row">
                      {field(
                        "Qty",
                        item.quantity,
                        (quantity) => patch({ quantity }),
                        3,
                      )}
                      {field(
                        "Unit price (LKR)",
                        item.rate,
                        (rate) => patch({ rate }),
                        12,
                      )}
                      <button
                        aria-label={"Remove service " + (i + 1)}
                        onClick={() =>
                          change({ items: doc.items.filter((_, j) => j !== i) })
                        }
                      >
                        <Trash2 />
                      </button>
                    </div>
                  </div>
                );
              })}
              <button
                disabled={doc.items.length >= 50}
                onClick={() => change({ items: [...doc.items, emptyItem()] })}
              >
                <Plus />
                Add service
              </button>
            </>
          )}
          <label>
            {agenda ? "Message for guests (optional)" : "Notes for print"}
            <textarea
              rows={3}
              maxLength={1000}
              value={doc.notes}
              onChange={(e) => change({ notes: e.target.value })}
            />
          </label>
          <label>
            Stage
            <select
              value={d.status}
              onChange={(e) => edit({ status: e.target.value })}
            >
              {stages.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          {!receipt && !timeline && !isPlan(doc.kind) && (
            <>
              <button
                onClick={() => {
                  if (problem) return warn(problem);
                  if (dirty) return warn("Save this document first.");
                  create({ ...d, status: "Draft", doc: convert(doc) });
                }}
              >
                Create{" "}
                {doc.kind === "Quotation" ? "invoice" : "payment receipt"} from
                saved {doc.kind.toLowerCase()}
              </button>
            </>
          )}
        </fieldset>
        <section className="doc-view" ref={preview}>
          <Paper draft={d} />
        </section>
      </div>
    </div>
  );
}
