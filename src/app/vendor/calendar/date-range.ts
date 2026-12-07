const dayMilliseconds = 86_400_000;
const maxRangeDays = 366;

export function sriLankaDateKey(date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: "Asia/Colombo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const part = (type: string) => parts.find((value) => value.type === type)?.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}

function parseDay(key: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return NaN;
  const date = new Date(`${key}T00:00:00.000Z`);
  const timestamp = date.getTime();
  return Number.isFinite(timestamp) && date.toISOString().slice(0, 10) === key
    ? timestamp
    : NaN;
}

export function blockDateRange(start: string, end: string, today: string) {
  const first = parseDay(start);
  const last = parseDay(end);
  if (!Number.isFinite(first) || !Number.isFinite(last)) {
    return { error: "Choose a valid first and last day.", dates: [] };
  }
  if (start < today) return { error: "Choose today or a future start date.", dates: [] };
  if (last < first) return { error: "The last day cannot be before the first day.", dates: [] };
  const count = (last - first) / dayMilliseconds + 1;
  if (count > maxRangeDays) {
    return { error: "You can block up to 366 days at a time.", dates: [] };
  }
  return {
    dates: Array.from({ length: count }, (_, index) =>
      new Date(first + dayMilliseconds * index).toISOString().slice(0, 10),
    ),
  };
}
