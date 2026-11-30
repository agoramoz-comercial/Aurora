import { test } from "node:test";
import assert from "node:assert/strict";
import { primaryNews } from "@/data/newsData";
import { backtest, intelFor, reliability, upProbability, verdict } from "./newsIntel";
import { explain, thesis, type ClaimKey } from "./newsExplain";

const keys: ClaimKey[] = [
  "veredicto",
  "probabilidade",
  "intervalo",
  "backtesting",
  "media",
  "mediana",
  "taxa",
  "extremos",
  "catalisadores",
  "drivers",
  "fiabilidade",
  "impacto",
  "horizonte",
  "evidencias",
];

test("every claim of every news item has definition, method and reading", () => {
  for (const n of primaryNews) {
    const intel = intelFor(n.id)!;
    const v = verdict(n.priceChange, intel);
    const s = {
      intel,
      v,
      up: upProbability(intel),
      bt: backtest(intel.analogs),
      rel: reliability(intel, v),
    };
    for (const k of keys) {
      const e = explain(k, n, s);
      assert.ok(
        e.definicao.length > 20 && e.metodo.length > 10 && e.leitura.length > 0,
        `${n.id}:${k}`,
      );
    }
    const t = thesis(n, s);
    assert.ok(t.tese && t.confirma && t.invalida && t.prazo, n.id);
    if (s.up) assert.match(t.tese, new RegExp(`${s.up.hits} de ${s.up.n}`));
  }
});
