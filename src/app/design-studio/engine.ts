export type Table = { label: string; capacity: number; names: string[] };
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
  couple: string;
  venue: string;
  contact: string;
  date: string;
  theme: keyof typeof themes;
  size: string;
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
export function layout(d: Draft) {
  const biggest = Math.max(...d.tables.map((t) => t.capacity));
  const across = Math.min(5, Math.ceil(biggest / Math.ceil(biggest / 5)));
  const cardW = across * 51 + 14,
    cardH = Math.ceil(biggest / across) * 78 + 43;
  const options = sizes.slice(1).map((size) => {
    const [w, h] = size.split("x").map((x) => Number(x) * 304.8);
    const cols = Math.floor((w - 40 + 10) / (cardW + 10)),
      rows = Math.floor((h - 152 + 10) / (cardH + 10));
    const per = cols * rows;
    return {
      size,
      w,
      h,
      cols,
      rows,
      per,
      pages: per ? Math.ceil(d.tables.length / per) : Infinity,
    };
  });
  const auto = options
    .filter((o) => o.per)
    .sort((a, b) => a.pages - b.pages || a.w * a.h - b.w * b.h)[0];
  const selected = options.find((o) => o.size === d.size) ?? auto;
  const picked = selected.per ? selected : auto;
  const groups = Array.from({ length: picked.pages }, (_, i) =>
    d.tables.slice(
      Math.floor((i * d.tables.length) / picked.pages),
      Math.floor(((i + 1) * d.tables.length) / picked.pages),
    ),
  );
  return { ...picked, cardW, cardH, across, groups, invalid: !selected.per };
}
export function review(d: Draft) {
  const issues: string[] = [],
    labels = new Set<string>(),
    seen = new Set<string>(),
    duplicates = new Set<string>();
  let guests = 0;
  if (!d.couple.trim()) issues.push("Add the couple’s names.");
  d.tables.forEach((t) => {
    const key = t.label.trim().toLowerCase();
    if (!key || labels.has(key)) issues.push("Give each table a unique label.");
    labels.add(key);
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
