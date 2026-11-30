/**
 * L2 — four-level summaries built from the app's own data (no invented numbers).
 * N1 hero · N2 rail items · N3 fields · N4 technical note. Used by ConsoleShell.
 */
import { primaryNews } from "@/data/newsData";
import { holdingsData, portfolioMetrics } from "@/data/portfolio";
import { ACCOUNTS, DEBTS, seedGoals } from "@/data/personalFinance/seed";
import { demoTraders } from "@/lib/operadores/demo";
import { score } from "@/lib/operadores/score";
import type { SectionId } from "../navigation";
import type { ConsoleArea, ConsoleItem, Tone } from "./areas";
import { PALETTE } from "./palette";

const pt = (n: number, d = 1) =>
  n.toLocaleString("pt-PT", { minimumFractionDigits: d, maximumFractionDigits: d });
const pct = (f: number, d = 1) => `${f > 0 ? "+" : ""}${pt(f * 100, d)}%`;
const mzn = (n: number) => `${Math.round(n).toLocaleString("pt-PT")} MZN`;
const usd = (n: number) => `${Math.round(n).toLocaleString("pt-PT")} USD`;
const toneOf = (x: number, warn = 0): Tone => (x > warn ? "good" : x < -warn ? "bad" : "warn");

const CONF: Record<string, string> = { high: "alta", medium: "média", low: "baixa" };
const ago = (m: number) =>
  m < 60 ? `${m} min` : m < 2880 ? `${Math.round(m / 60)} h` : `${Math.round(m / 1440)} dias`;

function news(): ConsoleArea {
  const list = [...primaryNews].sort((a, b) => b.impactScore - a.impactScore).slice(0, 6);
  const top = list[0]!;
  const items: ConsoleItem[] = list.map((n) => ({
    id: n.id,
    title: n.headline,
    detail: `Impacto ${n.impactScore} · ${n.ticker} ${pct(n.priceChange / 100)}`,
    meta: `${n.source} · há ${ago(n.minutesAgo)}`,
    tone:
      n.attentionLevel === "critical" ? "bad" : n.attentionLevel === "high" ? "warn" : undefined,
    fields: [
      ["Impacto", String(n.impactScore)],
      ["Ativo", `${n.ticker} · ${n.assetName}`],
      ["Variação", pct(n.priceChange / 100)],
      ["Horizonte", n.horizon],
    ],
    tech: `${n.summary} Fontes: ${n.sourceCount} · evidências: ${n.evidenceCount} · confiança: ${CONF[n.confidenceBand] ?? n.confidenceBand}.`,
  }));
  return {
    id: "home",
    ...PALETTE.home,
    eyebrow: "Notícias · impacto em carteira",
    hero: {
      label: "Maior impacto agora",
      value: String(top.impactScore),
      delta: `${top.ticker} · ${top.headline}`,
      tone: items[0]!.tone,
    },
    sub: `${list.filter((n) => n.impactScore >= 60).length} notícias com impacto acima de 60.`,
    tileStat: "",
    railLabel: "Notícias por impacto",
    items,
  };
}

function portfolio(): ConsoleArea {
  const m = portfolioMetrics;
  const hs = [...holdingsData].sort((a, b) => b.exposurePct - a.exposurePct).slice(0, 8);
  const items: ConsoleItem[] = hs.map((h) => ({
    id: h.symbol,
    title: `${h.symbol} · ${h.name}`,
    detail: `Peso ${pt(h.exposurePct * 100)}% · hoje ${pct(h.dailyChangePct)}`,
    meta: `${h.sector}${h.pctFromStopLoss < 0.05 ? " · perto do stop" : ""}`,
    tone: h.pctFromStopLoss < 0.05 ? "bad" : toneOf(h.dailyChangePct, 0.002),
    fields: [
      ["Posição", usd(h.positionSize)],
      ["Peso", `${pt(h.exposurePct * 100)}%`],
      ["Lucro desde a compra", usd(h.profitSinceInception)],
      ["Distância ao stop", `${pt(h.pctFromStopLoss * 100)}%`],
    ],
    tech: `Beta ${pt(h.beta, 2)} · exposição beta ${pt(h.betaExposurePct * 100)}% · setor ${h.sector} (${pt(h.sectorExposurePct * 100)}%). ${h.catalysts ?? ""}`,
  }));
  return {
    id: "grid",
    ...PALETTE.grid,
    eyebrow: "Carteira · gestão institucional",
    hero: {
      label: "Valor da carteira (AUM)",
      value: usd(m.aum),
      delta: `${pct(m.dailyPerf, 2)} hoje · ${pct(m.ytdPerf)} no ano`,
      tone: toneOf(m.dailyPerf),
    },
    sub: `${holdingsData.length} posições · alfa no ano ${pct(m.ytdAlpha)} · maior setor ${pt(m.largestSectorExposurePct * 100)}%.`,
    tileStat: "",
    railLabel: "Posições por peso",
    items,
  };
}

function operadores(): ConsoleArea {
  const ranked = demoTraders()
    .map((t) => ({ t, s: score(t.trades, t.seal) }))
    .sort((a, b) => b.s.total - a.s.total);
  const top = ranked[0]!;
  const items: ConsoleItem[] = ranked.map(({ t, s }) => ({
    id: t.id,
    title: t.nome,
    detail: `Nota ${Math.round(s.total)} · ${t.seal}`,
    meta: `${t.categoria} · ${s.metrics.trades} operações`,
    tone: s.total >= 85 ? "good" : s.total >= 60 ? "warn" : "bad",
    fields: [
      ["Retorno anual", pct(s.metrics.retornoAnual)],
      ["Queda máxima", pct(-s.metrics.maxDD)],
      ["Meses positivos", `${Math.round(s.metrics.pctMesesPos * 100)}%`],
      ["Taxa de acerto", `${Math.round(s.metrics.winRate * 100)}%`],
    ],
    tech: `Forças: ${s.forcas.join("; ") || "—"}. Fraquezas: ${s.fraquezas.join("; ") || "—"}. Sugestão: ${s.sugestao}`,
  }));
  return {
    id: "operadores",
    ...PALETTE.operadores,
    eyebrow: "Operadores · nota de traders",
    hero: {
      label: "Melhor nota",
      value: String(Math.round(top.s.total)),
      delta: `${top.t.nome} · ${top.t.seal}`,
      tone: "good",
    },
    sub: `${ranked.length} traders avaliados · dados de demonstração do módulo Operadores.`,
    tileStat: "",
    railLabel: "Ranking de traders",
    items,
  };
}

function financas(): ConsoleArea {
  const assets = ACCOUNTS.filter((a) => a.balance > 0).reduce((s, a) => s + a.balance, 0);
  const debt = DEBTS.reduce((s, d) => s + d.balance, 0);
  const goals = seedGoals();
  const items: ConsoleItem[] = [
    ...DEBTS.map((d) => ({
      id: d.id,
      title: d.name,
      detail: `${mzn(d.balance)} · taxa ${pt(d.apr, 0)}%`,
      meta: `Mínimo ${mzn(d.minimum)}/mês`,
      tone: (d.apr >= 25 ? "bad" : d.apr >= 15 ? "warn" : "good") as Tone,
      fields: [
        ["Saldo", mzn(d.balance)],
        ["Taxa anual", `${pt(d.apr, 0)}%`],
        ["Prestação mínima", mzn(d.minimum)],
      ] as [string, string][],
      tech: "Dívidas com taxa mais alta primeiro (método avalanche) reduzem o custo total de juros.",
    })),
    ...goals.slice(0, 3).map((g) => {
      const r = g;
      const cur = r.saved;
      return {
        id: r.id,
        title: `Meta · ${r.name}`,
        detail: `${Math.round((cur / r.target) * 100)}% de ${mzn(r.target)}`,
        meta: "Objetivo",
        tone: "good" as Tone,
        fields: [
          ["Objetivo", mzn(r.target)],
          ["Poupado", mzn(cur)],
        ] as [string, string][],
        tech: "Progresso calculado a partir do registo local da área Finanças.",
      };
    }),
  ];
  return {
    id: "financas",
    ...PALETTE.financas,
    eyebrow: "Finanças pessoais · agregado demo (Maputo)",
    hero: {
      label: "Património líquido",
      value: mzn(assets - debt),
      delta: `Ativos ${mzn(assets)} · dívidas ${mzn(debt)}`,
      tone: toneOf(assets - debt),
    },
    sub: `${DEBTS.length} dívidas · ${goals.length} metas. Valores do agregado de demonstração da área.`,
    tileStat: "",
    railLabel: "Dívidas e metas",
    items,
  };
}

const BUILDERS: Partial<Record<SectionId, () => ConsoleArea>> = {
  home: news,
  grid: portfolio,
  operadores,
  financas,
};
const cache = new Map<SectionId, ConsoleArea>();
export function summaryFor(id: SectionId): ConsoleArea | null {
  const b = BUILDERS[id];
  if (!b) return null;
  if (!cache.has(id)) cache.set(id, b());
  return cache.get(id)!;
}
