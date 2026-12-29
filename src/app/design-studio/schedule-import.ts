import type { Task } from "./documents";

function toTime(value: string, period?: string) {
  let [h, m] = value.split(":").map(Number);
  if (m > 59 || (period ? h < 1 || h > 12 : h > 23)) return "";
  if (period) h = (h % 12) + (period.toUpperCase() === "PM" ? 12 : 0);
  return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
}

export function parseSchedule(raw: string) {
  const tasks: Task[] = [];
  const details: { couple?: string; date?: string; venue?: string } = {};
  const errors: string[] = [];
  const timed =
    /^(\d{1,2}:\d\d)\s*(am|pm)?(?:\s*[-–—]\s*(\d{1,2}:\d\d)\s*(am|pm)?)?(?:\s*[-–—|]\s*|\s+)(.+)$/i;
  for (const [i, original] of raw.split(/\r?\n/).entries()) {
    const line = original.replace(/[\\*]/g, "").trim();
    if (!line) continue;
    const fail = (msg: string) => errors.push("Line " + (i + 1) + ": " + msg);
    const title = line.match(
      /^(.+?)\s*\|\s*Wedding (?:Day )?(?:Timeline|Agenda)$/i,
    );
    const date = line.match(
      /^(\d\d?)[./-](\d\d?)[./-](\d{4})(?:\s*[•|·]\s*(.+))?$/,
    );
    if (title) {
      if (title[1].length > 80 || details.couple)
        fail("Check the couple’s names.");
      else details.couple = title[1];
      continue;
    }
    if (date) {
      const iso = [
        date[3],
        date[2].padStart(2, "0"),
        date[1].padStart(2, "0"),
      ].join("-");
      const day = new Date(iso);
      if (
        !Number.isFinite(+day) ||
        day.toISOString().slice(0, 10) !== iso ||
        details.date ||
        (date[4]?.length ?? 0) > 80
      )
        fail("Check date and venue.");
      else {
        details.date = iso;
        if (date[4]) details.venue = date[4];
      }
      continue;
    }
    const match = line.match(timed);
    const row: Task = { time: "", activity: "", lead: "", notes: "" };
    if (match) {
      const [, start, from, finish, to, text] = match;
      row.time = toTime(start, from || to);
      row.activity = text.trim();
      if (finish) row.end = toTime(finish, to || from);
      if (!row.time || (finish && (!row.end || row.end <= row.time))) {
        fail("Check times. For a range across noon, include AM and PM.");
        continue;
      }
    } else if (/^[•–—-]\s*/.test(line)) {
      row.kind = "note";
      row.activity = line.slice(1).trim();
    } else if (
      !/^\d/.test(line) &&
      (/^\s*(?:\\?\*|#)/.test(original) ||
        line.endsWith(":") ||
        /^(morning ceremony|reception|going.away change|afternoon celebration)$/i.test(
          line,
        ))
    ) {
      row.kind = "section";
      row.activity = line.replace(/^#+\s*|:$/g, "").trim();
    } else {
      fail("Use 9:10 AM – Event, # Section or • Note.");
      continue;
    }
    if (!row.activity || row.activity.length > 100)
      fail("Use 1–100 characters for the text.");
    tasks.push(row);
  }
  if (tasks.length > 80)
    errors.push("Use up to 80 rows including notes and sections.");
  if (!tasks.some((t) => !t.kind)) errors.push("Include a timed event.");
  return { tasks, details, errors };
}
