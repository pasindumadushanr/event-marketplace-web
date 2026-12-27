import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Printer, Save, Shuffle, Plus, X } from "lucide-react";
import { type Draft, fresh, stages, themes } from "./engine";
import { examples, generate, type Puzzle } from "./crossword";

function start(sample: boolean): Draft {
  return {
    ...fresh(0),
    couple: sample ? "Amaya & Kavindu" : "",
    crossword: {
      entries: sample
        ? examples
        : Array.from({ length: 3 }, () => ({ answer: "", clue: "" })),
      variant: 0,
      paper: "A4",
    },
  };
}
export function CrosswordGallery({
  create,
}: {
  create: (draft: Draft) => void;
}) {
  return (
    <>
      <h2>Wedding Crossword</h2>
      <article className="design-preview">
        <div className="cw-preview">
          <Sheet draft={start(true)} solved={false} />
        </div>
        <div>
          <small>CW01 · Reception game</small>
          <h3>
            Our story, <i>in clues.</i>
          </h3>
          <p>
            Let guests piece together the couple’s story. Print a puzzle for
            each table and a separate answer key for the host.
          </p>
          <button className="primary" onClick={() => create(start(false))}>
            Create crossword
          </button>
          <button onClick={() => create(start(true))}>Try 10 clues</button>
        </div>
      </article>
    </>
  );
}
function Sheet({ draft, solved }: { draft: Draft; solved: boolean }) {
  const puzzle = draft.crossword!;
  const result = useMemo(() => generate(puzzle), [puzzle]);
  const [paper, gold, ink] = themes[draft.theme];
  const grid = result.grid;
  if (!grid)
    return (
      <p className="notice" role="status">
        {result.error}
      </p>
    );
  return (
    <div
      className="cw-paper"
      style={{ background: paper, color: ink, borderColor: gold }}
    >
      <small style={{ color: gold }}>
        {solved ? "Host · Answer key" : "The wedding crossword"}
      </small>
      <div className="cw-title">{draft.couple || "Our wedding"}</div>
      <div>
        {draft.date &&
          new Date(draft.date + "T12:00").toLocaleDateString("en-GB", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
      </div>
      <div className="cw-rule" style={{ color: gold }}>
        ◆
      </div>
      <svg
        role="img"
        aria-label={solved ? "Completed crossword" : "Blank crossword"}
        viewBox={`-1 -1 ${grid.width * 30 + 2} ${grid.height * 30 + 2}`}
      >
        {grid.cells.map((c) => (
          <g
            key={c.x + ":" + c.y}
            transform={`translate(${c.x * 30} ${c.y * 30})`}
          >
            <rect
              width="30"
              height="30"
              stroke={ink}
              strokeWidth=".85"
              fill="white"
            />
            {c.number && (
              <text x="2" y="9" fontSize="9" fill={ink}>
                {c.number}
              </text>
            )}
            {solved && (
              <text
                x="16"
                y="23"
                fontWeight="600"
                fontSize="17"
                textAnchor="middle"
                fill={ink}
              >
                {c.char}
              </text>
            )}
          </g>
        ))}
      </svg>
      <div className="cw-clues">
        {[false, true].map((down) => (
          <div key={String(down)}>
            <h3 style={{ color: gold }}>{down ? "Down" : "Across"}</h3>
            {grid.clues
              .filter((c) => c.down === down)
              .map((c) => (
                <p key={c.id}>
                  <strong>{c.number}.</strong>{" "}
                  <span>
                    {puzzle.entries[c.id].clue} ({c.word.length})
                  </span>
                </p>
              ))}
          </div>
        ))}
      </div>
      <footer>One letter per square · Leave out spaces and punctuation</footer>
    </div>
  );
}
export function CrosswordEditor({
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
  const [busy, lock] = useState(false);
  const [message, tell] = useState("");
  const [solved, show] = useState(false);
  const preview = useRef<HTMLDivElement>(null);
  const puzzle = draft.crossword!;
  const dirty = draft !== initial;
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
  function change(patch: Partial<Puzzle>) {
    edit({ crossword: { ...puzzle, ...patch } });
  }
  async function action(print: boolean) {
    lock(true);
    tell("");
    try {
      if (print || draft.status !== "Draft") {
        if (!draft.couple.trim())
          throw Error("Enter the couple’s names first.");
        await document.fonts.ready;
        const board = preview.current?.querySelector<HTMLElement>(".cw-paper");
        if (!board)
          throw Error("Check the clues and answers before continuing.");
        if (
          board.scrollHeight > board.clientHeight + 1 ||
          board.scrollWidth > board.clientWidth + 1
        )
          throw Error("Shorten the names or clues to fit one page.");
      }
      if (print) window.print();
      else {
        await save(draft);
        tell(sample ? "Saved in this tab until refresh." : "Project saved.");
      }
    } catch (e) {
      tell(e instanceof Error ? e.message : "Unable to finish.");
    } finally {
      lock(false);
    }
  }
  return (
    <div className="cw-editor">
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
            Wedding Crossword {sample ? "· Sample" : ""}
          </strong>
          <button disabled={busy} onClick={() => action(false)}>
            <Save /> Save
          </button>
          <button
            className="primary"
            disabled={busy}
            onClick={() => action(true)}
          >
            <Printer /> Print {solved ? "answer key" : "guest puzzle"}
          </button>
        </div>
        {message && (
          <p className="notice" role="status">
            {message}
          </p>
        )}
      </header>
      <div className="desk">
        <fieldset disabled={busy}>
          <h2>Our story</h2>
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
          <div className="row">
            <label>
              Paper
              <select
                value={puzzle.paper}
                onChange={(e) =>
                  change({ paper: e.target.value as Puzzle["paper"] })
                }
              >
                <option>A4</option>
                <option>A3</option>
              </select>
            </label>
            <label>
              Theme
              <select
                value={draft.theme}
                onChange={(e) =>
                  edit({ theme: e.target.value as Draft["theme"] })
                }
              >
                {Object.keys(themes).map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Order stage
            <select
              value={draft.status}
              onChange={(e) => edit({ status: e.target.value })}
            >
              {stages.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <h2>Clues · {puzzle.entries.length}/12</h2>
          <p>
            Mix easy questions with a few surprises. Write clues in Sinhala or
            English. Answers need 2–18 English letters.
          </p>
          {puzzle.entries.map((entry, i) => (
            <div key={i} className="cw-pair">
              <div className="row">
                <small className="grow">Pair {i + 1}</small>
                <button
                  aria-label={"Remove pair " + (i + 1)}
                  disabled={puzzle.entries.length <= 3}
                  onClick={() =>
                    change({
                      entries: puzzle.entries.filter((_, n) => n !== i),
                    })
                  }
                >
                  <X />
                </button>
              </div>
              {(["clue", "answer"] as const).map((field) => (
                <input
                  key={field}
                  aria-label={field + " " + (i + 1)}
                  placeholder={
                    field === "clue" ? examples[i]?.clue || "Clue" : "Answer"
                  }
                  maxLength={field === "clue" ? 80 : 30}
                  value={entry[field]}
                  onChange={(e) =>
                    change({
                      entries: puzzle.entries.map((item, n) =>
                        n === i ? { ...item, [field]: e.target.value } : item,
                      ),
                    })
                  }
                />
              ))}
            </div>
          ))}
          <button
            disabled={puzzle.entries.length >= 12}
            onClick={() =>
              change({ entries: [...puzzle.entries, { clue: "", answer: "" }] })
            }
          >
            <Plus /> Add clue
          </button>
        </fieldset>
        <section className="workspace">
          <div className="row">
            <button aria-pressed={!solved} onClick={() => show(false)}>
              Guest puzzle
            </button>
            <button aria-pressed={solved} onClick={() => show(true)}>
              Answer key
            </button>
            <button
              onClick={() => change({ variant: (puzzle.variant + 1) % 10000 })}
            >
              <Shuffle /> Shuffle
            </button>
          </div>
          <div className="cw-preview" ref={preview}>
            <Sheet draft={draft} solved={solved} />
          </div>
        </section>
      </div>
      <style>
        {"@page {size:" +
          puzzle.paper +
          " portrait;margin:0} @media print {.cw-editor .cw-preview{width:" +
          (puzzle.paper === "A4" ? 209 : 296) +
          "mm}}"}
      </style>
    </div>
  );
}
