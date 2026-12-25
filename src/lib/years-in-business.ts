export function normalizeYearsInBusiness(value: unknown): number | null {
  const years = typeof value === "string" && /^\d+$/.test(value.trim())
    ? Number(value)
    : value;
  return typeof years === "number" && Number.isSafeInteger(years) && years > 0
    ? years
    : null;
}
