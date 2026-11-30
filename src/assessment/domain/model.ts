/**
 * Deterministic three-statement model used by the wireframe.
 * Units: thousands of MZN. Statements reconcile by construction:
 *   CFO = NI + D&A − ΔAR − ΔInv + ΔAP;  CFI = −capex;  CFF = Δdebt
 *   ⇒ Δassets = NI + ΔAP + Δdebt = Δ(liabilities + equity).
 * Numbers are fictitious demo data, not an analysis of a real company.
 */
import type { Period, Scenario, ScenarioId } from "../types";

export const YEARS = [2023, 2024, 2025, 2026, 2027, 2028, 2029, 2030] as const;
export type Year = (typeof YEARS)[number];
export const HIST_YEARS: Year[] = [2023, 2024, 2025];
export const PROJ_YEARS: Year[] = [2026, 2027, 2028, 2029, 2030];
export const PERIODS: Period[] = YEARS.map((ano) => ({
  ano,
  tipo: ano <= 2025 ? "Histórico" : ano === 2026 ? "Estimativa" : "Projeção",
}));
export const periodType = (y: number) => PERIODS.find((p) => p.ano === y)?.tipo ?? "Projeção";

export const TAX = 0.32; // IRPC MZ (demo assumption)
export const RATE = 0.18; // average cost of debt on opening balance
export const DA_RATE = 0.09; // D&A on opening PP&E

interface YearDrivers {
  rev?: number;
  growth?: number;
  gm: number;
  opex: number;
  capex: number;
  dso: number;
  dio: number;
  dpo: number;
  newDebt: number;
  amort: number;
}

const HIST: Record<number, YearDrivers> = {
  2023: {
    rev: 720_000,
    gm: 0.31,
    opex: 0.172,
    capex: 0.05,
    dso: 47,
    dio: 62,
    dpo: 45,
    newDebt: 50_000,
    amort: 40_000,
  },
  2024: {
    rev: 805_000,
    gm: 0.302,
    opex: 0.174,
    capex: 0.055,
    dso: 58,
    dio: 66,
    dpo: 44,
    newDebt: 60_000,
    amort: 40_000,
  },
  2025: {
    rev: 868_000,
    gm: 0.291,
    opex: 0.176,
    capex: 0.045,
    dso: 71,
    dio: 70,
    dpo: 41,
    newDebt: 40_000,
    amort: 40_000,
  },
};

const OPEN = { cash: 95_000, ar: 82_000, inv: 80_000, ppe: 300_000, ap: 58_000, debt: 210_000 };

export const SCENARIOS: Scenario[] = [
  {
    id: "conservador",
    nome: "Conservador",
    probabilidade: 25,
    bloqueado: false,
    drivers: {
      crescimento: 3,
      margemBruta: 28.5,
      opexPct: 18,
      capexPct: 4,
      dso: 70,
      dio: 72,
      dpo: 42,
    },
  },
  {
    id: "base",
    nome: "Base",
    probabilidade: 50,
    bloqueado: false,
    drivers: {
      crescimento: 8,
      margemBruta: 30,
      opexPct: 17.2,
      capexPct: 5,
      dso: 60,
      dio: 66,
      dpo: 45,
    },
  },
  {
    id: "otimista",
    nome: "Otimista",
    probabilidade: 25,
    bloqueado: false,
    drivers: {
      crescimento: 12,
      margemBruta: 31.5,
      opexPct: 16.8,
      capexPct: 6,
      dso: 52,
      dio: 60,
      dpo: 50,
    },
  },
];

export interface Shock {
  receita?: number; // % change on projected revenue (−0.15 = −15%)
  margem?: number; // pp change on gross margin (−3 = −3pp)
  juros?: number; // pp added to cost of debt
  dso?: number; // days added
  capex?: number; // % change on capex
  fx?: number; // % depreciation of MZN (pass-through on 30% imported COGS)
  cogs?: number; // % change on COGS
  funding?: number; // multiplier on crowdfunding raised (0.5 = half)
  dpo?: number;
  dio?: number;
}

export interface ModelInput {
  drivers: Scenario["drivers"];
  shock?: Shock;
  /** Crowdfunding raised in 2027 (k MZN), booked as debt-like instrument in this wireframe. */
  funding?: number;
}

export interface YearRow {
  ano: Year;
  receita: number;
  cogs: number;
  lucroBruto: number;
  opex: number;
  ebitda: number;
  da: number;
  ebit: number;
  juros: number;
  ebt: number;
  impostos: number;
  resultadoLiquido: number;
  caixa: number;
  clientes: number;
  inventario: number;
  ppe: number;
  totalAtivo: number;
  fornecedores: number;
  divida: number;
  capitalProprio: number;
  totalPassivoCapital: number;
  varClientes: number;
  varInventario: number;
  varFornecedores: number;
  cfo: number;
  capex: number;
  cfi: number;
  novaDivida: number;
  amortizacao: number;
  cff: number;
  caixaInicial: number;
  caixaFinal: number;
  dso: number;
  dio: number;
  dpo: number;
}

const r0 = (n: number) => Math.round(n);

export function runModel(input: ModelInput): YearRow[] {
  const s = input.shock ?? {};
  const d = input.drivers;
  const rows: YearRow[] = [];
  let prev = {
    ...OPEN,
    equity: OPEN.cash + OPEN.ar + OPEN.inv + OPEN.ppe - OPEN.ap - OPEN.debt,
    rev: 0,
  };
  for (const ano of YEARS) {
    const h = HIST[ano];
    const proj = !h;
    const drv: YearDrivers = h ?? {
      growth: d.crescimento / 100,
      gm: d.margemBruta / 100,
      opex: d.opexPct / 100,
      capex: d.capexPct / 100,
      dso: d.dso,
      dio: d.dio,
      dpo: d.dpo,
      newDebt: 0,
      amort: 45_000,
    };
    let receita = drv.rev ?? prev.rev * (1 + (drv.growth ?? 0));
    if (proj && s.receita) receita *= 1 + s.receita;
    let gm = drv.gm + (proj && s.margem ? s.margem / 100 : 0);
    let cogs = receita * (1 - gm);
    if (proj && s.fx) cogs *= 1 + 0.3 * s.fx;
    if (proj && s.cogs) cogs *= 1 + s.cogs;
    gm = 1 - cogs / receita;
    const lucroBruto = receita - cogs;
    const opex = receita * drv.opex;
    const ebitda = lucroBruto - opex;
    const da = prev.ppe * DA_RATE;
    const ebit = ebitda - da;
    const juros = prev.debt * (RATE + (proj && s.juros ? s.juros / 100 : 0));
    const ebt = ebit - juros;
    const impostos = Math.max(0, ebt) * TAX;
    const resultadoLiquido = ebt - impostos;

    const dso = drv.dso + (proj && s.dso ? s.dso : 0);
    const dio = drv.dio + (proj && s.dio ? s.dio : 0);
    const dpo = drv.dpo + (proj && s.dpo ? s.dpo : 0);
    const clientes = (receita * dso) / 365;
    const inventario = (cogs * dio) / 365;
    const fornecedores = (cogs * dpo) / 365;
    const capex = receita * drv.capex * (proj && s.capex ? 1 + s.capex : 1);
    const ppe = prev.ppe + capex - da;
    const funding = ano === 2027 ? (input.funding ?? 0) * (s.funding ?? 1) : 0;
    const novaDivida = drv.newDebt + funding;
    const amortizacao = Math.min(drv.amort, prev.debt + novaDivida);
    const divida = prev.debt + novaDivida - amortizacao;

    const varClientes = clientes - prev.ar;
    const varInventario = inventario - prev.inv;
    const varFornecedores = fornecedores - prev.ap;
    const cfo = resultadoLiquido + da - varClientes - varInventario + varFornecedores;
    const cfi = -capex;
    const cff = novaDivida - amortizacao;
    const caixaInicial = prev.cash;
    const caixaFinal = caixaInicial + cfo + cfi + cff;
    const capitalProprio = prev.equity + resultadoLiquido;
    const totalAtivo = caixaFinal + clientes + inventario + ppe;
    const totalPassivoCapital = fornecedores + divida + capitalProprio;

    rows.push({
      ano,
      receita,
      cogs,
      lucroBruto,
      opex,
      ebitda,
      da,
      ebit,
      juros,
      ebt,
      impostos,
      resultadoLiquido,
      caixa: caixaFinal,
      clientes,
      inventario,
      ppe,
      totalAtivo,
      fornecedores,
      divida,
      capitalProprio,
      totalPassivoCapital,
      varClientes,
      varInventario,
      varFornecedores,
      cfo,
      capex,
      cfi,
      novaDivida,
      amortizacao,
      cff,
      caixaInicial,
      caixaFinal,
      dso,
      dio,
      dpo,
    });
    prev = {
      cash: caixaFinal,
      ar: clientes,
      inv: inventario,
      ppe,
      ap: fornecedores,
      debt: divida,
      equity: capitalProprio,
      rev: receita,
    };
  }
  return rows;
}

export const byYear = (rows: YearRow[], ano: number) => rows.find((r) => r.ano === ano)!;

/* ------------------------------------------------------------------ ratios */

export interface Ratios {
  crescimento: number;
  margemBruta: number;
  margemEbitda: number;
  margemLiquida: number;
  roa: number;
  roe: number;
  roic: number;
  liquidezCorrente: number;
  liquidezReduzida: number;
  dso: number;
  dio: number;
  dpo: number;
  ccc: number;
  dividaCapital: number;
  dividaLiquidaEbitda: number;
  coberturaJuros: number;
  dscr: number;
  conversaoCaixa: number;
}

export function ratios(rows: YearRow[], ano: number): Ratios {
  const r = byYear(rows, ano);
  const p = rows.find((x) => x.ano === ano - 1);
  const passivoCorrente = r.fornecedores + 45_000; // current portion of debt (demo)
  return {
    crescimento: p ? (r.receita / p.receita - 1) * 100 : NaN,
    margemBruta: (r.lucroBruto / r.receita) * 100,
    margemEbitda: (r.ebitda / r.receita) * 100,
    margemLiquida: (r.resultadoLiquido / r.receita) * 100,
    roa: (r.resultadoLiquido / r.totalAtivo) * 100,
    roe: (r.resultadoLiquido / r.capitalProprio) * 100,
    roic: ((r.ebit * (1 - TAX)) / (r.divida + r.capitalProprio - r.caixa)) * 100,
    liquidezCorrente: (r.caixa + r.clientes + r.inventario) / passivoCorrente,
    liquidezReduzida: (r.caixa + r.clientes) / passivoCorrente,
    dso: r.dso,
    dio: r.dio,
    dpo: r.dpo,
    ccc: r.dso + r.dio - r.dpo,
    dividaCapital: r.divida / r.capitalProprio,
    dividaLiquidaEbitda: (r.divida - r.caixa) / r.ebitda,
    coberturaJuros: r.ebit / r.juros,
    dscr: r.ebitda / (r.juros + r.amortizacao),
    conversaoCaixa: (r.cfo / r.ebitda) * 100,
  };
}

export const cagr = (rows: YearRow[], a: number, b: number) =>
  (Math.pow(byYear(rows, b).receita / byYear(rows, a).receita, 1 / (b - a)) - 1) * 100;

/** Funding need: cash shortfall against a minimum cash buffer of 5% of revenue. */
export function fundingNeed(rows: YearRow[]) {
  return Math.max(
    0,
    ...rows.filter((r) => r.ano >= 2026).map((r) => 0.05 * r.receita - r.caixaFinal),
  );
}

/* --------------------------------------------------------------- valuation */

export interface WaccInput {
  rf: number;
  erp: number;
  beta: number;
  crp: number;
  kd: number;
  wd: number;
  we: number;
}
export const WACC_BASE: WaccInput = {
  rf: 12.5,
  erp: 6.5,
  beta: 1.1,
  crp: 4,
  kd: 18,
  wd: 40,
  we: 60,
};

export function wacc(w: WaccInput) {
  const ke = w.rf + w.beta * w.erp + w.crp;
  const kdNet = w.kd * (1 - TAX);
  return {
    ke,
    kdNet,
    wacc: (w.we / 100) * ke + (w.wd / 100) * kdNet,
    pesosOk: Math.abs(w.wd + w.we - 100) < 1e-9,
  };
}

export interface Dcf {
  ok: boolean;
  erro?: string;
  fcff: { ano: number; fcff: number; fator: number; pv: number }[];
  tv: number;
  pvTv: number;
  ev: number;
  dividaLiquida: number;
  equity: number;
}

export function dcf(rows: YearRow[], waccPct: number, gPct: number): Dcf {
  const base = byYear(rows, 2025);
  const dividaLiquida = base.divida - base.caixa;
  if (!(gPct < waccPct))
    return {
      ok: false,
      erro: "Crescimento terminal igual ou superior ao WACC: o DCF fica bloqueado.",
      fcff: [],
      tv: NaN,
      pvTv: NaN,
      ev: NaN,
      dividaLiquida,
      equity: NaN,
    };
  const w = waccPct / 100;
  const g = gPct / 100;
  const fcff = PROJ_YEARS.map((ano, i) => {
    const r = byYear(rows, ano);
    const dNwc = r.varClientes + r.varInventario - r.varFornecedores;
    const f = r.ebit * (1 - TAX) + r.da - r.capex - dNwc;
    const fator = 1 / Math.pow(1 + w, i + 1);
    return { ano, fcff: f, fator, pv: f * fator };
  });
  const last = fcff[fcff.length - 1]!;
  const tv = (last.fcff * (1 + g)) / (w - g);
  const pvTv = tv * last.fator;
  const ev = fcff.reduce((a, x) => a + x.pv, 0) + pvTv;
  return { ok: true, fcff, tv, pvTv, ev, dividaLiquida, equity: ev - dividaLiquida };
}

export function sensitivity(rows: YearRow[], waccs: number[], gs: number[]) {
  return waccs.map((w) => gs.map((g) => dcf(rows, w, g).equity));
}

export const scenarioById = (list: Scenario[], id: ScenarioId) => list.find((s) => s.id === id)!;
