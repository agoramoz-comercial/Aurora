/**
 * L2 — four-level summaries built from the app's own data (no invented numbers).
 * N1 hero · N2 rail items · N3 fields · N4 technical note. Used by ConsoleShell.
 */
import { primaryNews } from "@/data/newsData";
import { evaluateAlerts } from "@/data/alertsEngine";
import { BROKERS, CLASS_LABEL, METHOD_META } from "@/data/brokers";
import { SEED_LISTINGS, CATEGORY_BY_ID } from "@/data/marketplaceData";
import { SEED_THESES } from "@/data/proofmarket/seed";
import { YEARS, deliveriesData, teslaDrivers } from "@/data/teslaModel";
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

export const newsItem = (n: (typeof primaryNews)[number]): ConsoleItem => ({
  id: n.id,
  title: n.headline,
  detail: `Impacto ${n.impactScore} · ${n.ticker} ${pct(n.priceChange / 100)}`,
  meta: `${n.source} · há ${ago(n.minutesAgo)}`,
  tone: n.attentionLevel === "critical" ? "bad" : n.attentionLevel === "high" ? "warn" : undefined,
  fields: [
    ["Impacto", String(n.impactScore)],
    ["Ativo", `${n.ticker} · ${n.assetName}`],
    ["Variação", pct(n.priceChange / 100)],
    [
      "Horizonte",
      (
        {
          intraday: "intradiário",
          "1-5d": "1 a 5 dias",
          "1-4w": "1 a 4 semanas",
          structural: "estrutural",
        } as Record<string, string>
      )[n.horizon] ?? n.horizon,
    ],
  ],
  tech: `${n.summary} Fontes: ${n.sourceCount} · evidências: ${n.evidenceCount} · confiança: ${CONF[n.confidenceBand] ?? n.confidenceBand}.`,
});

function news(): ConsoleArea {
  const list = [...primaryNews].sort((a, b) => b.impactScore - a.impactScore).slice(0, 6);
  const top = list[0]!;
  const items: ConsoleItem[] = list.map(newsItem);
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
    ring: hs.map((h, i) => ({
      id: h.symbol,
      label: h.symbol,
      weight: h.exposurePct,
      color: RING[i % RING.length]!,
    })),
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

const RING = [
  "#3fd0c9",
  "#5b8cff",
  "#8b6cff",
  "#f6c95a",
  "#5ee3a1",
  "#ff8a5b",
  "#ff7ab6",
  "#bfa8ff",
];
const SEV: Record<string, Tone | undefined> = { critical: "bad", warning: "warn", info: undefined };
const SEV_PT: Record<string, string> = {
  critical: "crítico",
  warning: "aviso",
  info: "informação",
};

function analytics(): ConsoleArea {
  const order = { critical: 0, warning: 1, info: 2 } as const;
  const al = [...evaluateAlerts()].sort((a, b) => order[a.severity] - order[b.severity]);
  const crit = al.filter((a) => a.severity === "critical").length;
  return {
    id: "bars",
    ...PALETTE.bars,
    eyebrow: "Analytics · motor de alertas da carteira",
    hero: {
      label: "Alertas ativos",
      value: String(al.length),
      delta: `${crit} críticos · ${al.length - crit} outros`,
      tone: crit ? "bad" : al.length ? "warn" : "good",
    },
    sub: "Regras macro, micro, nano e de sentimento avaliadas sobre as posições da carteira.",
    tileStat: "",
    railLabel: "Alertas por gravidade",
    items: al.slice(0, 10).map((a) => ({
      id: a.id,
      title: a.ruleName,
      detail: a.message,
      meta: `${a.category} · ${a.affectedAssets.slice(0, 3).join(", ") || "carteira"}`,
      tone: SEV[a.severity],
      fields: [
        ["Gravidade", SEV_PT[a.severity] ?? a.severity],
        ["Categoria", a.category],
        ["Ativos", a.affectedAssets.join(", ") || "—"],
      ],
      tech: `${a.message} Separador de destino: ${a.targetTab}.`,
    })),
  };
}

function brokers(): ConsoleArea {
  return {
    id: "brokers",
    ...PALETTE.brokers,
    eyebrow: "Corretoras · ligações suportadas",
    hero: {
      label: "Corretoras disponíveis",
      value: String(BROKERS.length),
      delta: `${BROKERS.filter((b) => b.methods.includes("api")).length} com ligação por API`,
      tone: "good",
    },
    sub: "Classes de ativos e métodos de ligação de cada corretora. Contas demo por omissão.",
    tileStat: "",
    railLabel: "Corretoras",
    items: BROKERS.map((b) => ({
      id: b.id,
      title: b.name,
      detail: b.classes.map((c) => CLASS_LABEL[c]).join(" · "),
      meta: `${b.region} · ${b.methods.map((m) => METHOD_META[m].label).join(", ")}`,
      fields: [
        ["Região", b.region],
        ["Classes", String(b.classes.length)],
        ["Ligação", b.methods.map((m) => METHOD_META[m].label).join(", ")],
        ["Universo demo", `${b.universe.length} instrumentos`],
      ],
      tech: b.methods.map((m) => `${METHOD_META[m].label}: ${METHOD_META[m].hint}`).join(" "),
    })),
  };
}

function benchmark(): ConsoleArea {
  const m = portfolioMetrics;
  const rows: [string, string, number, string][] = [
    ["ytd", "Desempenho no ano", m.ytdPerf, "Retorno da carteira desde 1 de janeiro."],
    ["alpha", "Alfa no ano", m.ytdAlpha, "Retorno acima do índice de referência no ano."],
    ["mtd", "Desempenho no mês", m.mtdPerf, "Retorno desde o início do mês."],
    ["mtda", "Alfa no mês", m.mtdAlpha, "Retorno acima do índice no mês."],
    [
      "inc",
      "Desde o início",
      m.perfSinceInception,
      "Retorno acumulado desde a criação da carteira.",
    ],
  ];
  return {
    id: "benchmarkPage",
    ...PALETTE.benchmarkPage,
    eyebrow: "Benchmark · carteira vs. índice",
    hero: {
      label: "Alfa no ano",
      value: pct(m.ytdAlpha),
      delta: `Carteira ${pct(m.ytdPerf)} no ano · beta líquido ${pt(m.betaNetExposure, 2)}`,
      tone: toneOf(m.ytdAlpha),
    },
    sub: "Métricas de desempenho da carteira institucional usadas pela área.",
    tileStat: "",
    railLabel: "Desempenho e alfa",
    items: rows.map(([id, t, v, d]) => ({
      id,
      title: t,
      detail: pct(v),
      meta: "Carteira institucional",
      tone: toneOf(v),
      fields: [[t, pct(v)]],
      tech: d,
    })),
  };
}

function dcf(): ConsoleArea {
  const d = teslaDrivers;
  const ke = d.treasuryYield10Y + d.companyBeta * d.marketRiskPremium;
  const last = YEARS.map((y) => y.isActual).lastIndexOf(true);
  const yr = YEARS[last]!.year;
  const rows = [...deliveriesData].sort((a, b) => (b.values[last] ?? 0) - (a.values[last] ?? 0));
  const tot = rows.reduce((s, r) => s + (r.values[last] ?? 0), 0);
  return {
    id: "teslaModel",
    ...PALETTE.teslaModel,
    eyebrow: `Modelo DCF · ${d.company}`,
    hero: {
      label: "Preço por ação no modelo",
      value: `${pt(d.sharePrice, 2)} ${d.currency}`,
      delta: `Custo do capital próprio ${pct(ke)} (CAPM) · beta ${pt(d.companyBeta, 2)}`,
      tone: undefined,
    },
    sub: `${Math.round(tot).toLocaleString("pt-PT")} entregas em ${yr} (último ano real do modelo).`,
    tileStat: "",
    railLabel: `Entregas por modelo · ${yr}`,
    items: rows.map((r) => ({
      id: r.model,
      title: r.model,
      detail: `${Math.round(r.values[last] ?? 0).toLocaleString("pt-PT")} entregas em ${yr}`,
      meta: tot ? `${pt(((r.values[last] ?? 0) / tot) * 100)}% do total` : "",
      fields: [
        [`Entregas ${yr}`, Math.round(r.values[last] ?? 0).toLocaleString("pt-PT")],
        [
          `Previsão ${YEARS[YEARS.length - 1]!.year}`,
          Math.round(r.values[YEARS.length - 1] ?? 0).toLocaleString("pt-PT"),
        ],
      ],
      tech: `Pressupostos: taxa sem risco ${pct(d.treasuryYield10Y, 2)}, prémio de risco ${pct(d.marketRiskPremium)}, imposto ${pct(d.corporateTaxRate, 0)}, inflação ${pct(d.expectedInflation)}.`,
    })),
  };
}

function marketplace(): ConsoleArea {
  const l = [...SEED_LISTINGS].sort((a, b) => b.watchers - a.watchers);
  const total = l.reduce((s, x) => s + x.priceUsd, 0);
  return {
    id: "marketplace",
    ...PALETTE.marketplace,
    eyebrow: "Marketplace · listagens",
    hero: {
      label: "Listagens ativas",
      value: String(l.length),
      delta: `${usd(total)} em valor anunciado`,
      tone: undefined,
    },
    sub: `${new Set(l.map((x) => x.category)).size} categorias · ordenadas por quem as segue.`,
    tileStat: "",
    railLabel: "Mais seguidas",
    items: l.slice(0, 10).map((x) => ({
      id: x.id,
      title: x.title,
      detail: usd(x.priceUsd),
      meta: `${CATEGORY_BY_ID[x.category]?.label ?? x.category} · ${x.location}`,
      fields: [
        ["Preço", usd(x.priceUsd)],
        ["Estado", x.condition],
        ["Visitas", x.views.toLocaleString("pt-PT")],
        ["A seguir", String(x.watchers)],
      ],
      tech: x.description,
    })),
  };
}

const HZ: Record<string, string> = {
  lt3m: "< 3 meses",
  "3-12m": "3 a 12 meses",
  "1-3a": "1 a 3 anos",
  gt3a: "> 3 anos",
};

function proofmarket(): ConsoleArea {
  const th = SEED_THESES;
  const open = th.filter((t) => t.counterOpen).length;
  return {
    id: "proofmarket",
    ...PALETTE.proofmarket,
    eyebrow: "Aurora Chat · teses auditáveis",
    hero: {
      label: "Teses publicadas",
      value: String(th.length),
      delta: `${open} com contra-tese aberta`,
      tone: undefined,
    },
    sub: "Cada tese tem mecanismo, riscos, critério de invalidação e revisões datadas.",
    tileStat: "",
    railLabel: "Teses",
    items: th.slice(0, 10).map((t) => {
      const v = t.versions[t.versions.length - 1]!;
      return {
        id: t.id,
        title: `${t.entity.name} · ${t.stance}`,
        detail: v.claim,
        meta: `${t.status} · revisão ${t.reviewDue}`,
        tone: t.counterOpen ? ("warn" as Tone) : undefined,
        fields: [
          ["Horizonte", HZ[t.horizon] ?? t.horizon],
          ["Risco", String(t.risk)],
          ["Versão", v.version],
          ["Revisões", String(t.reviews.length)],
        ],
        tech: `Mecanismo: ${v.mechanism} Invalidação: ${v.invalidation}`,
      };
    }),
  };
}

const BUILDERS: Partial<Record<SectionId, () => ConsoleArea>> = {
  home: news,
  grid: portfolio,
  operadores,
  financas,
  bars: analytics,
  brokers,
  benchmarkPage: benchmark,
  teslaModel: dcf,
  marketplace,
  proofmarket,
};
const cache = new Map<SectionId, ConsoleArea>();
export function summaryFor(id: SectionId): ConsoleArea | null {
  const b = BUILDERS[id];
  if (!b) return null;
  if (!cache.has(id)) cache.set(id, b());
  return cache.get(id)!;
}
