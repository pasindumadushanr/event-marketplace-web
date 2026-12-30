export type Entry = {
  title: string;
  detail: string;
  value: string;
  note: string;
  done: boolean;
};
export function entry(title = ""): Entry {
  return { title, detail: "", value: "", note: "", done: false };
}
export const planners = {
  "Vendor Contact Sheet": {
    code: "VC",
    action: "Add vendor",
    labels: ["Service", "Vendor / contact", "Phone", "Arrival / notes"],
    examples: [],
  },
  "Wedding Day Checklist": {
    code: "WC",
    action: "Add task",
    labels: ["Task", "Owner", "Due", "Notes"],
    examples: [
      "Confirm venue access and setup",
      "Check flowers and decorations",
      "Test microphones and music",
      "Confirm ceremony timing",
      "Place seating board and table numbers",
      "Check rings and signing items",
      "Confirm meal service",
      "Collect gifts and personal belongings",
    ],
  },
  "Team Duty Assignment": {
    code: "TD",
    action: "Add duty",
    labels: ["Duty", "Team member", "Time", "Location / notes"],
    examples: [],
  },
  "Emergency Contact Sheet": {
    code: "EC",
    action: "Add contact",
    labels: ["Role", "Contact name", "Phone", "Backup / notes"],
    examples: [],
  },
  "Photography Shot List": {
    code: "PS",
    action: "Add shot",
    labels: ["Shot", "People", "Time", "Location / notes"],
    examples: [
      "Wedding attire and rings",
      "Getting ready",
      "Couple portraits",
      "Ceremony entrance",
      "Exchange of rings",
      "Family portraits",
      "Wedding party",
      "Cake cutting",
      "First dance",
      "Couple departure",
    ],
  },
  "Wedding Budget Planner": {
    code: "BP",
    action: "Add expense",
    labels: ["Expense", "Estimated", "Actual", "Paid"],
    examples: [],
  },
};
export type PlanKind = keyof typeof planners;
export function isPlan(kind: string): kind is PlanKind {
  return Object.hasOwn(planners, kind);
}
export function budget(rows: Entry[]) {
  const sum = (key: "detail" | "value" | "note") =>
    rows.reduce((n, row) => n + (row[key] ? cents(row[key]) : 0), 0);
  const estimated = sum("detail"),
    actual = sum("value"),
    paid = sum("note");
  const projected = rows.reduce(
    (n, r) => n + cents(r.value || r.detail || "0"),
    0,
  );
  return { estimated, actual, paid, projected, balance: projected - paid };
}
export const kinds = [
  "Wedding Timeline",
  "Wedding Agenda",
  "Quotation",
  "Invoice",
  "Payment Receipt",
  ...(Object.keys(planners) as PlanKind[]),
] as const;
export type Kind = (typeof kinds)[number] | "Nakathata Memories";
export type Task = {
  kind?: "section" | "note";
  end?: string;
  highlight?: boolean;
  time: string;
  activity: string;
  lead: string;
  notes: string;
};
export type Item = { description: string; quantity: string; rate: string };
export type StudioDoc = {
  memoryStorage?: "drive" | "r2";
  memoryMessage?: string;
  manualOrder?: boolean;
  showLead?: boolean;
  showDetails?: boolean;
  agendaDesign?: import("./agenda-art").AgendaDesign;
  weddingId?: string;
  entries?: Entry[];
  kind: Kind;
  number: string;
  issued: string;
  source: string;
  notes: string;
  tasks: Task[];
  items: Item[];
  paid: string;
  method: string;
};
export const emptyTask = (): Task => ({
  time: "",
  activity: "",
  lead: "",
  notes: "",
});
export const emptyItem = (): Item => ({
  description: "",
  quantity: "1",
  rate: "",
});
export function localDate(days = 0, now = Date.now()) {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Colombo" }).format(
    now + days * 86400000,
  );
}
export function newDoc(kind: Kind): StudioDoc {
  const issued = localDate();
  const plan = isPlan(kind) ? planners[kind] : null;
  const prefix = isPlan(kind)
    ? planners[kind].code
    : {
        "Wedding Timeline": "TL",
        "Wedding Agenda": "AG",
        "Nakathata Memories": "MEM",
        Quotation: "QT",
        Invoice: "INV",
        "Payment Receipt": "RC",
      }[kind];
  const timeline = kind === "Wedding Timeline";
  return {
    kind,
    ...(kind === "Nakathata Memories" && {memoryStorage: "r2" as const, memoryMessage: "Share the moments we might have missed."}),
    weddingId: crypto.randomUUID(),
    ...(plan
      ? { entries: plan.examples.length ? plan.examples.map(entry) : [entry()] }
      : {}),
    issued,
    number:
      prefix +
      "-" +
      issued.replaceAll("-", "") +
      "-" +
      crypto.randomUUID().slice(0, 8).toUpperCase(),
    source: "",
    notes: "",
    paid: "",
    method: "Bank transfer",
    items:
      kind === "Nakathata Memories" ||
      timeline ||
      plan ||
      kind === "Payment Receipt" ||
      kind === "Wedding Agenda"
        ? []
        : [emptyItem()],
    tasks:
      kind === "Wedding Agenda"
        ? [
            ["09:00", "Welcome & refreshments"],
            ["09:30", "Arrival of the groom"],
            ["09:45", "Arrival of the bride"],
            ["10:00", "Poruwa ceremony"],
            ["10:45", "Lighting of the oil lamp"],
            ["11:00", "Cake cutting"],
            ["11:30", "Family photographs"],
            ["12:00", "Lunch"],
            ["13:00", "First dance"],
            ["14:00", "Music & dancing"],
            ["15:30", "Farewell to the couple"],
          ].map(([time, activity]) => ({ ...emptyTask(), time, activity }))
        : timeline
          ? [
              ["06:00", "Bridal preparation", "Stylist"],
              ["08:00", "Venue & décor check", "Coordinator"],
              ["08:30", "Couple portraits", "Photographer"],
              ["09:30", "Welcome guests", "Ushers"],
              ["10:00", "Poruwa ceremony", "Ceremony team"],
              ["10:45", "Family photographs", "Photographer"],
              ["11:15", "Couple entrance & oil lamp", "MC"],
              ["11:30", "Cake cutting", "Banquet team"],
              ["12:00", "Lunch service", "Catering"],
              ["13:00", "Speeches & first dance", "MC / DJ"],
              ["15:30", "Couple departure", "Coordinator"],
            ].map(([time, activity, lead]) => ({
              time,
              activity,
              lead,
              notes: "",
            }))
          : [],
  };
}
export function convert(doc: StudioDoc) {
  const next = newDoc(doc.kind === "Quotation" ? "Invoice" : "Payment Receipt");
  return {
    ...next,
    weddingId: doc.weddingId,
    source: doc.number,
    items: next.kind === "Invoice" ? doc.items : [],
  };
}
export function schedule(tasks: Task[]) {
  const sorted: Task[] = [];
  const groups: Task[][] = [];
  function flush() {
    groups.sort(([a], [b]) => (a.time || "99:99").localeCompare(b.time || "99:99"));
    sorted.push(...groups.flat());
    groups.length = 0;
  }
  for (const task of tasks) {
    if (task.kind === "section") {
      flush();
      sorted.push(task);
    } else if (task.kind === "note") {
      if (groups.length) groups[groups.length - 1].push(task);
      else sorted.push(task);
    } else groups.push([task]);
  }
  flush();
  return sorted;
}
export function cents(value: string) {
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(value)) return NaN;
  return Math.round(Number(value) * 100);
}
export function line(item: Item) {
  return /^\d{1,3}$/.test(item.quantity) && Number(item.quantity) > 0
    ? Number(item.quantity) * cents(item.rate)
    : NaN;
}
export function total(items: Item[]) {
  return items.reduce((sum, i) => sum + line(i), 0);
}
export function money(n: number) {
  return Number.isSafeInteger(n)
    ? (n / 100).toLocaleString("en-GB", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    : "—";
}
export function checkDoc(doc: StudioDoc) {
  if (!doc.number.trim() || !doc.issued)
    return "Add the document number and issue date.";
  if (isPlan(doc.kind)) {
    const rows = doc.entries;
    if (!rows?.length || rows.some((r) => !r.title.trim()))
      return "Complete the first field in each row.";
    if (doc.kind === "Wedding Budget Planner") {
      if (
        rows.some((r) => !r.detail && !r.value) ||
        !Object.values(budget(rows)).every(Number.isSafeInteger)
      )
        return "Enter an estimate or actual cost per expense. Use positive LKR amounts or zero, with up to two decimals.";
    } else if (
      doc.kind === "Vendor Contact Sheet" ||
      doc.kind === "Emergency Contact Sheet"
    ) {
      if (rows.some((r) => !r.detail.trim() || !r.value.trim()))
        return "Add each contact’s name and phone.";
    } else if (
      doc.kind === "Team Duty Assignment" &&
      rows.some((r) => !r.detail.trim())
    )
      return "Assign each duty to a team member.";
  } else if (doc.kind === "Wedding Timeline" || doc.kind === "Wedding Agenda") {
    if (!doc.tasks.some(t => !t.kind)) return "Add at least one timed event.";
    const validTime = /^([01]\d|2[0-3]):[0-5]\d$/;
    for (const [i,t] of doc.tasks.entries()) {
      if (!t.activity.trim()) return "Add text to row " + (i+1) + ".";
      if (t.kind) continue;
      if (!validTime.test(t.time)) return "Add a start time to row " + (i+1) + ".";
      if (t.end && (!validTime.test(t.end) || t.end <= t.time))
        return "End time must be after the start time on row " + (i+1) + ".";
    }
  } else if (doc.kind === "Payment Receipt") {
    if (!(cents(doc.paid) > 0) || !doc.method.trim())
      return "Enter the amount actually received and payment method.";
  } else if (
    !doc.items.length ||
    !Number.isSafeInteger(total(doc.items)) ||
    doc.items.some((i) => !i.description.trim())
  )
    return "Enter each service, quantity (1–999) and price (up to two decimals).";
  return "";
}
