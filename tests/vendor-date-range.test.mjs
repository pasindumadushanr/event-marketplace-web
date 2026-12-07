import assert from "node:assert/strict";
import test from "node:test";
import { blockDateRange, sriLankaDateKey } from "../src/app/vendor/calendar/date-range.ts";

test("includes both dates, including when a week spans two years", () => {
  assert.deepEqual(blockDateRange("2026-12-29", "2027-01-04", "2026-12-29").dates, [
    "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03", "2027-01-04",
  ]);
});

test("handles a single date and a leap day", () => {
  assert.deepEqual(blockDateRange("2028-02-29", "2028-02-29", "2028-02-28").dates, ["2028-02-29"]);
});

test("rejects missing, invalid, past, reversed, and oversized ranges", () => {
  for (const [start, end] of [
    ["", "2027-02-28"],
    ["2027-02-29", "2027-03-01"],
    ["2026-12-31", "2027-01-01"],
    ["2027-01-10", "2027-01-09"],
    ["2027-01-01", "2028-01-02"],
  ]) {
    const result = blockDateRange(start, end, "2027-01-01");
    assert.ok(result.error);
    assert.deepEqual(result.dates, []);
  }
});

test("uses midnight in Sri Lanka to decide which dates are in the past", () => {
  assert.equal(sriLankaDateKey(new Date("2026-12-31T18:29:59Z")), "2026-12-31");
  assert.equal(sriLankaDateKey(new Date("2026-12-31T18:30:00Z")), "2027-01-01");
});
