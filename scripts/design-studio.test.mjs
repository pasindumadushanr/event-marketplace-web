import test from "node:test";
import assert from "node:assert/strict";
import {
  fresh,
  layout,
  parseList,
  review,
} from "../src/app/design-studio/engine.ts";
test("preserves physical sizing and order across split boards", () => {
  for (const n of [1, 5, 10, 15, 25, 30, 50, 100])
    for (const cap of [1, 6, 8, 10, 12, 15, 20]) {
      const d = fresh(n, cap);
      const p = layout(d);
      assert.deepEqual(p.groups.flat(), d.tables);
      assert.ok(p.cols * (p.cardW + 10) - 10 <= p.w - 40);
      assert.ok(p.rows * (p.cardH + 10) - 10 <= p.h - 152);
      assert.ok(p.groups.every((g) => g.length <= p.per));
      assert.ok(p.across * Math.floor((p.cardH - 43) / 78) >= cap);
    }
  assert.equal(layout(fresh(15, 10)).size, "5x3");
  assert.equal(layout(fresh(50, 10)).pages, 2);
});
test("CSV and pasted rows", () => {
  const t = parseList(
    'Name,Table,Seat,Capacity\r\n"Perera, A",VIP,2,6\r\nකමල්,VIP,1,6\r\nJo,02,1,12',
    10,
  );
  assert.deepEqual(t[0].names, ["කමල්", "Perera, A"]);
  assert.equal(t[1].capacity, 12);
  assert.equal(parseList("Nimal\t01\nNimal\t01", 8)[0].names.length, 2);
  assert.throws(() => parseList("A,01,1\nB,01,1", 10));
  assert.throws(() => parseList("A,01,11", 10));
  assert.throws(() => parseList("A,01,1,8\nB,01,2,10", 10));
});
test("duplicate names warn without removing guests", () => {
  const d = fresh(1, 2, true);
  d.tables[0].names = ["A", "A"];
  assert.deepEqual(review(d), { issues: [], duplicates: ["A"], guests: 2 });
  d.tables[0].capacity = 1;
  assert.ok(review(d).issues.length);
});
