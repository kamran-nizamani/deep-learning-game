import { test } from "node:test";
import assert from "node:assert/strict";
import { buildLesson } from "../foundry/tide-lessons.ts";
import { Logbook, fresh, parse } from "../foundry/tide-watch.ts";
test("A misrouted reflection, signed contributions, clamping, alternatives and transfer", () => {
  const a = buildLesson(1, 0, 1),
    b = buildLesson(1, 1, 1);
  assert.equal(a.test([1, 1, 1, 0, 1]).pass, false);
  assert.equal(a.test([1, 1, 0, 0, 1]).value, 0);
  assert.match(a.test([1, 1, 0, 0, 1]).trace.join(" "), /-2/);
  assert.equal(a.test(a.solution).value, 2);
  assert.equal(a.test([1, 1, 1, 1, 3]).pass, true);
  assert.equal(b.test(a.solution).value, 1);
  assert.equal(b.test(b.solution).pass, true);
});
test("Protection survives corruption and denied writes", () => {
  const m = new Map<string, string>();
  const s = {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => m.set(k, v),
  } as unknown as Storage;
  s.setItem("neural-foundry-1", '{"clears":[0,1],"big":true}');
  const b = new Logbook(s);
  assert.equal(b.saved, null);
  assert.ok(b.prefs.big);
  assert.ok(s.getItem("neural-foundry-1.archive"));
  const a = fresh();
  assert.ok(b.write(a));
  assert.ok(b.write({ ...a, stage: "reply", mission: 1, unlocked: 1 }));
  s.setItem("tw.coast.2", "{");
  assert.equal(new Logbook(s).saved?.stage, "repair");
  assert.equal(parse(JSON.stringify({ ...a, mission: 34 })), null);
  s.setItem = () => {
    throw Error();
  };
  assert.equal(b.write(a), false);
});
for (let id = 1; id <= 33; id++)
  test("Coastal repair " + id + " · fault, recovery and changed signal", () => {
    for (const seed of [0, 1, 47, 112, 65535]) {
      const first = buildLesson(id, 0, seed),
        next = buildLesson(id, 1, seed);
      assert.equal(first.test(first.tools.map(() => 0)).pass, false, "needs a repair");
      assert.equal(next.test(first.solution).pass, false, "new decision");
      for (const m of [first, next]) {
        assert.equal(m.solution.length, m.tools.length);
        m.solution.forEach((n, i) => assert.ok(m.tools[i].labels[n] !== undefined));
        const r = m.test(m.solution);
        assert.ok(r.pass, JSON.stringify(r));
        assert.ok(Number.isFinite(r.value) && r.plot.every(Number.isFinite));
        assert.deepEqual(m.test(m.solution), r);
      }
    }
  });

import { decode, fit, softmax, trainXor } from "../foundry/tide-lessons.ts";
test("Finite differences for the winches and the predictor", () => {
  const eps = 1e-6;
  const diff = (loss: (w: number) => number, w: number) => (loss(w + eps) - loss(w - eps)) / (2 * eps);
  for (const r of [0, 1]) {
    const m = buildLesson(12, r, 0);
    const gradient = diff((w) => 0.5 * (w * 2 * (2 + r) - 1) ** 2, 1);
    assert.ok(Math.abs(gradient - m.test(m.solution).value) < 1e-7);
  }
  const g = diff((w) => ((w - 2) ** 2 + (2 * w - 4) ** 2) / 4, 0);
  assert.ok(Math.abs(fit(4, 1, 2).w + 0.2 * g) < 1e-7);
  assert.equal(fit(2, 2, 3).w, 2.25);
});
test("Numerical stability, edge maps, pooling, RNN and LSTM fixtures", () => {
  assert.deepEqual(softmax([10000, 10000]), [0.5, 0.5]);
  assert.deepEqual(softmax([12345, 12346]), softmax([0, 1]));
  const a = buildLesson(20, 0, 0),
    b = buildLesson(20, 1, 0);
  assert.deepEqual(a.test([1, 0, 1]).map, [0, 3, 3, 0, 3, 3, 0, 3, 3]);
  assert.deepEqual(b.test([0, 1, 2]).map, [0, 0, 0, 3, 3, 3, 3, 3, 3]);
  assert.equal(buildLesson(21, 1, 0).test([1, 1, 1, 1]).value, 3);
  assert.equal(buildLesson(22, 0, 0).test([0, 0, 2]).value, 2.25);
  assert.equal(buildLesson(25, 1, 0).test([1, 1]).value, Math.tanh(1));
  assert.equal(buildLesson(26, 0, 1).test([3, 1, 1]).value, 40);
  assert.equal(buildLesson(28, 0, 1).test([1, 1, 1]).value, 0.5 * Math.tanh(0.5));
});
test("Learning differs from a single linear classifier. Sampling never gates a repair.", () => {
  const threshold = (a: number[]) => a.map((x) => +(x > 0.5));
  assert.deepEqual(threshold(trainXor(true, 1, 400).predictions), [0, 1, 1, 0]);
  assert.notDeepEqual(threshold(trainXor(false, 1, 400).predictions), [0, 1, 1, 0]);
  assert.notDeepEqual(threshold(trainXor(true, 50, 400).predictions), [0, 1, 1, 0]);
  assert.deepEqual(decode(17, 2).draws, decode(17, 0.5).draws);
  assert.notDeepEqual(decode(17, 2).draws, decode(18, 2).draws);
  for (let s = 0; s < 200; s++) assert.equal(buildLesson(33, 1, s).test([2, 2, 2]).pass, true);
});
