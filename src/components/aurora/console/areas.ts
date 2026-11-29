/**
 * Console preview content: one entry per Aurora area, levelled into
 * N1 stage (hero), N2 rail (items), N3 panel (fields) and N4 technical detail.
 * Illustrative values for the G0 preview only — not live data.
 */
import type { SectionId } from "../navigation";
import type { Rgb } from "./ambient/AmbientField";

export type Tone = "good" | "warn" | "bad";
export interface ConsoleItem {
  id: string;
  title: string;
  detail: string;
  meta: string;
  tone?: Tone;
  fields: [string, string][];
  tech: string;
}
export interface ConsoleArea {
  id: SectionId;
  c1: Rgb;
  c2: Rgb;
  eyebrow: string;
  hero: { label: string; value: string; delta: string; tone?: Tone };
  sub: string;
  tileStat: string;
  railLabel: string;
  items: ConsoleItem[];
  ring?: { id: string; label: string; weight: number; color: string }[];
}

const rgb = (h: string): Rgb => [
  parseInt(h.slice(1, 3), 16) / 255,
  parseInt(h.slice(3, 5), 16) / 255,
  parseInt(h.slice(5, 7), 16) / 255,
];
const it = (
  id: string,
  title: string,
  detail: string,
  meta: string,
  fields: [string, string][],
  tone?: Tone,
  tech = "Fonte, fórmula e histórico completos no detalhe técnico.",
): ConsoleItem => ({ id, title, detail, meta, tone, fields, tech });

export const AREAS: ConsoleArea[] = [
  {
    id: "home",
    c1: rgb("#5b8cff"),
    c2: rgb("#8b6cff"),
    eyebrow: "Notícias · impacto em carteira",
    hero: {
      label: "Maior impacto hoje",
      value: "92",
      delta: "Nvidia · resultados e atas da Fed",
      tone: "bad",
    },
    sub: "6 notícias com impacto acima de 60 na sua carteira.",
    tileStat: "6 com impacto",
    railLabel: "Notícias por impacto",
    items: [
      it(
        "n1",
        "Wall Street fecha misto depois dos resultados da Nvidia",
        "Impacto 92 · NVDA −2,4%",
        "Reuters · há 2 h",
        [
          ["Impacto", "92"],
          ["Ativos", "NVDA, SPY"],
          ["Peso afetado", "18%"],
        ],
        "bad",
      ),
      it(
        "n2",
        "Fed inclina-se para subir juros a 9 de dezembro",
        "Impacto 78 · taxa +25 pb com 87%",
        "Bloomberg · há 3 h",
        [
          ["Impacto", "78"],
          ["Ativos", "Obrigações"],
          ["Peso afetado", "22%"],
        ],
        "warn",
      ),
      it(
        "n3",
        "Petróleo cai mais de 4% com subida de inventários",
        "Impacto 64 · energia",
        "Reuters · há 5 h",
        [
          ["Impacto", "64"],
          ["Ativos", "XLE"],
          ["Peso afetado", "6%"],
        ],
        "warn",
      ),
      it("n4", "Entrada em bolsa testa o apetite por IA", "Impacto 41", "FT · há 6 h", [
        ["Impacto", "41"],
        ["Ativos", "Tecnologia"],
        ["Peso afetado", "9%"],
      ]),
    ],
  },
  {
    id: "proofmarket",
    c1: rgb("#ff7ab6"),
    c2: rgb("#8b6cff"),
    eyebrow: "Aurora Chat · teses auditáveis",
    hero: {
      label: "Tese em destaque",
      value: "+18,4%",
      delta: "Energia renovável SADC · 12 meses",
      tone: "good",
    },
    sub: "3 teses novas da sua rede esta semana.",
    tileStat: "3 teses novas",
    railLabel: "Teses e conversas",
    items: [
      it(
        "t1",
        "Energia renovável SADC",
        "Retorno auditado +18,4%",
        "por Ana M. · verificada",
        [
          ["Retorno", "+18,4%"],
          ["Horizonte", "12 meses"],
          ["Estado", "Verificada"],
        ],
        "good",
      ),
      it(
        "t2",
        "Bancos regionais após cortes de juros",
        "Retorno −3,1%",
        "por Rui T.",
        [
          ["Retorno", "−3,1%"],
          ["Horizonte", "6 meses"],
          ["Estado", "Em curso"],
        ],
        "bad",
      ),
      it("t3", "Cadeia do cacau 2027", "Retorno +6,0%", "por Lúcia F.", [
        ["Retorno", "+6,0%"],
        ["Horizonte", "18 meses"],
        ["Estado", "Em curso"],
      ]),
    ],
  },
  {
    id: "financas",
    c1: rgb("#3ee08f"),
    c2: rgb("#2bb3c0"),
    eyebrow: "Finanças pessoais",
    hero: { label: "Património líquido", value: "1,24 M MZN", delta: "+3,2% no mês", tone: "good" },
    sub: "Orçamento do mês a 71% · 2 metas em dia.",
    tileStat: "+3,2% no mês",
    railLabel: "Contas e metas",
    items: [
      it("f1", "Conta à ordem", "214 300 MZN", "Atualizado hoje", [
        ["Saldo", "214 300 MZN"],
        ["Variação", "+12 100"],
        ["Banco", "Demo"],
      ]),
      it(
        "f2",
        "Meta · fundo de emergência",
        "68% concluída",
        "Prazo: jun 2027",
        [
          ["Objetivo", "300 000 MZN"],
          ["Atual", "204 000 MZN"],
          ["Mensal", "8 000 MZN"],
        ],
        "good",
      ),
      it(
        "f3",
        "Crédito habitação",
        "Taxa 17,5%",
        "Faltam 14 anos",
        [
          ["Dívida", "1,9 M MZN"],
          ["Prestação", "26 400"],
          ["Taxa", "17,5%"],
        ],
        "warn",
      ),
    ],
  },
  {
    id: "grid",
    c1: rgb("#5b8cff"),
    c2: rgb("#3ee0d6"),
    eyebrow: "Carteira · gestão institucional",
    hero: {
      label: "Valor da carteira",
      value: "4,82 M USD",
      delta: "+1,6% hoje · +11,2% no ano",
      tone: "good",
    },
    sub: "8 posições · risco moderado · 2 alertas de concentração.",
    tileStat: "+1,6% hoje",
    railLabel: "Posições",
    ring: [
      { id: "p1", label: "Tecnologia", weight: 34, color: "#5b8cff" },
      { id: "p2", label: "Obrigações", weight: 22, color: "#3ee0d6" },
      { id: "p3", label: "Saúde", weight: 14, color: "#3ee08f" },
      { id: "p4", label: "Energia", weight: 12, color: "#f6c95a" },
      { id: "p5", label: "Liquidez", weight: 18, color: "#bfa8ff" },
    ],
    items: [
      it(
        "p1",
        "Tecnologia",
        "34% · NVDA, MSFT, ASML",
        "Contributo +0,9% hoje",
        [
          ["Peso", "34%"],
          ["Alvo", "30%"],
          ["Retorno no ano", "+24,1%"],
        ],
        "warn",
      ),
      it("p2", "Obrigações", "22% · duração 5,1 anos", "Contributo +0,1%", [
        ["Peso", "22%"],
        ["Alvo", "25%"],
        ["Retorno no ano", "+3,4%"],
      ]),
      it(
        "p3",
        "Saúde",
        "14% · UNH, NVO",
        "Contributo +0,3%",
        [
          ["Peso", "14%"],
          ["Alvo", "15%"],
          ["Retorno no ano", "+8,9%"],
        ],
        "good",
      ),
      it(
        "p4",
        "Energia",
        "12% · XOM, SHEL",
        "Contributo −0,2%",
        [
          ["Peso", "12%"],
          ["Alvo", "10%"],
          ["Retorno no ano", "−4,0%"],
        ],
        "bad",
      ),
      it("p5", "Liquidez", "18% · USD e MZN", "Contributo 0,0%", [
        ["Peso", "18%"],
        ["Alvo", "20%"],
        ["Rendimento", "4,6%"],
      ]),
    ],
  },
  {
    id: "bars",
    c1: rgb("#f6c95a"),
    c2: rgb("#ff8a5b"),
    eyebrow: "Analytics · técnica e risco",
    hero: { label: "Sinal do dia", value: "RSI 71", delta: "NVDA em sobrecompra", tone: "warn" },
    sub: "4 alertas técnicos ativos.",
    tileStat: "4 alertas",
    railLabel: "Séries e análises",
    items: [
      it(
        "b1",
        "NVDA · velas diárias",
        "RSI 71 · acima da MM50",
        "Atualizado há 15 min",
        [
          ["Fecho", "182,4"],
          ["RSI", "71"],
          ["Volatilidade", "41%"],
        ],
        "warn",
      ),
      it(
        "b2",
        "SPY · tendência",
        "MM50 > MM200",
        "Atualizado há 15 min",
        [
          ["Fecho", "601,2"],
          ["RSI", "58"],
          ["Volatilidade", "14%"],
        ],
        "good",
      ),
      it(
        "b3",
        "Petróleo · risco",
        "VaR 95% −3,8%",
        "Atualizado há 1 h",
        [
          ["VaR 95%", "−3,8%"],
          ["Beta", "0,9"],
          ["Correlação", "0,31"],
        ],
        "bad",
      ),
    ],
  },
  {
    id: "brokers",
    c1: rgb("#3ee0d6"),
    c2: rgb("#5b8cff"),
    eyebrow: "Corretoras ligadas",
    hero: {
      label: "Saldo consolidado",
      value: "5,31 M USD",
      delta: "3 corretoras · sincronizado há 4 min",
    },
    sub: "Leitura apenas: nenhuma ordem é enviada a partir da Aurora.",
    tileStat: "3 ligadas",
    railLabel: "Corretoras",
    items: [
      it(
        "k1",
        "Corretora demo A",
        "2,40 M USD",
        "API só leitura",
        [
          ["Saldo", "2,40 M USD"],
          ["Posições", "14"],
          ["Estado", "Sincronizada"],
        ],
        "good",
      ),
      it(
        "k2",
        "Corretora demo B",
        "1,95 M USD",
        "Ficheiro CSV",
        [
          ["Saldo", "1,95 M USD"],
          ["Posições", "9"],
          ["Estado", "Há 2 dias"],
        ],
        "warn",
      ),
      it(
        "k3",
        "Corretora demo C",
        "0,96 M USD",
        "API só leitura",
        [
          ["Saldo", "0,96 M USD"],
          ["Posições", "6"],
          ["Estado", "Sincronizada"],
        ],
        "good",
      ),
    ],
  },
  {
    id: "benchmarkPage",
    c1: rgb("#8b6cff"),
    c2: rgb("#5b8cff"),
    eyebrow: "Benchmark e projeções",
    hero: {
      label: "Face ao índice",
      value: "+2,8 pp",
      delta: "Acima do MSCI World no ano",
      tone: "good",
    },
    sub: "3 cenários · DCF e 3-way atualizados.",
    tileStat: "+2,8 pp",
    railLabel: "Secções",
    items: [
      it(
        "m1",
        "Resumo executivo",
        "Alfa +2,8 pp",
        "Atualizado hoje",
        [
          ["Alfa", "+2,8 pp"],
          ["Tracking error", "4,1%"],
          ["Sharpe", "1,12"],
        ],
        "good",
      ),
      it("m2", "Cenários", "Base · stress · otimista", "3 cenários", [
        ["Base", "+9%"],
        ["Stress", "−14%"],
        ["Otimista", "+17%"],
      ]),
      it(
        "m3",
        "Governação",
        "Mandato cumprido",
        "Revisto em nov.",
        [
          ["Limites", "Dentro"],
          ["Exceções", "0"],
          ["Revisão", "Trimestral"],
        ],
        "good",
      ),
    ],
  },
  {
    id: "businessPlan",
    c1: rgb("#ff8a5b"),
    c2: rgb("#f6c95a"),
    eyebrow: "Plano de negócios",
    hero: {
      label: "Estado do plano",
      value: "72%",
      delta: "8 de 11 secções completas",
      tone: "warn",
    },
    sub: "Falta economia unitária, riscos e financiamento.",
    tileStat: "72% completo",
    railLabel: "Secções do plano",
    items: [
      it(
        "q1",
        "Economia unitária",
        "Margem de contribuição 38%",
        "Por concluir",
        [
          ["Preço médio", "61 MZN"],
          ["Custo variável", "38 MZN"],
          ["Margem", "38%"],
        ],
        "warn",
      ),
      it(
        "q2",
        "Mercado",
        "Crescimento 4–6% (estimativa)",
        "Completo",
        [
          ["Dimensão", "Não disponível"],
          ["Crescimento", "4–6%"],
          ["Confiança", "Baixa"],
        ],
        "good",
      ),
      it(
        "q3",
        "Riscos",
        "5 riscos registados",
        "Por concluir",
        [
          ["Críticos", "1"],
          ["Altos", "2"],
          ["Mitigados", "1"],
        ],
        "bad",
      ),
    ],
  },
  {
    id: "teslaModel",
    c1: rgb("#bfa8ff"),
    c2: rgb("#5b8cff"),
    eyebrow: "Modelo financeiro e DCF",
    hero: {
      label: "Valor por ação (base)",
      value: "312 USD",
      delta: "Intervalo 214–455 · WACC 9,1%",
    },
    sub: "Pipeline de 38 folhas · última recalculação há 2 min.",
    tileStat: "312 USD",
    railLabel: "Cenários e drivers",
    items: [
      it("s1", "Cenário base", "312 USD por ação", "Prob. 50%", [
        ["Receita 2030", "212 mil M"],
        ["Margem EBIT", "14%"],
        ["WACC", "9,1%"],
      ]),
      it(
        "s2",
        "Cenário otimista",
        "455 USD por ação",
        "Prob. 25%",
        [
          ["Receita 2030", "268 mil M"],
          ["Margem EBIT", "17%"],
          ["WACC", "8,6%"],
        ],
        "good",
      ),
      it(
        "s3",
        "Cenário conservador",
        "214 USD por ação",
        "Prob. 25%",
        [
          ["Receita 2030", "171 mil M"],
          ["Margem EBIT", "10%"],
          ["WACC", "9,8%"],
        ],
        "bad",
      ),
    ],
  },
  {
    id: "operadores",
    c1: rgb("#f6c95a"),
    c2: rgb("#3ee08f"),
    eyebrow: "Operadores · nota e contratos",
    hero: {
      label: "Melhor nota da semana",
      value: "96",
      delta: "Trader verificado · Maputo",
      tone: "good",
    },
    sub: "8 traders · 12 indicadores publicados.",
    tileStat: "Nota 96",
    railLabel: "Traders e indicadores",
    items: [
      it(
        "o1",
        "Trader A (demo)",
        "Nota 96 · verificado",
        "Maputo",
        [
          ["Rentab. média", "+1,7%/mês"],
          ["Queda máx.", "−1,6%"],
          ["Consistência", "100"],
        ],
        "good",
      ),
      it(
        "o2",
        "Trader B (demo)",
        "Nota 81 · declarado",
        "Beira",
        [
          ["Rentab. média", "+2,4%/mês"],
          ["Queda máx.", "−7,9%"],
          ["Consistência", "72"],
        ],
        "warn",
      ),
      it("o3", "Indicador EMA 21×50", "Backtest +12,4%", "Marketplace", [
        ["Sinais", "18"],
        ["Acerto", "61%"],
        ["Preço", "300 MZN"],
      ]),
    ],
  },
  {
    id: "marketplace",
    c1: rgb("#ff7ab6"),
    c2: rgb("#f6c95a"),
    eyebrow: "Marketplace",
    hero: {
      label: "Destaque",
      value: "Relatório setorial",
      delta: "Indústria alimentar · 2026",
      tone: "good",
    },
    sub: "24 listagens · 3 pedidos em aberto.",
    tileStat: "24 listagens",
    railLabel: "Produtos",
    items: [
      it(
        "x1",
        "Relatório setorial",
        "1 200 MZN",
        "Vendedor verificado",
        [
          ["Preço", "1 200 MZN"],
          ["Avaliação", "4,7"],
          ["Vendas", "38"],
        ],
        "good",
      ),
      it("x2", "Modelo DCF pronto", "800 MZN", "Vendedor verificado", [
        ["Preço", "800 MZN"],
        ["Avaliação", "4,5"],
        ["Vendas", "21"],
      ]),
      it("x3", "Curso de análise técnica", "2 500 MZN", "Novo", [
        ["Preço", "2 500 MZN"],
        ["Avaliação", "—"],
        ["Vendas", "0"],
      ]),
    ],
  },
  {
    id: "settings",
    c1: rgb("#95a3b9"),
    c2: rgb("#5b8cff"),
    eyebrow: "Definições",
    hero: {
      label: "Modo ambiente",
      value: "Equilibrado",
      delta: "Movimento normal · dados locais",
    },
    sub: "Preferências guardadas só neste dispositivo.",
    tileStat: "Equilibrado",
    railLabel: "Grupos de preferências",
    items: [
      it("g1", "Aparência", "Modo ambiente e movimento", "3 opções", [
        ["Modo", "Equilibrado"],
        ["Movimento", "Normal"],
        ["Transparência", "Normal"],
      ]),
      it("g2", "Dados", "Guardados localmente", "Exportar ou apagar", [
        ["Tamanho", "1,2 MB"],
        ["Último backup", "—"],
        ["Sincronização", "Desligada"],
      ]),
      it(
        "g3",
        "Acessibilidade",
        "Teclado e contraste",
        "AA verificado",
        [
          ["Contraste", "AA"],
          ["Teclado", "Completo"],
          ["Leitor", "Suportado"],
        ],
        "good",
      ),
    ],
  },
];

export const areaById = (id: SectionId) => AREAS.find((a) => a.id === id)!;
