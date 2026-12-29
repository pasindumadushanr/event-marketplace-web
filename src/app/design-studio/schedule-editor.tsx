import { useState } from "react";
import { ArrowUp, ArrowDown, Trash2, ClipboardPaste } from "lucide-react";
import { schedule, emptyTask, type StudioDoc, type Task } from "./documents";
import { parseSchedule } from "./schedule-import";

function clock(s: string) {
  if (!s) return "—";
  const h = Number(s.slice(0, 2));
  return (h % 12 || 12) + s.slice(2) + (h >= 12 ? " PM" : " AM");
}
function range(t: Task) {
  return clock(t.time) + (t.end ? " – " + clock(t.end) : "");
}
export function ProgrammeRows({doc}: {doc: StudioDoc}) {
  const agenda = doc.kind === "Wedding Agenda";
  const lead = !agenda && !!doc.showLead;
  const details = !agenda && !!doc.showDetails;
  return (
    <tbody
      className={doc.tasks.length > 20 ? "programme-entry-long" : undefined}
    >
      {(doc.manualOrder ? doc.tasks : schedule(doc.tasks)).map((t, i) =>
        t.kind ? (
          <tr key={i} className={"programme-" + t.kind}>
            <td colSpan={2 + Number(lead) + Number(details)}>
              {t.kind === "note" ? "• " : ""}
              {t.activity}
            </td>
          </tr>
        ) : (
          <tr
            key={i}
            className={t.highlight ? "programme-highlight" : undefined}
          >
            <td>{range(t)}</td>
            <td>{agenda ? t.activity : <strong>{t.activity}</strong>}</td>
            {lead && <td>{t.lead}</td>}
            {details && <td>{t.notes}</td>}
          </tr>
        ),
      )}
    </tbody>
  );
}

type Props = {
  doc: StudioDoc;
  change: (patch: Partial<StudioDoc>) => void;
  apply: (
    tasks: Task[],
    details: ReturnType<typeof parseSchedule>["details"],
  ) => void;
};
export function ScheduleEditor({ doc, change, apply }: Props) {
  const [raw, setRaw] = useState("");
  const [open, setOpen] = useState(false);
  const parsed = parseSchedule(raw);
  const agenda = doc.kind === "Wedding Agenda";
  const rows = doc.tasks;
  function update(tasks: Task[]) {
    change({ tasks, manualOrder: true });
  }
  function insert(index: number, kind?: Task["kind"]) {
    const tasks = rows.slice();
    tasks.splice(index, 0, kind ? { ...emptyTask(), kind } : emptyTask());
    update(tasks);
  }
  function move(i: number, by: number) {
    const tasks = rows.slice();
    tasks.splice(i + by, 0, ...tasks.splice(i, 1));
    update(tasks);
  }
  return (
    <>
      <div className="row">
        <h2 className="grow">{agenda ? "Guest programme" : "Run of show"}</h2>
        <button aria-expanded={open} onClick={() => setOpen(!open)}>
          <ClipboardPaste /> Smart Import
        </button>
      </div>
      {!agenda && (
        <div className="row">
          <label className="crew-toggle">
            <input type="checkbox" checked={!!doc.showLead}
              onChange={(e) => change({ showLead: e.target.checked })} />
            Show Lead
          </label>
          <label className="crew-toggle">
            <input type="checkbox" checked={!!doc.showDetails}
              onChange={(e) => change({ showDetails: e.target.checked })} />
            Show Details
          </label>
        </div>
      )}
      {open && (
        <div className="doc-entry programme-import">
          <label>
            Paste schedule
            <textarea
              rows={7}
              maxLength={30000}
              value={raw}
              onChange={(e) => setRaw(e.target.value)}
              placeholder={
                "# Reception\n11:00 AM – Welcome drink\n1:00–2:00 PM – Outfit change\n• Lunch continues"
              }
            />
          </label>
          <p>
            Use # or *bold* for sections and • for notes. Include AM/PM or use
            24-hour times.
          </p>
          {raw.trim() && (
            <>
              <strong>
                {parsed.tasks.filter((t) => !t.kind).length} events ·{" "}
                {parsed.tasks.filter((t) => t.kind === "section").length}{" "}
                sections ·{" "}
                {parsed.tasks.filter((t) => t.kind === "note").length} notes
              </strong>
              <p>{Object.values(parsed.details).join(" · ")}</p>
              <div className="programme-review">
                {parsed.errors.length ? (
                  <div role="alert">
                    {parsed.errors.map((m, i) => (
                      <p key={i}>{m}</p>
                    ))}
                  </div>
                ) : (
                  parsed.tasks.map((t, i) => (
                    <div key={i}>
                      {t.kind === "section" ? (
                        <strong>{t.activity}</strong>
                      ) : (
                        (t.kind ? "• " : range(t) + " · ") + t.activity
                      )}
                    </div>
                  ))
                )}
              </div>
              <p>
                Replaces all rows and any wedding details shown above. Review
                before saving.
              </p>
              <button
                className="primary"
                disabled={!!parsed.errors.length}
                onClick={() => {
                  if (
                    rows.length &&
                    !confirm(
                      "Replace the current programme with the imported rows and details?",
                    )
                  )
                    return;
                  apply(parsed.tasks, parsed.details);
                  setOpen(false);
                  setRaw("");
                }}
              >
                Apply import
              </button>
            </>
          )}
        </div>
      )}
      <div className="row">
        <button onClick={() => update(schedule(rows))}>Sort by time</button>
        <button
          onClick={() => {
            if (confirm("Clear all rows and start a blank schedule?"))
              update([]);
          }}
        >
          Start blank
        </button>
      </div>
      <p>
        {doc.manualOrder
          ? "Preview follows row order. Sort keeps notes with their events within each section."
          : "Preview sorts by time. Moving or inserting rows switches to manual order."}
      </p>
      {rows.map((t, i) => {
        function patch(p: Partial<Task>) {
          change({ tasks: rows.map((v, j) => (j === i ? { ...v, ...p } : v)) });
        }
        return (
          <div
            key={i}
            className={"doc-entry programme-entry " + (t.kind || "event")}
          >
            <div className="row">
              <strong className="grow">
                {i + 1} ·{" "}
                {t.kind === "section"
                  ? "Section"
                  : t.kind === "note"
                    ? "Note"
                    : "Event"}
              </strong>
              <button
                aria-label={"Move row " + (i + 1) + " up"}
                disabled={!i}
                onClick={() => move(i, -1)}
              >
                <ArrowUp />
              </button>
              <button
                aria-label={"Move row " + (i + 1) + " down"}
                disabled={i === rows.length - 1}
                onClick={() => move(i, 1)}
              >
                <ArrowDown />
              </button>
              <button
                aria-label={"Remove row " + (i + 1)}
                onClick={() => update(rows.filter((_, j) => i !== j))}
              >
                <Trash2 />
              </button>
            </div>
            {!t.kind && (
              <div className="row">
                <label>
                  Start time
                  <input
                    type="time"
                    value={t.time}
                    onChange={(e) => patch({ time: e.target.value })}
                  />
                </label>
                <label>
                  End (optional)
                  <input
                    type="time"
                    value={t.end || ""}
                    onChange={(e) => patch({ end: e.target.value })}
                  />
                </label>
              </div>
            )}
            <label>
              {t.kind === "section"
                ? "Section heading"
                : t.kind === "note"
                  ? "Note"
                  : agenda
                    ? "Programme"
                    : "Activity"}
              <input
                maxLength={100}
                value={t.activity}
                onChange={(e) => patch({ activity: e.target.value })}
              />
            </label>
            {!t.kind && !agenda && (doc.showLead || doc.showDetails) && (
              <div className="row">
                {doc.showLead && <label>
                  Lead
                  <input
                    maxLength={80}
                    value={t.lead}
                    onChange={(e) => patch({ lead: e.target.value })}
                  />
                </label>}
                {doc.showDetails && <label>
                  Details / location
                  <input
                    maxLength={200}
                    value={t.notes}
                    onChange={(e) => patch({ notes: e.target.value })}
                  />
                </label>}
              </div>
            )}
            <div className="row">
              {!t.kind && (
                <button
                  aria-pressed={!!t.highlight}
                  onClick={() => patch({ highlight: !t.highlight })}
                >
                  Highlight
                </button>
              )}
              <select
                aria-label={"Insert at row " + (i + 1)}
                disabled={rows.length >= 80}
                value=""
                onChange={(e) => {
                  const v = e.target.value;
                  insert(
                    i + (v === "section" ? 0 : 1),
                    v === "event"
                      ? undefined
                      : v === "section"
                        ? "section"
                        : "note",
                  );
                }}
              >
                <option value="" disabled>
                  + Insert
                </option>
                <option value="section">Section above</option>
                <option value="event">Event below</option>
                <option value="note">Note below</option>
              </select>
            </div>
          </div>
        );
      })}
      <div className="row">
        {(["section", "event", "note"] as const).map((k) => (
          <button
            key={k}
            disabled={rows.length >= 80}
            onClick={() => insert(rows.length, k === "event" ? undefined : k)}
          >
            Add {k}
          </button>
        ))}
      </div>
      <small>{rows.length} / 80 rows</small>
    </>
  );
}
