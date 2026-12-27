export type Entry = { clue: string; answer: string };
export type Puzzle = { entries: Entry[]; variant: number; paper: "A4" | "A3" };
export const examples: Entry[] = [
  { clue: "The bride’s first name", answer: "Amaya" },
  { clue: "The groom’s first name", answer: "Kavindu" },
  { clue: "The city where we met", answer: "Colombo" },
  { clue: "Our first date was at this seaside town", answer: "Galle" },
  { clue: "The hill town where we got engaged", answer: "Ella" },
  { clue: "The month of our wedding", answer: "June" },
  { clue: "The flower in her bouquet", answer: "Lotus" },
  { clue: "Our honeymoon islands", answer: "Maldives" },
  { clue: "Our favourite sport to watch", answer: "Cricket" },
  { clue: "Our first pet was this animal", answer: "Rabbit" },
];
export const letters = (value: string) =>
  value.toUpperCase().replace(/[^A-Z]/g, "");
type Word = { id: number; x: number; y: number; down: boolean; word: string };
type Cell = {
  x: number;
  y: number;
  char: string;
  down: boolean;
  shared: boolean;
};
const key = (x: number, y: number) => x + 1000 * y;
function build(words: string[], attempt: number) {
  const cells = new Map<number, Cell>();
  const placed: Word[] = [];
  let left = 0,
    right = 0,
    top = 0,
    bottom = 0;
  function add(move: Word) {
    placed.push(move);
    for (let i = 0; i < move.word.length; i++) {
      const x = move.x + (move.down ? 0 : i),
        y = move.y + (move.down ? i : 0);
      const old = cells.get(key(x, y));
      if (old) old.shared = true;
      else
        cells.set(key(x, y), {
          x,
          y,
          char: move.word[i],
          down: move.down,
          shared: false,
        });
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  const first = attempt % words.length;
  add({ id: first, word: words[first], down: false, x: 0, y: 0 });
  while (placed.length < words.length) {
    let best: Word | undefined,
      score = -Infinity;
    for (let n = 0; n < words.length; n++) {
      const id = (n + attempt) % words.length,
        word = words[id];
      if (placed.some((p) => p.id === id)) continue;
      for (const anchor of cells.values()) {
        if (anchor.shared) continue;
        const down = !anchor.down,
          dx = down ? 0 : 1,
          dy = down ? 1 : 0;
        for (
          let j = word.indexOf(anchor.char);
          j !== -1;
          j = word.indexOf(anchor.char, j + 1)
        ) {
          const x = anchor.x - j * dx,
            y = anchor.y - j * dy;
          const w =
            Math.max(right, x + dx * (word.length - 1)) - Math.min(left, x) + 1;
          const h =
            Math.max(bottom, y + dy * (word.length - 1)) - Math.min(top, y) + 1;
          if (
            w > 21 ||
            h > 21 ||
            cells.has(key(x - dx, y - dy)) ||
            cells.has(key(x + dx * word.length, y + dy * word.length))
          )
            continue;
          let crossings = 0,
            valid = true;
          for (let i = 0; i < word.length; i++) {
            const a = x + i * dx,
              b = y + i * dy,
              c = cells.get(key(a, b));
            if (c) {
              if (c.shared || c.down === down || c.char !== word[i]) {
                valid = false;
                break;
              }
              crossings++;
            } else if (
              cells.has(key(a + dy, b + dx)) ||
              cells.has(key(a - dy, b - dx))
            ) {
              valid = false;
              break;
            }
          }
          if (!valid) continue;
          const rank =
            crossings * 60 +
            word.length * 3 -
            Math.max(w, h) * 2 -
            Math.abs(w - h) +
            6 * Math.sin(attempt * 37 + x * 31 + y * 11 + id * 17);
          if (rank > score) {
            score = rank;
            best = { id, word, x, y, down };
          }
        }
      }
    }
    if (!best) break;
    add(best);
  }
  const starts = new Map<number, number>();
  const clues = placed
    .sort((a, b) => a.y - b.y || a.x - b.x)
    .map((p) => {
      const k = key(p.x, p.y);
      if (!starts.has(k)) starts.set(k, starts.size + 1);
      return { ...p, number: starts.get(k)! };
    });
  return {
    width: right - left + 1,
    height: bottom - top + 1,
    clues,
    cells: Array.from(cells, ([k, c]) => ({
      ...c,
      x: c.x - left,
      y: c.y - top,
      number: starts.get(k),
    })),
  };
}
export function generate({ entries, variant }: Puzzle) {
  const words = entries.map((e) => letters(e.answer));
  const invalid = entries.findIndex(
    (e, i) =>
      !e.clue.trim() ||
      !/^[A-Za-z '\u2019-]+$/.test(e.answer) ||
      words[i].length < 2 ||
      words[i].length > 18,
  );
  if (invalid !== -1)
    return {
      error:
        "Check pair " +
        (invalid + 1) +
        ": add a clue and 2–18 English letters.",
    };
  if (entries.length < 3 || entries.length > 12)
    return { error: "Use 3–12 clues." };
  if (new Set(words).size !== words.length)
    return { error: "Use each answer only once." };
  let best = build(words, variant);
  for (let i = 1; i < 24 && best.clues.length < words.length; i++) {
    const next = build(words, variant + i);
    if (next.clues.length > best.clues.length) best = next;
  }
  const missing = words.filter((_, id) => !best.clues.some((p) => p.id === id));
  if (missing.length)
    return {
      error:
        "Could not connect: " +
        missing.join(", ") +
        ". Shuffle or use answers with shared letters.",
    };
  return { grid: best };
}
