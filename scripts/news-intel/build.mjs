#!/usr/bin/env node
/** Builds src/data/newsIntel.json from raw.json (Yahoo Finance / SEC data) + curated.json. */
import { readFileSync, writeFileSync } from "node:fs";
const raw = JSON.parse(readFileSync(new URL("./raw.json", import.meta.url)));
const cur = JSON.parse(readFileSync(new URL("./curated.json", import.meta.url)));
const r = (a, b) => +(b / a - 1).toFixed(5);
const A = {
  nvda_earnings: () => raw.nvda_earnings.rows.map(([d, acc, c]) => ({
    date: d, label: `Resultados ${d}`, ref: `https://www.sec.gov/Archives/edgar/data/1045810/${acc.replace(/-/g, "")}/${acc}-index.htm`,
    h1: r(c[0], c[1]), h2: r(c[0], c[5]), path: c.map((x) => r(c[0], x)) })),
  fed_hikes: () => raw.fed_hikes.rows.map(([d, c]) => ({
    date: d, label: `Subida FOMC ${d}`, h1: r(c[0], c[1]), h2: r(c[0], c[6]), path: c.map((x) => r(c[0], x)) })),
  tech_ipos: () => raw.tech_ipos.rows.map(([t, n, d, o, c]) => ({
    date: d, label: `${n} (${t})`, h1: r(o, c[0]), h2: r(c[0], c[5]), path: [0, ...c.map((x) => r(o, x))] })),
  crude_weekly: () => {
    const w = raw.crude_weekly.rows, out = [];
    for (let i = 1; i + 4 < w.length; i++) {
      const drop = r(w[i - 1][1], w[i][1]);
      if (drop <= -0.04) out.push({ date: w[i][0], label: `Semana de ${w[i][0]} (${(drop * 100).toFixed(1)}%)`,
        h1: r(w[i][1], w[i + 1][1]), h2: r(w[i][1], w[i + 4][1]), path: [0, 1, 2, 3, 4].map((k) => r(w[i][1], w[i + k][1])) });
    }
    return out;
  },
};
const out = { collectedAt: raw.collectedAt, items: {} };
for (const [id, c] of Object.entries(cur)) {
  const item = { ...c, analogs: c.analogs ? A[c.analogs]() : [] };
  if (c.observed) {
    const rows = raw[c.observed].rows;
    item.observed = { from: rows[2][0], to: rows.at(-1)[0], change: r(rows[2][1], rows.at(-1)[1]),
      path: rows.slice(2).map(([d, v]) => [d, r(rows[2][1], v)]), note: "XOM desde 17 nov 2026 (fecho, Yahoo Finance; inclui ex-dividendo de 1,07 USD a 16 nov)." };
  }
  out.items[id] = item;
}
writeFileSync(new URL("../../src/data/newsIntel.json", import.meta.url), JSON.stringify(out, null, 1));
for (const [id, it] of Object.entries(out.items)) console.log(id, "análogos:", it.analogs.length);
