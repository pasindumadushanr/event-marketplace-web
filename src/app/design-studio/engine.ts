export const artworks = {
  peacock: "Royal Peacock",
  balloon: "Hot Air Balloon",
  wave: "Ocean Wave",
};
export const templates = {
  Classic: "Compact rows for large guest lists",
  Round: "Guests circle the table clockwise",
  Square: "Guests along all four sides",
  Banquet: "Two sides of a long table",
};
export type Template = keyof typeof templates;
export type Table = {
  label: string;
  capacity: number;
  names: string[];
  shape?: Template;
};
export const themes = {
  Ivory: ["#fffcf3", "#9a7033", "#412e20"],
  Rose: ["#fff6f7", "#a45466", "#4d2333"],
  Sage: ["#f7faf1", "#637952", "#233d31"],
};
export const sizes = ["Auto", "3x2", "4x3", "5x3", "5x4", "6x4"];
export const stages = [
  "Draft",
  "Proof sent",
  "Approved",
  "Printed",
  "Delivered",
];
export type Draft = {
  doc?: import("./documents").StudioDoc;
  faceCount?: number;
  hideGuestNames?: boolean;
  crossword?: import("./crossword").Puzzle;
  artwork?: keyof typeof artworks;
  nameSize?: number;
  header?: { heading: number; names: number; details: number; spacing: number };
  template?: Template;
  couple: string;
  venue: string;
  contact: string;
  date: string;
  theme: keyof typeof themes;
  size: string;
  orientation?: "Landscape" | "Portrait";
  status: string;
  tables: Table[];
};
export const numberLabel = (i: number) => String(i + 1).padStart(2, "0");
export function fresh(n = 15, capacity = 10, sample = false): Draft {
  return {
    couple: sample ? "Amaya & Kavindu" : "",
    venue: sample ? "Galle Face Hotel, Colombo" : "",
    date: sample ? "2027-06-12" : "",
    theme: "Ivory",
    size: "Auto",
    status: "Draft",
    contact: "",
    tables: Array.from({ length: n }, (_, i) => ({
      label: numberLabel(i),
      capacity,
      names: sample
        ? Array.from(
            { length: capacity },
            (_, j) =>
              [
                "Nimali",
                "Amila",
                "Kavya",
                "Sahan",
                "Thilini",
                "Anura",
                "Nethmi",
                "Ashan",
                "Dinuli",
                "Ruwan",
                "Shanika",
                "Dilan",
                "Janani",
                "Tharindu",
                "Malini",
              ][i % 15] +
              " " +
              [
                "Perera",
                "Silva",
                "Fernando",
                "De Silva",
                "Dias",
                "Peiris",
                "Kumara",
                "Samarasinghe",
                "Jayawardena",
                "Daniel",
              ][j % 10],
          )
        : [],
    })),
  };
}
// All geometry is in physical millimetres. Never shrink drawing slots to fit.
export function geometry(
  shape: Template,
  capacity: number,
  count: number,
  across: number,
) {
  if (shape === "Round") {
    // Place ten guests in symmetric pairs above and below the table.
    // This keeps the widest seats on the sides, leaving room for a third row.
    const offset = capacity === 10 ? 0.5 : 0;
    const ring = Array.from({ length: capacity }, (_, j) => {
      const angle = ((j + offset) * 2 * Math.PI) / capacity;
      return { x: Math.sin(angle), y: -Math.cos(angle) };
    });
    // Two upright guest boxes only need clearance along ONE axis.
    // Size the whole ring, including any seats not yet assigned.
    let radius = 88;
    for (let i = 0; i < capacity; i++) {
      for (let j = 0; j < i; j++) {
        radius = Math.max(
          radius,
          Math.min(
            51 / Math.abs(ring[i].x - ring[j].x),
            78 / Math.abs(ring[i].y - ring[j].y),
          ),
        );
      }
    }
    radius = Math.ceil(radius);
    const extent = (axis: "x" | "y") =>
      Math.ceil(
        radius * Math.max(...ring.map((point) => Math.abs(point[axis]))),
      );
    return {
      width: extent("x") * 2 + 66,
      height: extent("y") * 2 + 90,
      seats: ring.slice(0, count).map(({ x, y }) => ({
        x: radius * x,
        y: radius * y - 36,
      })),
    };
  }
  if (shape === "Square") {
    const side = squareSide(capacity);
    const seats: { x: number; y: number }[] = [];
    // Distribute extra seats on opposite sides first, then walk clockwise.
    for (const edge of [0, 1, 2, 3]) {
      const n =
        Math.floor(capacity / 4) + Number([0, 2, 1, 3][edge] < capacity % 4);
      for (let j = 0; j < n; j++) {
        const pos = j - (n - 1) / 2;
        const sign = edge < 2 ? 1 : -1;
        seats.push(
          edge % 2
            ? { x: sign * (side / 2 + 30), y: sign * pos * 78 - 36 }
            : { x: sign * pos * 51, y: -sign * (side / 2 + 42) - 36 },
        );
      }
    }
    return {
      width: side + 124,
      height: side + 174,
      seats: seats.slice(0, count),
    };
  }
  const long = shape === "Banquet";
  const columns = long ? Math.ceil(capacity / 2) : across;
  const height = long ? 210 : Math.ceil(capacity / across) * 78 + 43;
  return {
    width: Math.max(long ? 120 : 0, columns * 51 + 14),
    height,
    seats: Array.from({ length: count }, (_, j) => {
      const row = Math.floor(j / columns);
      const occupied = Math.min(columns, count - row * columns);
      return {
        x: ((j % columns) - (occupied - 1) / 2) * 51 * (long && row ? -1 : 1),
        y: long ? (row ? 26 : -98) : 41 + row * 78 - height / 2,
      };
    }),
  };
}
export function squareSide(capacity: number) {
  return Math.max(
    90,
    Math.ceil(capacity / 4) * 51,
    Math.floor((capacity + 1) / 4) * 78,
  );
}
export function boardSize(size: string, orientation: Draft["orientation"]) {
  return orientation === "Portrait" ? size.split("x").reverse().join("x") : size;
}
export function layout(d: Draft) {
  const faces = d.faceCount != null;
  const count = faces ? Math.min(2000, Math.max(1, Math.trunc(d.faceCount!))) : d.tables.length;
  const biggest = Math.max(1, ...d.tables.map((t) => t.capacity));
  const across = Math.min(5, Math.ceil(biggest / Math.ceil(biggest / 5)));
  const cards = d.tables.map((t) =>
    geometry(t.shape ?? d.template ?? "Classic", t.capacity, 0, across),
  );
  const cardW = faces ? 50 : Math.max(...cards.map((c) => c.width)),
    cardH = faces ? 58 : Math.max(...cards.map((c) => c.height));
  const showHeader = !faces || !!(d.couple.trim() || d.date || d.venue.trim());
  const top = showHeader ? 116 : 36;
  const options = sizes.slice(1).map((base) => {
    const size = boardSize(base, d.orientation);
    const [w, h] = size.split("x").map((x) => Number(x) * 304.8);
    const cols = Math.floor((w - 40 + 10) / (cardW + 10)),
      rows = Math.floor((h - top - 36 + 10) / (cardH + 10));
    const per = cols * rows;
    return {
      size,
      w,
      h,
      cols,
      rows,
      per,
      pages: per ? Math.ceil(count / per) : Infinity,
    };
  });
  const auto = options
    .filter((o) => o.per)
    .sort((a, b) => a.pages - b.pages || a.w * a.h - b.w * b.h)[0];
  const requested = boardSize(d.size, d.orientation);
  const selected = options.find((o) => o.size === requested) ?? auto;
  const picked = selected.per ? selected : auto;
  const start = (i: number) => Math.floor((i * count) / picked.pages);
  const pageCounts = Array.from({ length: picked.pages }, (_, i) => start(i + 1) - start(i));
  const groups = pageCounts.map((_, i) => d.tables.slice(start(i), start(i + 1)));
  return { ...picked, cardW, cardH, across, groups, pageCounts, top, showHeader, invalid: !selected.per };
}
export function faceGrid(plan: ReturnType<typeof layout>, page: number) {
  const count = plan.pageCounts[page];
  const height = plan.h - plan.top - 36;
  const width = plan.w - 40;
  const cols = Math.min(plan.cols, count, Math.max(
    Math.ceil(count / plan.rows), Math.round(Math.sqrt(count * width / height * 68 / 60)),
  ));
  const rows = Math.ceil(count / cols);
  const dx = Math.min(100, (width + 10) / cols);
  const dy = Math.min(112, (height + 10) / rows);
  return Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / cols);
    const n = Math.min(cols, count - row * cols);
    return {
      x: plan.w / 2 + (i % cols - (n - 1) / 2) * dx,
      y: plan.top + height / 2 + (row - (rows - 1) / 2) * dy - 27,
    };
  });
}
export const defaultHeader = {
  heading: 100,
  names: 100,
  details: 100,
  spacing: 100,
};

// Use the tightest sheet so every printed page has matching typography.
export function headerLayout(d: Draft, plan: ReturnType<typeof layout>) {
  const settings = d.header ?? defaultHeader;
  const rows = Math.ceil(
    Math.max(...plan.pageCounts) / plan.cols,
  );
  const firstRow = d.faceCount != null ? plan.top : 116 + (plan.h - 152 - rows * (plan.cardH + 10) + 10) / 2;
  const heading = Math.min((31 * settings.heading) / 100, (plan.w - 420) / 15);
  const names = d.couple.trim() ? (60 * settings.names) / 100 : 0;
  const details = d.date || d.venue ? (14 * settings.details) / 100 : 0;
  const gap = (11 * settings.spacing) / 100;
  const nameTop = 10 + gap + heading + gap;
  const detailTop = nameTop + names + (names ? gap : 0);
  const total = details
    ? detailTop + details * 1.4
    : nameTop + names - (names ? 0 : gap);
  const available = firstRow - 28;
  const scale = Math.min(1, available / total);
  return {
    top: 20 + (available - total * scale) / 2,
    scale,
    heading,
    names,
    details,
    nameTop,
    detailTop,
    headingY: 10 + gap + heading * 0.76,
  };
}
export function review(d: Draft) {
  const issues: string[] = [],
    labels = new Set<string>(),
    seen = new Set<string>(),
    duplicates = new Set<string>();
  let guests = 0;
  if (d.faceCount != null) {
    if (!Number.isInteger(d.faceCount) || d.faceCount < 1 || d.faceCount > 2000)
      issues.push("Enter a guest count from 1 to 2,000.");
    return { issues, guests: d.faceCount, duplicates: [] as string[] };
  }
  if (!d.couple.trim()) issues.push("Add the couple’s names.");
  d.tables.forEach((t) => {
    const key = t.label.trim().toLowerCase();
    if (!key || labels.has(key)) issues.push("Give each table a unique label.");
    labels.add(key);
    if (d.hideGuestNames) {
      guests += t.capacity;
      return;
    }
    if (t.names.length > t.capacity)
      issues.push("Table " + t.label + " is over capacity.");
    if (!t.names.length || t.names.some((s) => !s.trim()))
      issues.push("Check missing names at table " + t.label + ".");
    for (const name of t.names) {
      const k = name.trim().toLowerCase();
      if (!k) continue;
      guests++;
      if (seen.has(k)) duplicates.add(name);
      seen.add(k);
    }
  });
  return { issues, guests, duplicates: [...duplicates] };
}
// Accept quoted CSV (including escaped quotes) and tabs copied from a spreadsheet.
export function parseList(raw: string, capacity: number) {
  if (raw.length > 300000) throw Error("Guest list too large.");
  raw = raw.replace(/^\uFEFF/, "").trim();
  const sep = raw.includes("\t") ? "\t" : ",";
  const rows: string[][] = [];
  let row: string[] = [],
    s = "",
    quoted = false;
  for (let i = 0; i <= raw.length; i++) {
    const c = raw[i] ?? "\n";
    if (c === '"') {
      if (quoted && raw[i + 1] === '"') {
        s += '"';
        i++;
      } else quoted = !quoted;
    } else if (!quoted && (c === sep || c === "\n")) {
      row.push(s.trim());
      s = "";
      if (c === "\n") {
        if (row.some(Boolean)) rows.push(row);
        row = [];
      }
    } else s += c;
  }
  if (quoted || !rows.length)
    throw Error("Check the file and quotation marks.");
  const header = rows[0].map((x) => x.toLowerCase());
  const hasHeader =
    ["name", "guest name", "guest"].includes(header[0]) &&
    header[1]?.startsWith("table");
  if (hasHeader) rows.shift();
  const tables = new Map<string, Table>(),
    seats = new Set<string>();
  for (const [index, fields] of rows.entries()) {
    const [name, label, seat, cap] = fields;
    const line = index + (hasHeader ? 2 : 1);
    if (
      !name ||
      !label ||
      label.length > 24 ||
      name.length > 80 ||
      fields.length > 4 ||
      fields.some((x) => /[\r\n]/.test(x))
    )
      throw Error("Check name and table on row " + line);
    const key = label.toLowerCase();
    const t = tables.get(key) ?? {
      label,
      capacity: cap ? Number(cap) : capacity,
      names: [] as string[],
    };
    if (
      !Number.isInteger(t.capacity) ||
      t.capacity < 1 ||
      t.capacity > 20 ||
      (cap && Number(cap) !== t.capacity)
    )
      throw Error("Invalid or conflicting capacity on row " + line);
    const pos = seat ? Number(seat) : t.names.length + 1;
    if (
      !Number.isInteger(pos) ||
      pos < 1 ||
      pos > t.capacity ||
      seats.has(key + ":" + pos)
    )
      throw Error("Duplicate or unavailable seat on row " + line);
    seats.add(key + ":" + pos);
    while (t.names.length < pos) t.names.push("");
    t.names[pos - 1] = name;
    tables.set(key, t);
  }
  if (!tables.size || tables.size > 100) throw Error("Use 1–100 tables.");
  return [...tables.values()];
}
