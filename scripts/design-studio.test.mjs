import test from "node:test";
import assert from "node:assert/strict";
import {
  fresh,
  faceGrid,
  sizes,
  geometry,
  headerLayout,
  templates,
  layout,
  parseList,
  review,
} from "../src/app/design-studio/engine.ts";
test("header controls preserve table positions and fit the busiest sheet", () => {
  for (const template of Object.keys(templates)) {
    const d = { ...fresh(15, 10, true), template };
    const p = layout(d);
    const baseline = headerLayout(d, p);
    for (const value of [50, 150]) {
      d.header = {
        heading: value,
        names: value,
        details: value,
        spacing: value === 150 ? 200 : 50,
      };
      const h = headerLayout(d, p);
      assert.equal(layout(d).pages, p.pages);
      assert.ok(h.nameTop > h.headingY && h.detailTop > h.nameTop + h.names);
      assert.notEqual(h.names, baseline.names);
      for (const group of p.groups) {
        const first =
          116 +
          (p.h - 152 - Math.ceil(group.length / p.cols) * (p.cardH + 10) + 10) /
            2;
        assert.ok(h.top + h.scale * (h.detailTop + 1.4 * h.details) < first);
      }
    }
  }
});
test("template seats stay clear of labels, borders and adjacent seats", () => {
  for (const shape of Object.keys(templates)) {
    for (let cap = 1; cap <= 20; cap++) {
      for (let n = 1; n <= cap; n++) {
        const { width, height, seats } = geometry(
          shape,
          cap,
          n,
          layout(fresh(1, cap)).across,
        );
        assert.equal(seats.length, n);
        for (const [i, { x, y }] of seats.entries()) {
          assert.ok(Math.abs(x) + 25 <= width / 2);
          assert.ok(y >= -height / 2 && y + 72 <= height / 2);
          if (shape === "Round")
            assert.ok(Math.hypot(x, y + 36) >= 39 + Math.hypot(25, 36));
          if (shape === "Banquet") assert.ok(y + 72 < -20 || y > 20);
          for (const other of seats.slice(0, i)) {
            assert.ok(
              Math.abs(x - other.x) >= 50 || Math.abs(y - other.y) >= 74,
            );
          }
        }
      }
    }
  }
});
test("150 guests at 15 round tables fit a single 6 × 4 ft board", () => {
  const draft = fresh(15, 10, true);
  draft.template = "Round";
  for (const size of ["Auto", "6x4"]) {
    const plan = layout({ ...draft, size });
    assert.equal(plan.size, "6x4");
    assert.equal(plan.pages, 1);
    assert.deepEqual([plan.cols, plan.rows], [5, 3]);
    assert.equal(plan.groups[0].flatMap((t) => t.names).length, 150);
  }
});
test("mixed shapes keep guest order after saving, splitting and reopening", () => {
  const draft = fresh(15, 10, true);
  draft.template = "Round";
  draft.tables[1].shape = "Banquet";
  draft.tables[2].shape = "Classic";
  const plan = layout(JSON.parse(JSON.stringify(draft)));
  assert.deepEqual(plan.groups.flat(), draft.tables);
  assert.ok(plan.groups.every((g) => g.length <= plan.per));
  assert.ok(plan.cardH >= geometry("Round", 10, 10, 5).height);
});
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
test("portrait reflows the same 150 guests on one upright board", () => {
  const d = { ...fresh(15, 10, true), size: "5x3" };
  const p = layout({ ...d, orientation: "Portrait" });
  assert.deepEqual([p.size, p.cols, p.groups.length], ["3x5", 3, 1]);
  assert.equal(Math.ceil(p.groups[0].length / p.cols), 5);
  assert.deepEqual([p.w, p.h], [layout(d).h, layout(d).w]);
  assert.deepEqual(p.groups.flat(), d.tables);
  assert.deepEqual(layout({ ...d, orientation: "Landscape" }), layout(d));
  for (const template of Object.keys(templates)) {
    const plan = layout({ ...d, template, size: "Auto", orientation: "Portrait" });
    assert.ok(plan.h > plan.w);
    assert.ok(plan.cols * (plan.cardW + 10) - 10 <= plan.w - 40);
    assert.ok(plan.rows * (plan.cardH + 10) - 10 <= plan.h - 152);
    assert.deepEqual(plan.groups.flat(), d.tables);
  }
});
test("Draw Yourself needs only a count and keeps every outline inside the board", () => {
  for (const orientation of ["Landscape", "Portrait"])
    for (const size of sizes)
      for (const faceCount of [1, 7, 90, 150, 151, 2000]) {
        const draft = { ...fresh(0), faceCount, orientation, size };
        assert.deepEqual(review(draft).issues, []);
        const p = layout(draft);
        assert.equal(p.showHeader, false);
        assert.equal(p.groups.flat().length, 0);
        assert.equal(p.pageCounts.reduce((a,b) => a+b), faceCount);
        for (const [page, n] of p.pageCounts.entries()) {
          const points = faceGrid(p, page);
          assert.equal(points.length, n);
          points.forEach(({x,y}, i) => {
            assert.ok(x >= 42 && x <= p.w - 42 && y >= p.top && y + 54 <= p.h - 36);
            if (i) {
              const prev = points[i-1];
              assert.ok(y - prev.y >= 67 || x - prev.x >= 59);
            }
          });
        }
      }
  for (const faceCount of [0, -1, 2.5, 2001])
    assert.ok(review({ ...fresh(0), faceCount }).issues.length);
  assert.ok(layout({ ...fresh(0), faceCount: 150, couple: "A & B" }).showHeader);
});
test("unnamed tables use seat capacities without losing stored names", () => {
  const draft = fresh(2, 10);
  draft.couple = "A & B";
  draft.tables[1].capacity = 8;
  draft.tables[0].names = ["A", "A"];
  const before = review(draft);
  const hidden = JSON.parse(JSON.stringify({ ...draft, hideGuestNames: true }));
  assert.deepEqual(review(hidden), { issues: [], guests: 18, duplicates: [] });
  assert.deepEqual(review({ ...hidden, hideGuestNames: false }), before);
  assert.deepEqual(hidden.tables, draft.tables);
  hidden.tables[1].label = hidden.tables[0].label;
  assert.ok(review(hidden).issues.length);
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
