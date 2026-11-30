import { test } from "node:test";
import assert from "node:assert/strict";
import {
  backtest,
  directionalProbability,
  intelFor,
  probability,
  verdict,
  type NewsIntel,
} from "./newsIntel";

test("probability needs at least 5 observations", () => {
  assert.equal(probability(3, 4), null);
  const p = probability(7, 10)!;
  assert.equal(p.p, 0.7);
  assert.ok(p.lo < 0.7 && p.hi > 0.7 && p.lo > 0.4 && p.hi < 0.9);
});

test("verdict follows the explicit rule", () => {
  const up: NewsIntel = {
    analogs: Array.from({ length: 6 }, (_, i) => ({
      date: `${i}`,
      label: "",
      h1: 0.01,
      h2: 0.02,
      path: [0, 0.02],
    })),
    catalysts: [{ t: "", tone: 1 }],
    drivers: [],
    sources: [],
  };
  assert.equal(verdict(1, up).dir, 1);
  const down: NewsIntel = {
    ...up,
    analogs: up.analogs.map((a) => ({ ...a, h2: -0.02 })),
    catalysts: [{ t: "", tone: -1 }],
  };
  assert.equal(verdict(-2, down).dir, -1);
  assert.equal(verdict(0, { ...up, analogs: [], catalysts: [] }).dir, 0);
});

test("real data: every analog and source is traceable", () => {
  for (const id of ["p1", "p2", "p3", "p4", "p5", "p6"]) {
    const it = intelFor(id)!;
    assert.ok(it.sources.length >= 2, `${id} has sources`);
    for (const s of it.sources) assert.match(s.url, /^https:\/\//);
    for (const a of it.analogs) assert.ok(Number.isFinite(a.h1) && Number.isFinite(a.h2) && a.date);
  }
  const nv = intelFor("p1")!;
  assert.equal(backtest(nv.analogs).n, 14);
  assert.ok(directionalProbability(nv, -1)!.n === 14);
  assert.equal(directionalProbability(intelFor("p6")!, -1), null);
});
