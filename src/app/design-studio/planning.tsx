import { Plus, Trash2, ArrowUp, ArrowDown } from "lucide-react";
import {
  entry,
  planners,
  budget,
  money,
  cents,
  type Entry,
  type PlanKind,
} from "./documents";

const keys = ["title", "detail", "value", "note"] as const;
function tracking(kind: PlanKind) {
  return (
    kind === "Wedding Day Checklist" ||
    kind === "Photography Shot List" ||
    kind === "Team Duty Assignment"
  );
}
function Summary({ rows }: { rows: Entry[] }) {
  const b = budget(rows);
  return (
    <div className="doc-sum">
      Estimated: {money(b.estimated)}　 Actual so far: {money(b.actual)}　 Paid:{" "}
      {money(b.paid)}
      <br />
      Projected: {money(b.projected)}　 {b.balance < 0 ? "Overpaid" : "Balance"}
      : LKR {money(Math.abs(b.balance))}
    </div>
  );
}
type Props = { kind: PlanKind; rows: Entry[] };
export function PlanPaper({ kind, rows }: Props) {
  const cash = kind === "Wedding Budget Planner";
  return (
    <>
      {cash && (
        <p>
          All amounts in LKR. Projected costs use estimates where actuals are
          blank.
        </p>
      )}
      {tracking(kind) && (
        <p>
          {rows.filter((r) => r.done).length} of {rows.length} completed
        </p>
      )}
      <table className={cash ? "cost-sheet" : ""}>
        <thead>
          <tr>
            {planners[kind].labels.map((label, i) => (
              <th
                key={label}
                style={{
                  width: (cash ? [31, 23, 23, 23] : [30, 23, 20, 27])[i] + "%",
                }}
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {keys.map((k, j) => (
                <td key={k}>
                  {tracking(kind) && !j ? (r.done ? "[x] " : "[  ] ") : ""}
                  {cash && j ? (r[k] ? money(cents(r[k])) : "—") : r[k]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {cash && <Summary rows={rows} />}
    </>
  );
}
export function PlanFields({
  kind,
  rows,
  onChange,
}: Props & { onChange: (entries: Entry[]) => void }) {
  const plan = planners[kind],
    cash = kind === "Wedding Budget Planner";
  function move(i: number, delta: number) {
    const next = rows.slice();
    next.splice(i + delta, 0, ...next.splice(i, 1));
    onChange(next);
  }
  return (
    <>
      <h2>{kind}</h2>
      {cash && (
        <>
          <p>
            Enter LKR without commas. Leave actual blank to use the estimate.
          </p>
          <Summary rows={rows} />
        </>
      )}
      {kind === "Emergency Contact Sheet" && (
        <p>Share this sheet only with the wedding team.</p>
      )}
      {rows.map((r, i) => {
        const update = (patch: Partial<Entry>) =>
          onChange(rows.map((v, j) => (j === i ? { ...v, ...patch } : v)));
        return (
          <div key={i} className="doc-entry">
            <div className="row">
              <strong className="grow">#{i + 1}</strong>
              {tracking(kind) && (
                <button
                  aria-pressed={r.done}
                  onClick={() => update({ done: !r.done })}
                >
                  {r.done ? "✓ Done" : "Mark done"}
                </button>
              )}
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
                onClick={() => onChange(rows.filter((_, j) => i !== j))}
              >
                <Trash2 />
              </button>
            </div>
            {[0, 2].map((start) => (
              <div className="row" key={start}>
                {keys.slice(start, start + 2).map((key, idx) => {
                  const j = start + idx;
                  return (
                    <label key={key}>
                      {plan.labels[j]}
                      <input
                        value={r[key]}
                        inputMode={
                          cash && j
                            ? "decimal"
                            : plan.labels[j] === "Phone"
                              ? "tel"
                              : "text"
                        }
                        maxLength={cash && j ? 12 : [120, 100, 100, 180][j]}
                        onChange={(e) => update({ [key]: e.target.value })}
                      />
                    </label>
                  );
                })}
              </div>
            ))}
          </div>
        );
      })}
      <button
        disabled={rows.length >= 80}
        onClick={() => onChange([...rows, entry()])}
      >
        <Plus />
        {plan.action}
      </button>
    </>
  );
}
