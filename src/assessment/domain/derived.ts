/** Derived values from demo state: model runs, reconciliation checks and step gates. */
import type { HubState } from "../hooks/useHub";
import type { ModelCheck, Scenario } from "../types";
import { SEGMENTS } from "../data/demo";
import { byYear, dcf, runModel, sensitivity, wacc, type Shock, type YearRow } from "./model";

export function effectiveDrivers(s: HubState, sc: Scenario, withInfo = true): Scenario["drivers"] {
  const d = { ...sc.drivers };
  if (!withInfo) return d;
  for (const i of s.info)
    if (i.efeito && i.decisao === "Aceite" && (i.cenario === "todos" || i.cenario === sc.id))
      d[i.efeito.driver] += i.efeito.delta;
  return d;
}

export function modelFor(
  s: HubState,
  opts: { scenario?: Scenario["id"]; shock?: Shock; funding?: number; withInfo?: boolean } = {},
) {
  const sc = s.scenarios.find((x) => x.id === (opts.scenario ?? s.scenarioSel))!;
  return runModel({
    drivers: effectiveDrivers(s, sc, opts.withInfo ?? true),
    shock: opts.shock,
    funding: opts.funding,
  });
}

/** Segment revenue reported by the client (2025). Off by 4 200 k MZN until corrected. */
export function segmentRevenue(s: HubState, rows: YearRow[]) {
  const r = byYear(rows, 2025).receita;
  return SEGMENTS.map((g, i) => ({
    ...g,
    receita: Math.round(r * g.peso) - (i === 2 && !s.segmentFixed ? 4_200 : 0),
  }));
}

export function reconciliationChecks(s: HubState, rows: YearRow[]): ModelCheck[] {
  const maxAbs = (f: (r: YearRow) => number) => Math.max(...rows.map((r) => Math.abs(f(r))));
  const seg =
    segmentRevenue(s, rows).reduce((a, g) => a + g.receita, 0) - byYear(rows, 2025).receita;
  const inv = s.fields.find((f) => f.id === "X8")!;
  const invDiff = inv.valor - Math.round(byYear(rows, 2025).inventario / 1000) * 1000;
  const mk = (
    id: string,
    nome: string,
    formula: string,
    diferenca: number,
    tol: number,
    severidade: ModelCheck["severidade"],
    origem: string,
  ): ModelCheck => ({
    id,
    nome,
    formula,
    diferenca,
    tolerancia: tol,
    ok: Math.abs(diferenca) <= tol,
    severidade,
    origem,
    justificado: s.checkJustif[id],
  });
  return [
    mk(
      "bal",
      "Balanço reconciliado",
      "Ativo = Passivo + Capital próprio",
      maxAbs((r) => r.totalAtivo - r.totalPassivoCapital),
      1,
      "Crítica",
      "Balanço 2023–2030",
    ),
    mk(
      "dr",
      "Resultados",
      "Receita − custos = Resultado líquido",
      maxAbs((r) => r.receita - r.cogs - r.opex - r.da - r.juros - r.impostos - r.resultadoLiquido),
      1,
      "Crítica",
      "DR 2023–2030",
    ),
    mk(
      "cf",
      "Cash flow reconciliado",
      "Caixa inicial + fluxos = Caixa final",
      maxAbs((r) => r.caixaInicial + r.cfo + r.cfi + r.cff - r.caixaFinal),
      1,
      "Crítica",
      "Cash flow 2023–2030",
    ),
    mk(
      "cfbs",
      "Caixa final = balanço",
      "Caixa final (CF) = Caixa (Balanço)",
      maxAbs((r) => r.caixaFinal - r.caixa),
      1,
      "Crítica",
      "CF × Balanço",
    ),
    mk(
      "seg",
      "Segmentos = consolidado",
      "Σ receita dos segmentos = Receita",
      seg,
      500,
      "Alta",
      "Mapa de vendas por segmento 2025",
    ),
    mk(
      "inv",
      "Inventário: extração = balancete",
      "Inventários (D01 p.13) = conta 32 (D04)",
      invDiff,
      1_000,
      "Crítica",
      "D01 p.13 × D04",
    ),
    mk(
      "per",
      "Períodos não sobrepostos",
      "Fim(t) < Início(t+1)",
      0,
      0,
      "Média",
      "Metadados dos documentos",
    ),
    mk(
      "moe",
      "Moeda e unidade definidas",
      "Moeda = MZN · Unidade = milhares",
      0,
      0,
      "Média",
      "Metadados",
    ),
  ];
}

export function valuationChecks(s: HubState, rows: YearRow[]) {
  const w = wacc(s.waccIn);
  const d = dcf(rows, w.wacc, s.g);
  const sens = sensitivity(rows, [w.wacc - 1, w.wacc, w.wacc + 1], [s.g - 1, s.g, s.g + 1]);
  const r25 = byYear(rows, 2025);
  const probs = s.scenarios.reduce((a, x) => a + x.probabilidade, 0);
  return [
    {
      nome: "Lucro bruto = Receita − COGS",
      ok: Math.abs(r25.lucroBruto - (r25.receita - r25.cogs)) < 1,
    },
    {
      nome: "EBIT = Lucro bruto − OpEx − D&A",
      ok: Math.abs(r25.ebit - (r25.lucroBruto - r25.opex - r25.da)) < 1,
    },
    {
      nome: "Dívida líquida = Dívida − Caixa",
      ok: Math.abs(d.dividaLiquida - (r25.divida - r25.caixa)) < 1,
    },
    {
      nome: "EV reconciliado (Σ PV + PV terminal)",
      ok: d.ok && Math.abs(d.ev - (d.fcff.reduce((a, f) => a + f.pv, 0) + d.pvTv)) < 1,
    },
    { nome: "Pesos dívida + capital = 100%", ok: w.pesosOk },
    { nome: "Crescimento terminal < WACC", ok: s.g < w.wacc },
    { nome: "Sensibilidade sem NaN ou infinito", ok: sens.flat().every((v) => Number.isFinite(v)) },
    { nome: "Probabilidades dos cenários = 100%", ok: probs === 100 },
  ];
}

export const REQUIRED_CHAIRS = ["C1", "C2", "C7", "C10", "C12"];
export const votingChairs = (s: HubState) =>
  s.chairs.filter((c) => c.ativa && !c.conflito && c.id !== "C12");

export const CHECKLIST = [
  "Identidade confirmada",
  "Dados confirmados",
  "Checks aprovados",
  "Benchmark validado",
  "Pressupostos aprovados",
  "Cenários executados",
  "Valuation validado",
  "Riscos tratados",
  "Compliance concluído",
  "Red Team executado",
  "Comité concluído",
  "Termos revistos",
];

/** Evidence-based suggestion for each checklist item (the human still ticks it). */
export function checklistEvidence(s: HubState): Record<string, boolean> {
  const rows = modelFor(s);
  const blocking = reconciliationChecks(s, rows).filter((c) => !c.ok && !c.justificado);
  return {
    "Identidade confirmada": !!s.process.id,
    "Dados confirmados": s.histConfirmed,
    "Checks aprovados": blocking.length === 0,
    "Benchmark validado": s.peerConfirmed,
    "Pressupostos aprovados": s.assumptions.every((a) => a.fonte && a.responsavel),
    "Cenários executados": s.scenarios.reduce((a, x) => a + x.probabilidade, 0) === 100,
    "Valuation validado": valuationChecks(s, rows).every((c) => c.ok),
    "Riscos tratados": s.risks.every((r) => r.responsavel && r.prazo),
    "Compliance concluído": s.conflictsDeclared,
    "Red Team executado": s.stressRun,
    "Comité concluído": votingChairs(s).every((c) => !!s.votes[c.id]),
    "Termos revistos": s.funding.minimo <= s.funding.maximo,
  };
}

export interface Gate {
  ok: boolean;
  motivo?: string;
}

export function gate(n: number, s: HubState): Gate {
  const no = (motivo: string): Gate => ({ ok: false, motivo });
  switch (n) {
    case 1:
      return s.auth.loggedIn && s.auth.mfa ? { ok: true } : no("Entre e confirme o código MFA.");
    case 3:
      return s.process.id ? { ok: true } : no("Guarde o processo para criar o identificador.");
    case 4:
      return s.docs.some((d) => d.categoria === "Financeiros")
        ? { ok: true }
        : no("Carregue pelo menos um documento financeiro.");
    case 5:
      return s.processed ? { ok: true } : no("Execute o processamento dos documentos.");
    case 6: {
      const pend = s.fields.filter((f) => f.confianca < 0.75 && f.estado === "Por rever").length;
      if (pend) return no(`${pend} campo(s) de baixa confiança por rever.`);
      return s.extractionConfirmed ? { ok: true } : no("Confirme a extração.");
    }
    case 7: {
      const pend = s.mappings.filter(
        (m) => m.estado === "Por esclarecer" || (!m.contaNormalizada && m.estado !== "Excluída"),
      ).length;
      return pend ? no(`${pend} conta(s) por mapear ou esclarecer.`) : { ok: true };
    }
    case 8: {
      const f = reconciliationChecks(s, modelFor(s)).filter(
        (c) => !c.ok && !c.justificado && (c.severidade === "Crítica" || c.severidade === "Alta"),
      );
      return f.length
        ? no(`${f.length} check(s) crítico/alto por corrigir ou justificar.`)
        : { ok: true };
    }
    case 9:
      return s.histConfirmed ? { ok: true } : no("Confirme os dados históricos.");
    case 10:
      return s.modelIntegrated ? { ok: true } : no("Integre e recalcule o modelo.");
    case 12:
      return s.classConfirmed ? { ok: true } : no("Confirme a classificação setorial.");
    case 13: {
      const inc = s.peers.filter((p) => p.incluida).length;
      if (inc < 5) return no(`Inclua pelo menos 5 pares (atual: ${inc}).`);
      return s.peerConfirmed ? { ok: true } : no("Confirme o peer group.");
    }
    case 17: {
      const t = s.scenarios.reduce((a, x) => a + x.probabilidade, 0);
      return t === 100 ? { ok: true } : no(`As probabilidades somam ${t}% (devem somar 100%).`);
    }
    case 25:
      return s.g < wacc(s.waccIn).wacc
        ? { ok: true }
        : no("Crescimento terminal ≥ WACC: DCF bloqueado.");
    case 27: {
      const p = s.info.filter((i) => i.decisao === "Pendente").length;
      return p ? no(`${p} registo(s) de informação sem decisão.`) : { ok: true };
    }
    case 29:
      return s.stressRun ? { ok: true } : no("Execute pelo menos um stress test.");
    case 30: {
      const miss = REQUIRED_CHAIRS.filter((id) => !s.chairs.find((c) => c.id === id)?.ativa);
      if (miss.length) return no("Ative as cadeiras obrigatórias.");
      return s.conflictsDeclared ? { ok: true } : no("Declare os conflitos de interesse.");
    }
    case 31: {
      const v = votingChairs(s);
      const sem = v.filter((c) => !s.opinions.some((o) => o.chairId === c.id)).length;
      if (sem) return no(`${sem} cadeira(s) sem parecer.`);
      const semVoto = v.filter((c) => !s.votes[c.id]).length;
      return semVoto ? no(`${semVoto} voto(s) por registar.`) : { ok: true };
    }
    case 32:
      return s.funding.minimo <= s.funding.maximo && s.funding.minimo > 0
        ? { ok: true }
        : no("Montante mínimo deve ser > 0 e ≤ máximo.");
    case 33:
      return s.decision ? { ok: true } : no("Registe a decisão humana.");
    default:
      return { ok: true };
  }
}

/** First step before n whose gate is not satisfied (prerequisite banner). */
export function firstBlockedBefore(n: number, s: HubState) {
  for (let i = 1; i < n; i++) if (!gate(i, s).ok) return i;
  return null;
}
