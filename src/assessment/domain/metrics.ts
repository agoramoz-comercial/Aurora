/** Indicator catalogue (passo 11) and the 10-part automatic comment template. */
import type { Metric } from "../types";
import { cagr, HIST_YEARS, ratios, type Ratios, type YearRow } from "./model";

interface MetricDef extends Omit<Metric, "valores"> {
  key: keyof Ratios | "cagr";
}

export const METRIC_DEFS: MetricDef[] = [
  {
    id: "crescimento",
    key: "crescimento",
    nome: "Revenue growth",
    pt: "Crescimento da receita",
    grupo: "Crescimento",
    unidade: "%",
    formula: "Receita(t) / Receita(t−1) − 1",
    melhorSe: "maior",
  },
  {
    id: "cagr",
    key: "cagr",
    nome: "CAGR",
    pt: "Taxa de crescimento anual composta 2023–2025",
    grupo: "Crescimento",
    unidade: "%",
    formula: "(Receita 2025 / Receita 2023)^(1/2) − 1",
    melhorSe: "maior",
  },
  {
    id: "margemBruta",
    key: "margemBruta",
    nome: "Gross margin",
    pt: "Margem bruta",
    grupo: "Rentabilidade",
    unidade: "%",
    formula: "Lucro bruto / Receita",
    melhorSe: "maior",
  },
  {
    id: "margemEbitda",
    key: "margemEbitda",
    nome: "EBITDA margin",
    pt: "Margem EBITDA",
    grupo: "Rentabilidade",
    unidade: "%",
    formula: "EBITDA / Receita",
    melhorSe: "maior",
  },
  {
    id: "margemLiquida",
    key: "margemLiquida",
    nome: "Net margin",
    pt: "Margem líquida",
    grupo: "Rentabilidade",
    unidade: "%",
    formula: "Resultado líquido / Receita",
    melhorSe: "maior",
  },
  {
    id: "roa",
    key: "roa",
    nome: "ROA",
    pt: "Rendibilidade do ativo",
    grupo: "Rentabilidade",
    unidade: "%",
    formula: "Resultado líquido / Ativo total",
    melhorSe: "maior",
  },
  {
    id: "roe",
    key: "roe",
    nome: "ROE",
    pt: "Rendibilidade do capital próprio",
    grupo: "Rentabilidade",
    unidade: "%",
    formula: "Resultado líquido / Capital próprio",
    melhorSe: "maior",
  },
  {
    id: "roic",
    key: "roic",
    nome: "ROIC",
    pt: "Rendibilidade do capital investido",
    grupo: "Rentabilidade",
    unidade: "%",
    formula: "EBIT × (1 − t) / (Dívida + Capital − Caixa)",
    melhorSe: "maior",
  },
  {
    id: "liquidezCorrente",
    key: "liquidezCorrente",
    nome: "Current ratio",
    pt: "Liquidez corrente",
    grupo: "Liquidez",
    unidade: "x",
    formula: "Ativo corrente / Passivo corrente",
    melhorSe: "maior",
  },
  {
    id: "liquidezReduzida",
    key: "liquidezReduzida",
    nome: "Quick ratio",
    pt: "Liquidez reduzida",
    grupo: "Liquidez",
    unidade: "x",
    formula: "(Caixa + Clientes) / Passivo corrente",
    melhorSe: "maior",
  },
  {
    id: "dso",
    key: "dso",
    nome: "DSO",
    pt: "Prazo Médio de Recebimento",
    grupo: "Eficiência",
    unidade: "dias",
    formula: "Clientes / Receita × 365",
    melhorSe: "menor",
  },
  {
    id: "dio",
    key: "dio",
    nome: "DIO",
    pt: "Dias de Inventário",
    grupo: "Eficiência",
    unidade: "dias",
    formula: "Inventário / COGS × 365",
    melhorSe: "menor",
  },
  {
    id: "dpo",
    key: "dpo",
    nome: "DPO",
    pt: "Prazo Médio de Pagamento",
    grupo: "Eficiência",
    unidade: "dias",
    formula: "Fornecedores / COGS × 365",
    melhorSe: "maior",
  },
  {
    id: "ccc",
    key: "ccc",
    nome: "Cash Conversion Cycle",
    pt: "Ciclo de Conversão de Caixa",
    grupo: "Eficiência",
    unidade: "dias",
    formula: "DSO + DIO − DPO",
    melhorSe: "menor",
  },
  {
    id: "dividaCapital",
    key: "dividaCapital",
    nome: "Debt/Equity",
    pt: "Dívida / Capital próprio",
    grupo: "Endividamento",
    unidade: "x",
    formula: "Dívida financeira / Capital próprio",
    melhorSe: "menor",
  },
  {
    id: "dividaLiquidaEbitda",
    key: "dividaLiquidaEbitda",
    nome: "Net debt/EBITDA",
    pt: "Dívida líquida / EBITDA",
    grupo: "Endividamento",
    unidade: "x",
    formula: "(Dívida − Caixa) / EBITDA",
    melhorSe: "menor",
  },
  {
    id: "coberturaJuros",
    key: "coberturaJuros",
    nome: "Interest coverage",
    pt: "Cobertura de juros",
    grupo: "Endividamento",
    unidade: "x",
    formula: "EBIT / Juros",
    melhorSe: "maior",
  },
  {
    id: "dscr",
    key: "dscr",
    nome: "DSCR",
    pt: "Rácio de cobertura do serviço da dívida",
    grupo: "Endividamento",
    unidade: "x",
    formula: "EBITDA / (Juros + Amortização)",
    melhorSe: "maior",
  },
  {
    id: "conversaoCaixa",
    key: "conversaoCaixa",
    nome: "Cash conversion",
    pt: "Conversão de EBITDA em caixa",
    grupo: "Qualidade dos resultados",
    unidade: "%",
    formula: "Cash flow operacional / EBITDA",
    melhorSe: "maior",
  },
];

export function metricSeries(
  rows: YearRow[],
  def: MetricDef,
  years: number[] = HIST_YEARS,
): Record<number, number> {
  if (def.key === "cagr") return { 2025: cagr(rows, 2023, 2025) };
  return Object.fromEntries(years.map((y) => [y, ratios(rows, y)[def.key as keyof Ratios]]));
}

export interface AutoComment {
  observacao: string;
  interpretacao: string;
  causas: string[];
  risco: string;
  alternativa: string;
  evidencia: string[];
  benchmark: string;
  impacto: string;
  recomendacao: string;
  confianca: "Alta" | "Média" | "Baixa";
}

/** Template comment. Hypotheses stay hypotheses: wording never asserts a cause as fact. */
export function autoComment(
  def: MetricDef,
  series: Record<number, number>,
  fmt: (v: number) => string,
  bench?: { mediana: number; n: number },
): AutoComment {
  const ys = Object.keys(series).map(Number).sort();
  const a = series[ys[0]!]!;
  const b = series[ys[ys.length - 1]!]!;
  const up = b > a;
  const good = def.melhorSe === "maior" ? up : !up;
  if (def.id === "dso")
    return {
      observacao: `O DSO aumentou de ${fmt(a)} para ${fmt(b)}.`,
      interpretacao: "A empresa demorou mais tempo a converter vendas a crédito em caixa.",
      causas: [
        "Deterioração da cobrança",
        "Mudança de mix",
        "Sazonalidade",
        "Fatura relevante próxima do fecho",
        "Clientes com prazos mais longos",
      ],
      risco: "Pressão de liquidez e possível risco de crédito.",
      alternativa:
        "O aumento pode refletir prazos contratuais mais longos com o maior cliente, sem perda de qualidade de crédito.",
      evidencia: [
        "Aging de clientes",
        "Recebimentos posteriores ao fecho",
        "Contratos",
        "Concentração por cliente",
        "Dados mensais",
      ],
      benchmark: bench
        ? `Mediana do grupo: ${fmt(bench.mediana)} (n = ${bench.n}).`
        : "Sem benchmark.",
      impacto: "Cada 10 dias de DSO equivalem a cerca de 24 M MZN de caixa em 2025 (dados demo).",
      recomendacao:
        "Obter aging e recebimentos pós-fecho antes de concluir. Considerar covenant de DSO.",
      confianca: "Média",
    };
  return {
    observacao:
      ys.length > 1
        ? `${def.pt} passou de ${fmt(a)} (${ys[0]}) para ${fmt(b)} (${ys[ys.length - 1]}).`
        : `${def.pt}: ${fmt(b)}.`,
    interpretacao: good
      ? "Evolução favorável face ao critério do indicador."
      : "Evolução desfavorável face ao critério do indicador.",
    causas: [
      "Hipótese: alteração de preços ou custos",
      "Hipótese: alteração de volume ou mix",
      "Hipótese: efeito de itens não recorrentes",
    ],
    risco: good
      ? "Sustentabilidade da melhoria por confirmar."
      : "Pode afetar a capacidade de pagamento e o valuation.",
    alternativa:
      "A variação pode resultar de reclassificações contabilísticas e não de desempenho operacional.",
    evidencia: ["Detalhe por segmento", "Notas às contas", "Dados mensais"],
    benchmark: bench
      ? `Mediana do grupo: ${fmt(bench.mediana)} (n = ${bench.n}).`
      : "Sem benchmark para este indicador.",
    impacto: "A quantificar nos cenários (passo 17).",
    recomendacao: good
      ? "Manter como pressuposto base, com sensibilidade."
      : "Investigar causas antes de projetar.",
    confianca: ys.length >= 3 ? "Média" : "Baixa",
  };
}
