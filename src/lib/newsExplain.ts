/**
 * Claim → definition → practical reading → short thesis.
 * Every statement in the news analysis gets: what it is (definition), how it is computed
 * (method + source) and what it means here (reading built only from the item's own numbers).
 * The thesis is derived by explicit rules from verdict, analogs, catalysts and drivers.
 */
import type { PrimaryNewsItem } from "@/data/newsData";
import { MIN_SAMPLE, type Direction, type NewsIntel } from "@/lib/newsIntel";

export interface SummaryLike {
  intel: NewsIntel;
  v: { dir: Direction; score: number; rule: string };
  up: { p: number; lo: number; hi: number; hits: number; n: number } | null;
  bt: {
    n: number;
    mean1: number;
    mean2: number;
    median2: number;
    up2: number;
    worst?: { h2: number; label: string };
    best?: { h2: number; label: string };
  };
  rel: number;
}

const lc = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
const pc = (x: number, d = 0) =>
  `${(x * 100).toLocaleString("pt-PT", { maximumFractionDigits: d, minimumFractionDigits: d })}%`;
const spc = (x: number, d = 1) => `${x > 0 ? "+" : ""}${pc(x, d)}`;
const word = (d: Direction) => (d > 0 ? "positivo" : d < 0 ? "negativo" : "misto");

export type ClaimKey =
  | "veredicto"
  | "probabilidade"
  | "intervalo"
  | "backtesting"
  | "media"
  | "mediana"
  | "taxa"
  | "extremos"
  | "catalisadores"
  | "drivers"
  | "fiabilidade"
  | "impacto"
  | "horizonte"
  | "evidencias";

export interface Explanation {
  title: string;
  definicao: string;
  metodo: string;
  leitura: string;
}

export function explain(key: ClaimKey, n: PrimaryNewsItem, s: SummaryLike): Explanation {
  const h1 = lc(s.intel.horizons?.[0] ?? "1.º horizonte");
  const h2 = lc(s.intel.horizons?.[1] ?? "2.º horizonte");
  const enough = s.bt.n >= MIN_SAMPLE;
  const E: Record<ClaimKey, Explanation> = {
    veredicto: {
      title: "Veredicto",
      definicao:
        "Sinal resumido do efeito provável da notícia no ativo: positivo, negativo ou misto.",
      metodo:
        "Soma ponderada de três sinais entre −1 e +1: direção do preço na notícia (40%), média dos casos históricos (35%) e tom dos catalisadores (25%). Acima de +0,2 é positivo; abaixo de −0,2 é negativo.",
      leitura: `Aqui o resultado é ${s.v.score.toFixed(2)}, por isso ${word(s.v.dir)}. ${s.v.rule.replace(/^Regra: [^(]*\(/, "Pesou: ").replace(/\)\.$/, ".")}`,
    },
    probabilidade: {
      title: "Probabilidade de subida",
      definicao:
        "Frequência com que o ativo terminou mais alto em situações passadas parecidas. Não é uma previsão garantida.",
      metodo:
        "Casos que subiram ÷ total de casos análogos, no horizonte indicado. Só se calcula com 5 ou mais casos.",
      leitura: s.up
        ? `Em ${s.up.hits} de ${s.up.n} casos subiu em ${h2} (${pc(s.up.p)}). Perto de 50% quer dizer que o histórico não dá vantagem clara a nenhum lado.`
        : "Há menos de 5 casos comparáveis com dados verificáveis, por isso não se mostra probabilidade.",
    },
    intervalo: {
      title: "Intervalo de confiança a 90%",
      definicao:
        "Faixa onde a verdadeira probabilidade deve estar, dado o tamanho da amostra. Quanto menos casos, mais larga.",
      metodo: "Intervalo de Wilson com z = 1,645, adequado a proporções com amostras pequenas.",
      leitura: s.up
        ? `Entre ${pc(s.up.lo)} e ${pc(s.up.hi)}. ${s.up.lo < 0.5 && s.up.hi > 0.5 ? "Como inclui 50%, não há evidência estatística de inclinação para subir ou descer." : "Não inclui 50%: o histórico inclina claramente para um lado."}`
        : "Sem amostra suficiente.",
    },
    backtesting: {
      title: "Backtesting",
      definicao:
        "Teste do que aconteceu depois de eventos históricos iguais ou parecidos, com preços reais.",
      metodo: `${s.intel.analogLabel ?? "Eventos análogos"}. Retorno medido do fecho no dia do evento até ${h1} e ${h2}.`,
      leitura: enough
        ? `${s.bt.n} eventos. Em ${h1} a média foi ${spc(s.bt.mean1)}; em ${h2}, ${spc(s.bt.mean2)}.`
        : "Sem eventos suficientes para testar.",
    },
    media: {
      title: "Média",
      definicao: "Retorno médio de todos os eventos. É sensível a casos extremos.",
      metodo: "Soma dos retornos ÷ número de eventos.",
      leitura: enough ? `${spc(s.bt.mean2)} em ${h2}.` : "—",
    },
    mediana: {
      title: "Mediana",
      definicao:
        "Retorno do evento do meio quando ordenados. Mostra o caso típico, sem o peso dos extremos.",
      metodo: "Valor central dos retornos ordenados.",
      leitura: enough
        ? `${spc(s.bt.median2)}. ${Math.sign(s.bt.median2) !== Math.sign(s.bt.mean2) ? "Média e mediana têm sinais opostos: poucos casos extremos puxam a média." : "Média e mediana apontam no mesmo sentido."}`
        : "—",
    },
    taxa: {
      title: "Taxa de subida",
      definicao: "Quantos eventos terminaram o horizonte acima do ponto de partida.",
      metodo: "Contagem de retornos positivos no 2.º horizonte.",
      leitura: enough ? `${s.bt.up2} de ${s.bt.n}.` : "—",
    },
    extremos: {
      title: "Pior e melhor caso",
      definicao:
        "Os dois resultados mais extremos da amostra: mostram o risco e o potencial reais já observados.",
      metodo: "Mínimo e máximo dos retornos no 2.º horizonte.",
      leitura:
        s.bt.worst && s.bt.best
          ? `Do pior (${spc(s.bt.worst.h2)}) ao melhor (${spc(s.bt.best.h2)}): uma amplitude de ${pc(s.bt.best.h2 - s.bt.worst.h2)} entre casos parecidos.`
          : "—",
    },
    catalisadores: {
      title: "Catalisadores",
      definicao: "Factos concretos e datados que podem mover o preço a curto prazo.",
      metodo: "Retirados das fontes da notícia e marcados ▲ favorável, ▼ desfavorável ou ◆ neutro.",
      leitura: `${s.intel.catalysts.filter((c) => c.tone < 0).length} desfavoráveis, ${s.intel.catalysts.filter((c) => c.tone > 0).length} favoráveis.`,
    },
    drivers: {
      title: "Drivers do setor",
      definicao:
        "Forças de fundo que explicam o setor ao longo de meses, independentemente desta notícia.",
      metodo: "Lista curada por setor a partir das fontes oficiais e de mercado.",
      leitura: `O principal a acompanhar: ${s.intel.drivers[0] ?? "—"}.`,
    },
    fiabilidade: {
      title: "Fiabilidade",
      definicao:
        "Quanto se pode confiar na leitura, de 0 a 100. Não mede se a notícia é boa ou má.",
      metodo:
        "Qualidade e número de fontes (SEC e oficiais pesam mais), tamanho da amostra e concordância dos sinais.",
      leitura: `${s.rel}/100: ${s.rel >= 70 ? "alta" : s.rel >= 45 ? "média" : "baixa"}.`,
    },
    impacto: {
      title: "Impacto",
      definicao: "Relevância da notícia para a carteira, de 0 a 100.",
      metodo: "Pontuação da redação Aurora com base em ativo, dimensão do movimento e alcance.",
      leitura: `${n.impactScore}: ${n.impactScore >= 80 ? "prioritária" : n.impactScore >= 60 ? "relevante" : "secundária"}.`,
    },
    horizonte: {
      title: "Horizonte",
      definicao: "Período em que se espera o efeito principal da notícia.",
      metodo: "Atribuído pela natureza do evento (intradiário, dias, semanas, estrutural).",
      leitura: "Use-o para comparar com o seu próprio prazo de decisão.",
    },
    evidencias: {
      title: "Evidências e fontes",
      definicao:
        "Evidências = factos independentes que sustentam a notícia; fontes = publicações distintas que as reportam.",
      metodo: "Contagem na ficha da notícia; links completos na secção Fontes.",
      leitura: `${n.evidenceCount} evidências em ${n.sourceCount} fonte(s).`,
    },
  };
  return E[key];
}

export interface Thesis {
  tese: string;
  confirma: string;
  invalida: string;
  atencao?: string;
  prazo: string;
}

/** Short, practical thesis from the item's own numbers. Informative, never a buy/sell order. */
export function thesis(n: PrimaryNewsItem, s: SummaryLike): Thesis {
  const h1 = lc(s.intel.horizons?.[0] ?? "o curto prazo");
  const h2 = lc(s.intel.horizons?.[1] ?? "o horizonte seguinte");
  const neg = s.intel.catalysts.find((c) => c.tone < 0)?.t;
  const pos = s.intel.catalysts.find((c) => c.tone > 0)?.t;
  const lead = s.v.dir < 0 ? neg : s.v.dir > 0 ? pos : (pos ?? neg);
  const driver = s.intel.drivers[0] ?? "o principal driver do setor";
  const enough = s.bt.n >= MIN_SAMPLE;
  const hist =
    enough && s.up
      ? `historicamente subiu em ${s.up.hits} de ${s.up.n} casos (${spc(s.bt.mean2)} em média em ${h2})`
      : "sem histórico comparável suficiente";
  const tese =
    s.v.dir === 0
      ? `Sinais em conflito para ${n.assetName.replace(/\.$/, "")}: ${lead ?? "os catalisadores"} não chega para definir direção; ${hist}.`
      : `Impacto ${word(s.v.dir)} em ${h1} para ${n.assetName.replace(/\.$/, "")}, puxado por «${lead ?? "catalisadores"}»; ${hist}.`;
  const confirma =
    s.v.dir < 0
      ? `O preço continua abaixo do nível da notícia e «${driver}» mantém-se desfavorável.`
      : s.v.dir > 0
        ? `O preço mantém o ganho da notícia e «${driver}» confirma a melhoria.`
        : `Um dos lados ganha força: o preço sai claramente da faixa da notícia, acompanhado por «${driver}».`;
  const invalida =
    s.v.dir < 0
      ? `O preço recupera a queda da notícia (${n.priceChange}%) dentro de ${h1}, ou ${pos ? `«${pos}» passa a dominar` : "os catalisadores negativos desaparecem"}.`
      : s.v.dir > 0
        ? `O preço devolve o ganho da notícia dentro de ${h1}, ou ${neg ? `«${neg}» passa a dominar` : "surge um catalisador negativo"}.`
        : "Nada a invalidar enquanto os sinais não convergirem; reavalie quando houver novo dado.";
  const atencao =
    enough && s.v.dir !== 0 && Math.sign(s.bt.mean2) !== s.v.dir
      ? `O veredicto é ${word(s.v.dir)} no curto prazo, mas em ${h2} os casos parecidos ${s.bt.mean2 > 0 ? "recuperaram" : "pioraram"} em média (${spc(s.bt.mean2)}). Tese de curto prazo, não de médio.`
      : undefined;
  return {
    tese,
    confirma,
    invalida,
    atencao,
    prazo: `${s.intel.horizons?.[0] ?? "Curto prazo"} · reavaliar ao fim de ${h2}`,
  };
}
