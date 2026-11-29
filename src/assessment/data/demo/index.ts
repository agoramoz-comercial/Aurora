/**
 * Demo dataset — «Dados fictícios para demonstração do wireframe».
 * Matola Industrial Foods, Lda. is a fictitious company. Peer aliases are
 * synthetic. No real company, firm, university or person is represented.
 */
import type {
  AccountMapping,
  BenchmarkObservation,
  Assumption,
  CommitteeChair,
  CommitteeOpinion,
  Company,
  ExtractedField,
  InfoItem,
  LibraryItem,
  PeerCompany,
  Risk,
  SourceDocument,
  StressTest,
  User,
  UserRole,
} from "../../types";

export const DEMO_LABEL = "Dados fictícios para demonstração do wireframe.";

export const COMPANY: Company = {
  id: "EMP-0007",
  nomeLegal: "Matola Industrial Foods, Lda.",
  nomeComercial: "Matola Foods",
  pais: "Moçambique",
  jurisdicao: "Maputo Província",
  nuit: "400 000 000 (fictício)",
  moeda: "MZN",
  anoFiscal: "Janeiro–Dezembro",
  setor: "Indústria alimentar",
  subsetor: "Moagem e massas",
  empregados: 186,
  receita: 868_000,
  ativos: 683_000,
  dimensao: "Média",
};

export const OTHER_COMPANIES = [
  { id: "EMP-0003", nome: "Empresa demo B (fictícia)", setor: "Logística", estado: "Em comité" },
  { id: "EMP-0005", nome: "Empresa demo C (fictícia)", setor: "Agro-processamento", estado: "Validação financeira" },
  { id: "EMP-0009", nome: "Empresa demo D (fictícia)", setor: "Retalho", estado: "Em monitorização" },
];

export const ROLE_LABEL: Record<UserRole, string> = {
  cliente: "Cliente",
  operador: "Operador",
  analista: "Analista financeiro",
  setorial: "Especialista setorial",
  risco: "Risco e compliance",
  comite: "Comité de investimento",
  admin: "Administrador",
  auditor: "Auditor interno",
};

export const USERS: User[] = [
  { id: "U1", nome: "Cliente demo", role: "cliente", email: "cliente@demo.invalid" },
  { id: "U2", nome: "Operador demo", role: "operador", email: "operador@demo.invalid" },
  { id: "U3", nome: "Analista demo", role: "analista", email: "analista@demo.invalid" },
  { id: "U4", nome: "Especialista demo", role: "setorial", email: "setorial@demo.invalid" },
  { id: "U5", nome: "Compliance demo", role: "risco", email: "risco@demo.invalid" },
  { id: "U6", nome: "Membro do comité demo", role: "comite", email: "comite@demo.invalid" },
  { id: "U7", nome: "Administrador demo", role: "admin", email: "admin@demo.invalid" },
  { id: "U8", nome: "Auditor demo", role: "auditor", email: "auditor@demo.invalid" },
];

export const PIPELINE = [
  "Segurança",
  "Classificação",
  "OCR",
  "Extração",
  "Tabelas",
  "Moeda",
  "Período",
  "Unidade",
  "Duplicados",
  "Conclusão",
] as const;

export const DOCUMENTS: SourceDocument[] = [
  { id: "D01", nome: "Relatorio_Contas_2025.pdf", formato: "PDF", categoria: "Financeiros", periodo: "2025", moeda: "MZN", auditado: true, entidade: "Matola Foods", notas: "", tamanhoKb: 2380, estado: "Processado", etapa: 10, confianca: 0.97, paginas: 42 },
  { id: "D02", nome: "Relatorio_Contas_2024.pdf", formato: "PDF", categoria: "Financeiros", periodo: "2024", moeda: "MZN", auditado: true, entidade: "Matola Foods", notas: "", tamanhoKb: 2210, estado: "Processado", etapa: 10, confianca: 0.96, paginas: 40 },
  { id: "D03", nome: "Contas_2023_digitalizado.pdf", formato: "PDF digitalizado", categoria: "Financeiros", periodo: "2023", moeda: "MZN", auditado: false, entidade: "Matola Foods", notas: "Cópia digitalizada", tamanhoKb: 8120, estado: "Baixa confiança", etapa: 10, confianca: 0.71, paginas: 36 },
  { id: "D04", nome: "Balancete_Dez2025.xlsx", formato: "XLSX", categoria: "Financeiros", periodo: "2025", moeda: "MZN", auditado: false, entidade: "Matola Foods", notas: "", tamanhoKb: 640, estado: "Processado", etapa: 10, confianca: 0.99, paginas: 1 },
  { id: "D05", nome: "Mapa_Divida_2025.xlsx", formato: "XLSX", categoria: "Financeiros", periodo: "2025", moeda: "MZN", auditado: false, entidade: "Matola Foods", notas: "", tamanhoKb: 85, estado: "Requer revisão", etapa: 9, confianca: 0.82, paginas: 1 },
  { id: "D06", nome: "Declaracao_IRPC_2025.pdf", formato: "PDF", categoria: "Fiscais", periodo: "2025", moeda: "MZN", auditado: false, entidade: "Matola Foods", notas: "", tamanhoKb: 410, estado: "Processado", etapa: 10, confianca: 0.93, paginas: 8 },
  { id: "D07", nome: "Contrato_Cliente_Principal.docx", formato: "DOCX", categoria: "Comerciais", periodo: "2025–2027", moeda: "MZN", auditado: false, entidade: "Matola Foods", notas: "", tamanhoKb: 120, estado: "Processado", etapa: 10, confianca: 0.9, paginas: 14 },
  { id: "D08", nome: "Foto_inventario.jpg", formato: "JPG", categoria: "Operacionais", periodo: "2025", moeda: "—", auditado: false, entidade: "Matola Foods", notas: "", tamanhoKb: 2900, estado: "Ilegível", etapa: 3, confianca: 0.22, paginas: 1 },
  { id: "D09", nome: "Relatorio_Contas_2025 (1).pdf", formato: "PDF", categoria: "Financeiros", periodo: "2025", moeda: "MZN", auditado: true, entidade: "Matola Foods", notas: "", tamanhoKb: 2380, estado: "Duplicado", etapa: 9, confianca: 0.97, paginas: 42 },
  { id: "D10", nome: "Plano_Negocio_2026_2030.docx", formato: "DOCX", categoria: "Projeções", periodo: "2026–2030", moeda: "MZN", auditado: false, entidade: "Matola Foods", notas: "", tamanhoKb: 980, estado: "Processado", etapa: 10, confianca: 0.88, paginas: 31 },
];

export const EXTRACTED: ExtractedField[] = [
  { id: "X1", docId: "D01", pagina: 12, linha: "Vendas e prestações de serviços", periodo: "2025", valor: 868_000, valorOriginal: 868_000, confianca: 0.98, estado: "Por rever", bbox: [0.08, 0.18, 0.84, 0.05] },
  { id: "X2", docId: "D01", pagina: 12, linha: "Custo das mercadorias vendidas", periodo: "2025", valor: 615_412, valorOriginal: 615_412, confianca: 0.96, estado: "Por rever", bbox: [0.08, 0.24, 0.84, 0.05] },
  { id: "X3", docId: "D01", pagina: 12, linha: "Fornecimentos e serviços externos", periodo: "2025", valor: 98_400, valorOriginal: 98_400, confianca: 0.93, estado: "Por rever", bbox: [0.08, 0.3, 0.84, 0.05] },
  { id: "X4", docId: "D01", pagina: 12, linha: "Gastos com o pessoal", periodo: "2025", valor: 54_368, valorOriginal: 54_368, confianca: 0.95, estado: "Por rever", bbox: [0.08, 0.36, 0.84, 0.05] },
  { id: "X5", docId: "D01", pagina: 12, linha: "Depreciações e amortizações", periodo: "2025", valor: 29_800, valorOriginal: 29_800, confianca: 0.74, estado: "Por rever", bbox: [0.08, 0.42, 0.84, 0.05] },
  { id: "X6", docId: "D01", pagina: 12, linha: "Gastos de financiamento", periodo: "2025", valor: 43_200, valorOriginal: 43_200, confianca: 0.91, estado: "Por rever", bbox: [0.08, 0.48, 0.84, 0.05] },
  { id: "X7", docId: "D01", pagina: 13, linha: "Clientes", periodo: "2025", valor: 168_844, valorOriginal: 168_844, confianca: 0.97, estado: "Por rever", bbox: [0.08, 0.22, 0.84, 0.05] },
  { id: "X8", docId: "D01", pagina: 13, linha: "Inventários", periodo: "2025", valor: 11_800, valorOriginal: 11_800, confianca: 0.58, estado: "Por rever", comentario: "Possível casa decimal em falta na digitalização", bbox: [0.08, 0.28, 0.84, 0.05] },
];

export const NORMALIZED_ACCOUNTS = [
  "Receita",
  "COGS",
  "OpEx — FSE",
  "OpEx — Pessoal",
  "D&A",
  "Juros",
  "Imposto",
  "Caixa",
  "Clientes",
  "Inventário",
  "PP&E",
  "Fornecedores",
  "Dívida financeira",
  "Capital próprio",
  "Outros rendimentos",
];

export const MAPPINGS: AccountMapping[] = [
  { id: "M1", contaOriginal: "71", descricao: "Vendas", valor: 868_000, contaNormalizada: "Receita", demonstracao: "DR", natureza: "Rendimento", confianca: 0.98, estado: "Mapeada" },
  { id: "M2", contaOriginal: "61", descricao: "Custo das mercadorias vendidas e matérias consumidas", valor: 615_412, contaNormalizada: "COGS", demonstracao: "DR", natureza: "Gasto", confianca: 0.97, estado: "Mapeada" },
  { id: "M3", contaOriginal: "62", descricao: "Fornecimentos e serviços externos", valor: 98_400, contaNormalizada: "OpEx — FSE", demonstracao: "DR", natureza: "Gasto", confianca: 0.92, estado: "Mapeada" },
  { id: "M4", contaOriginal: "63", descricao: "Gastos com o pessoal", valor: 54_368, contaNormalizada: "OpEx — Pessoal", demonstracao: "DR", natureza: "Gasto", confianca: 0.95, estado: "Mapeada" },
  { id: "M5", contaOriginal: "64", descricao: "Gastos de depreciação e amortização", valor: 29_800, contaNormalizada: "D&A", demonstracao: "DR", natureza: "Gasto", confianca: 0.9, estado: "Mapeada" },
  { id: "M6", contaOriginal: "68.8", descricao: "Outros gastos — indemnização litígio laboral", valor: 6_200, contaNormalizada: "", demonstracao: "DR", natureza: "Gasto", confianca: 0.41, estado: "Por esclarecer" },
  { id: "M7", contaOriginal: "78.1", descricao: "Ganho na venda de viatura", valor: 2_100, contaNormalizada: "Outros rendimentos", demonstracao: "DR", natureza: "Rendimento", confianca: 0.66, estado: "Sugerida" },
  { id: "M8", contaOriginal: "21", descricao: "Clientes c/c", valor: 168_844, contaNormalizada: "Clientes", demonstracao: "Balanço", natureza: "Ativo", confianca: 0.97, estado: "Mapeada" },
  { id: "M9", contaOriginal: "32", descricao: "Mercadorias e matérias-primas", valor: 118_000, contaNormalizada: "Inventário", demonstracao: "Balanço", natureza: "Ativo", confianca: 0.88, estado: "Mapeada" },
  { id: "M10", contaOriginal: "25", descricao: "Financiamentos obtidos", valor: 240_000, contaNormalizada: "Dívida financeira", demonstracao: "Balanço", natureza: "Passivo", confianca: 0.94, estado: "Mapeada" },
];

export const PEERS: PeerCompany[] = [
  { id: "P1", alias: "Par A-01", setor: "Indústria alimentar", dimensao: "Média", geografia: "Moçambique", receitaFaixa: "500–1 000 M MZN", margem: 12.4, maturidade: "Maturidade", similaridade: 0.91, periodo: "2023–2025", qualidade: "Alta", incluida: true },
  { id: "P2", alias: "Par A-02", setor: "Indústria alimentar", dimensao: "Média", geografia: "Moçambique", receitaFaixa: "500–1 000 M MZN", margem: 10.1, maturidade: "Crescimento", similaridade: 0.87, periodo: "2023–2025", qualidade: "Alta", incluida: true },
  { id: "P3", alias: "Par A-03", setor: "Indústria alimentar", dimensao: "Média", geografia: "Maputo (região)", receitaFaixa: "500–1 000 M MZN", margem: 14.2, maturidade: "Maturidade", similaridade: 0.84, periodo: "2022–2024", qualidade: "Média", incluida: true },
  { id: "P4", alias: "Par A-04", setor: "Bebidas", dimensao: "Média", geografia: "Moçambique", receitaFaixa: "1–2 mil M MZN", margem: 18.9, maturidade: "Maturidade", similaridade: 0.62, periodo: "2023–2025", qualidade: "Alta", incluida: false, justificacao: "Modelo de negócio diferente (bebidas)." },
  { id: "P5", alias: "Par A-05", setor: "Indústria alimentar", dimensao: "Grande", geografia: "SADC", receitaFaixa: "> 5 mil M MZN", margem: 16.5, maturidade: "Maturidade", similaridade: 0.58, periodo: "2023–2025", qualidade: "Alta", incluida: false, justificacao: "Dimensão incompatível (grande empresa)." },
  { id: "P6", alias: "Par A-06", setor: "Indústria alimentar", dimensao: "Média", geografia: "Moçambique", receitaFaixa: "500–1 000 M MZN", margem: 9.3, maturidade: "Crescimento", similaridade: 0.82, periodo: "2023–2025", qualidade: "Média", incluida: true },
  { id: "P7", alias: "Par A-07", setor: "Indústria alimentar", dimensao: "Média", geografia: "SADC", receitaFaixa: "500–1 000 M MZN", margem: 11.7, maturidade: "Maturidade", similaridade: 0.8, periodo: "2023–2025", qualidade: "Alta", incluida: true },
  { id: "P8", alias: "Par A-08", setor: "Indústria alimentar", dimensao: "Média", geografia: "Moçambique", receitaFaixa: "500–1 000 M MZN", margem: 13.0, maturidade: "Maturidade", similaridade: 0.79, periodo: "2023–2025", qualidade: "Baixa", incluida: true },
];

/** Synthetic peer statistics (anonymised, n ≥ 5 rule). Client values filled from the model at runtime. */
export const BENCH: Omit<BenchmarkObservation, "cliente">[] = [
  { metricId: "margemBruta", q1: 27.8, mediana: 31.2, media: 31.9, q3: 34.0, p90: 36.4, n: 6, outliers: 0, periodo: "2025" },
  { metricId: "margemEbitda", q1: 10.2, mediana: 12.6, media: 12.8, q3: 14.3, p90: 16.1, n: 6, outliers: 0, periodo: "2025" },
  { metricId: "dso", q1: 38, mediana: 46, media: 52, q3: 55, p90: 61, n: 6, outliers: 1, periodo: "2025" },
  { metricId: "dio", q1: 48, mediana: 57, media: 58, q3: 66, p90: 71, n: 6, outliers: 0, periodo: "2025" },
  { metricId: "dpo", q1: 38, mediana: 47, media: 46, q3: 53, p90: 60, n: 6, outliers: 0, periodo: "2025" },
  { metricId: "dividaLiquidaEbitda", q1: 0.9, mediana: 1.6, media: 1.9, q3: 2.4, p90: 3.1, n: 6, outliers: 1, periodo: "2025" },
  { metricId: "dscr", q1: 1.2, mediana: 1.6, media: 1.7, q3: 2.1, p90: 2.6, n: 6, outliers: 0, periodo: "2025" },
  { metricId: "crescimento", q1: 4.1, mediana: 7.4, media: 8.0, q3: 10.9, p90: 13.5, n: 6, outliers: 0, periodo: "2025" },
];

export const ASSUMPTIONS: Assumption[] = [
  { id: "A1", driver: "Volume", valor: 4.5, unidade: "% a/a", periodo: "2026–2030", fonte: "Plano de negócio (D10)", justificacao: "Nova linha de massas em 2026", confianca: "Média", responsavel: "Analista demo", invalidacao: "Atraso da linha > 6 meses" },
  { id: "A2", driver: "Preço", valor: 3.3, unidade: "% a/a", periodo: "2026–2030", fonte: "Hipótese do analista", justificacao: "Repasse parcial da inflação", confianca: "Média", responsavel: "Analista demo", invalidacao: "Controlo de preços no setor" },
  { id: "A3", driver: "Inflação", valor: 5.5, unidade: "% a/a", periodo: "2026–2030", fonte: "Integração futura — fonte macro autorizada", justificacao: "Valor ilustrativo", confianca: "Baixa", responsavel: "Especialista demo", invalidacao: "Desvio > 2 pp" },
  { id: "A4", driver: "Câmbio USD/MZN", valor: 64, unidade: "MZN", periodo: "2026", fonte: "Integração futura — fonte macro autorizada", justificacao: "Valor ilustrativo", confianca: "Baixa", responsavel: "Especialista demo", invalidacao: "Depreciação > 10%" },
  { id: "A5", driver: "Margem bruta", valor: 30, unidade: "%", periodo: "2026–2030", fonte: "Histórico 2023–2025", justificacao: "Média histórica ajustada", confianca: "Alta", responsavel: "Analista demo", invalidacao: "Trigo +15%" },
  { id: "A6", driver: "SG&A", valor: 17.2, unidade: "% receita", periodo: "2026–2030", fonte: "Histórico", justificacao: "Estável", confianca: "Alta", responsavel: "Analista demo", invalidacao: "Novo centro de distribuição" },
  { id: "A7", driver: "Salários", valor: 7, unidade: "% a/a", periodo: "2026–2030", fonte: "Dado do cliente", justificacao: "Acordo coletivo", confianca: "Média", responsavel: "Operador demo", invalidacao: "Revisão salarial extraordinária" },
  { id: "A8", driver: "Capex", valor: 5, unidade: "% receita", periodo: "2026–2030", fonte: "Plano de negócio (D10)", justificacao: "Manutenção + expansão", confianca: "Média", responsavel: "Analista demo", invalidacao: "Orçamento revisto" },
  { id: "A9", driver: "DSO", valor: 60, unidade: "dias", periodo: "2026–2030", fonte: "Hipótese do analista", justificacao: "Regresso parcial a 2024", confianca: "Baixa", responsavel: "Analista demo", invalidacao: "Aging > 90 dias cresce" },
  { id: "A10", driver: "DIO", valor: 66, unidade: "dias", periodo: "2026–2030", fonte: "Histórico", justificacao: "", confianca: "Média", responsavel: "Analista demo", invalidacao: "" },
  { id: "A11", driver: "DPO", valor: 45, unidade: "dias", periodo: "2026–2030", fonte: "Dado do cliente", justificacao: "Renegociação com moageiras", confianca: "Média", responsavel: "Operador demo", invalidacao: "Fornecedor exige pronto pagamento" },
  { id: "A12", driver: "Amortização de dívida", valor: 45_000, unidade: "k MZN/ano", periodo: "2026–2030", fonte: "Mapa de dívida (D05)", justificacao: "Plano contratual", confianca: "Alta", responsavel: "Analista demo", invalidacao: "Reestruturação" },
  { id: "A13", driver: "Taxa de juro", valor: 18, unidade: "%", periodo: "2026–2030", fonte: "Mapa de dívida (D05)", justificacao: "Média ponderada", confianca: "Alta", responsavel: "Analista demo", invalidacao: "Taxa de referência +3 pp" },
  { id: "A14", driver: "Imposto (IRPC)", valor: 32, unidade: "%", periodo: "2026–2030", fonte: "Hipótese — confirmar com fiscal", justificacao: "Taxa geral", confianca: "Média", responsavel: "Compliance demo", invalidacao: "Benefício fiscal" },
  { id: "A15", driver: "WACC", valor: 19.1, unidade: "%", periodo: "2026–2030", fonte: "Calculado (passo 25)", justificacao: "CAPM + prémio país", confianca: "Média", responsavel: "Analista demo", invalidacao: "Prémio país muda" },
  { id: "A16", driver: "Crescimento terminal", valor: 6, unidade: "%", periodo: "> 2030", fonte: "Hipótese do analista", justificacao: "Inflação de longo prazo", confianca: "Baixa", responsavel: "Analista demo", invalidacao: "≥ WACC bloqueia DCF" },
];

export const RISK_CATEGORIES = [
  "Financeiro", "Liquidez", "Crédito", "Cliente", "Fornecedor", "Operacional", "Mercado", "Regulatório", "Fiscal",
  "Jurídico", "Tecnologia", "Cibersegurança", "Recursos humanos", "Ambiental", "Reputacional", "Fraude", "Concentração", "Continuidade",
];

export const RISKS: Risk[] = [
  { id: "R1", categoria: "Liquidez", risco: "Caixa abaixo do mínimo operacional em 2027", causa: "Amortização de dívida + aumento do fundo de maneio", evidencia: "Modelo base (passo 24)", probabilidade: 4, impacto: 4, controlo: "Orçamento de tesouraria mensal", eficacia: "Moderada", mitigacao: "Financiamento de 125 M MZN e renegociação do DPO", responsavel: "Analista demo", prazo: "2026-T2", estado: "Em tratamento" },
  { id: "R2", categoria: "Concentração", risco: "Maior cliente representa 22% da receita", causa: "Contrato de distribuição", evidencia: "Contrato D07", probabilidade: 3, impacto: 4, controlo: "Contrato até 2027", eficacia: "Moderada", mitigacao: "Diversificar canais", responsavel: "Operador demo", prazo: "2027-T1", estado: "Aberto" },
  { id: "R3", categoria: "Crédito", risco: "Deterioração da cobrança (DSO 47 → 71 dias)", causa: "A confirmar: hipóteses no passo 11", evidencia: "Aging solicitado", probabilidade: 3, impacto: 3, controlo: "Limites de crédito", eficacia: "Fraca", mitigacao: "Factoring / política de crédito", responsavel: "Analista demo", prazo: "2026-T1", estado: "Aberto" },
  { id: "R4", categoria: "Mercado", risco: "Volatilidade do preço do trigo importado", causa: "Dependência de importação", evidencia: "Hipótese setorial", probabilidade: 4, impacto: 3, controlo: "Compras antecipadas", eficacia: "Moderada", mitigacao: "Cobertura cambial", responsavel: "Especialista demo", prazo: "Contínuo", estado: "Aberto" },
  { id: "R5", categoria: "Fiscal", risco: "Contingência fiscal não provisionada", causa: "Inspeção em curso (dado do cliente)", evidencia: "Por obter", probabilidade: 2, impacto: 3, controlo: "—", eficacia: "Fraca", mitigacao: "Parecer fiscal", responsavel: "Compliance demo", prazo: "2026-T1", estado: "Aberto" },
  { id: "R6", categoria: "Cibersegurança", risco: "ERP sem cópia de segurança fora do local", causa: "Infraestrutura própria", evidencia: "Visita (passo 26)", probabilidade: 2, impacto: 4, controlo: "Cópia local diária", eficacia: "Fraca", mitigacao: "Cópia na nuvem", responsavel: "Operador demo", prazo: "2026-T2", estado: "Em tratamento" },
];

export const STRESS: StressTest[] = [
  { id: "S1", nome: "Redução da receita", descricao: "−15% em todos os anos projetados", choque: { receita: -0.15 }, ativo: true },
  { id: "S2", nome: "Perda do maior cliente", descricao: "−22% receita (peso do cliente)", choque: { receita: -0.22 }, ativo: false },
  { id: "S3", nome: "Queda da margem", descricao: "−3 pp na margem bruta", choque: { margem: -3 }, ativo: true },
  { id: "S4", nome: "Aumento do câmbio", descricao: "MZN −20%, 30% do COGS importado", choque: { fx: 0.2 }, ativo: false },
  { id: "S5", nome: "Aumento da taxa", descricao: "+5 pp no custo da dívida", choque: { juros: 5 }, ativo: false },
  { id: "S6", nome: "Atraso nas cobranças", descricao: "+30 dias de DSO", choque: { dso: 30 }, ativo: false },
  { id: "S7", nome: "Capex acima do orçamento", descricao: "+40% capex", choque: { capex: 0.4 }, ativo: false },
  { id: "S8", nome: "Subida do custo do inventário", descricao: "+8% COGS", choque: { cogs: 0.08 }, ativo: false },
  { id: "S9", nome: "Crowdfunding abaixo do mínimo", descricao: "Apenas 50% do montante captado", choque: { funding: 0.5 }, ativo: false },
  { id: "S10", nome: "Atraso operacional", descricao: "−10% receita e +10% capex", choque: { receita: -0.1, capex: 0.1 }, ativo: false },
];

export const CHAIRS: CommitteeChair[] = [
  { id: "C1", cadeira: "Presidência", papel: "Conduz a sessão e consolida", ativa: true, conflito: false },
  { id: "C2", cadeira: "Finanças", papel: "Desempenho histórico e projeções", ativa: true, conflito: false },
  { id: "C3", cadeira: "Contabilidade e auditoria", papel: "Qualidade das contas e reconciliações", ativa: true, conflito: false },
  { id: "C4", cadeira: "Especialista setorial", papel: "Indústria alimentar", ativa: true, conflito: false },
  { id: "C5", cadeira: "Mercado e estratégia", papel: "Posicionamento e crescimento", ativa: true, conflito: false },
  { id: "C6", cadeira: "Valuation", papel: "Métodos, WACC, sensibilidade", ativa: true, conflito: false },
  { id: "C7", cadeira: "Risco e crédito", papel: "Capacidade de pagamento", ativa: true, conflito: false },
  { id: "C8", cadeira: "Jurídico e compliance", papel: "Elegibilidade e termos", ativa: true, conflito: false },
  { id: "C9", cadeira: "Operações", papel: "Capacidade e execução", ativa: false, conflito: false },
  { id: "C10", cadeira: "Red Team", papel: "Explicações alternativas", ativa: true, conflito: false },
  { id: "C11", cadeira: "Evidência", papel: "Rastreabilidade das fontes", ativa: true, conflito: false },
  { id: "C12", cadeira: "Secretário", papel: "Ata e registo de votos", ativa: true, conflito: false },
];

export const OPINIONS_SEED: CommitteeOpinion[] = [
  { chairId: "C2", conclusao: "Crescimento consistente (CAGR 2023–25 ≈ 9,8%) com margens em compressão.", evidencia: "Passos 11 e 24", limitacoes: "Contas 2023 não auditadas", maiorRisco: "Liquidez em 2027", condicao: "Financiamento só com renegociação do DPO", recomendacao: "Recomendado com condições", confianca: "Média", autor: "Cadeira Finanças (papel analítico)", data: "demo" },
  { chairId: "C10", conclusao: "O aumento do DSO pode refletir clientes com prazos mais longos e não apenas má cobrança.", evidencia: "Hipóteses do passo 11", limitacoes: "Sem aging mensal", maiorRisco: "Receita reconhecida antes da entrega", condicao: "Obter aging e recebimentos pós-fecho", recomendacao: "Diligência adicional", confianca: "Baixa", autor: "Cadeira Red Team (papel analítico)", data: "demo" },
];

export const INFO_SEED: InfoItem[] = [
  { id: "I1", tipo: "Entrevista", descricao: "Diretor financeiro indica renegociação do prazo de fornecedores para 50 dias.", fonte: "Entrevista com o cliente (demo)", data: "2026-02-10", periodo: "2026–2030", documento: "Ata de reunião (demo)", confianca: "Média", areas: ["Fundo de maneio", "Caixa"], cenario: "base", efeito: { driver: "dpo", delta: 5 }, decisao: "Pendente" },
  { id: "I2", tipo: "Contrato", descricao: "Novo contrato de fornecimento a cadeia de retalho (+4% volume).", fonte: "Minuta de contrato (não assinado)", data: "2026-02-14", periodo: "2027–2030", documento: "D07 anexo", confianca: "Baixa", areas: ["Receita"], cenario: "otimista", efeito: { driver: "crescimento", delta: 2 }, decisao: "Pendente" },
];

export const SEGMENTS = [
  { nome: "Farinhas", peso: 0.46, preco: 38.5, margem: 0.27 },
  { nome: "Massas", peso: 0.31, preco: 61.0, margem: 0.33 },
  { nome: "Rações", peso: 0.23, preco: 24.0, margem: 0.29 },
];

export const DEBT = [
  { id: "L1", instrumento: "Empréstimo de médio prazo", credor: "Banco comercial demo 1", saldo: 140_000, moeda: "MZN", taxa: 18.5, maturidade: "2029-06", prestacao: 2_900, garantia: "Hipoteca da fábrica", covenant: "Dívida líquida/EBITDA ≤ 2,5x", },
  { id: "L2", instrumento: "Conta corrente caucionada", credor: "Banco comercial demo 2", saldo: 60_000, moeda: "MZN", taxa: 19.0, maturidade: "2026-12", prestacao: 0, garantia: "Penhor de inventário", covenant: "DSCR ≥ 1,2x" },
  { id: "L3", instrumento: "Leasing de equipamento", credor: "Locadora demo", saldo: 40_000, moeda: "MZN", taxa: 16.0, maturidade: "2028-03", prestacao: 1_250, garantia: "Equipamento", covenant: "—" },
];

export const MARKET = [
  { secao: "Dimensão do mercado", texto: "Mercado de farinhas e massas em Moçambique", valor: "Não disponível", tipo: "Não disponível", fonte: "Integração futura — fonte estatística autorizada", periodo: "—", geografia: "Moçambique", confianca: "Baixa" },
  { secao: "Crescimento", texto: "Crescimento do consumo de cereais processados", valor: "4–6% a/a", tipo: "Estimativa", fonte: "Hipótese do especialista (demo)", periodo: "2026–2030", geografia: "Moçambique", confianca: "Baixa" },
  { secao: "Procura", texto: "Urbanização aumenta procura de massas", valor: "—", tipo: "Hipótese", fonte: "Especialista setorial (papel)", periodo: "—", geografia: "Maputo", confianca: "Média" },
  { secao: "Concorrência", texto: "Pelo menos 4 moageiras de média/grande dimensão", valor: "≥ 4", tipo: "Facto", fonte: "Registo comercial (demo)", periodo: "2025", geografia: "Sul de Moçambique", confianca: "Média" },
  { secao: "Preços", texto: "Preço do trigo importado", valor: "Ver driver A4", tipo: "Cenário", fonte: "Passo 16", periodo: "2026", geografia: "Global", confianca: "Baixa" },
  { secao: "Inflação", texto: "Inflação de referência", valor: "5,5% (ilustrativo)", tipo: "Hipótese", fonte: "Integração futura", periodo: "2026", geografia: "Moçambique", confianca: "Baixa" },
  { secao: "Câmbio", texto: "USD/MZN", valor: "64 (ilustrativo)", tipo: "Hipótese", fonte: "Integração futura", periodo: "2026", geografia: "Moçambique", confianca: "Baixa" },
  { secao: "Regulação", texto: "Requisitos de fortificação de farinhas", valor: "—", tipo: "Facto", fonte: "Confirmar com jurídico", periodo: "Vigente", geografia: "Moçambique", confianca: "Média" },
  { secao: "Tecnologia", texto: "Linhas de extrusão automatizadas", valor: "—", tipo: "Estimativa", fonte: "Plano de negócio (D10)", periodo: "2026", geografia: "—", confianca: "Média" },
  { secao: "Fornecedores", texto: "Trigo importado de 2–3 origens", valor: "—", tipo: "Dado do cliente", fonte: "Entrevista (demo)", periodo: "2025", geografia: "Global", confianca: "Média" },
  { secao: "Risco geográfico", texto: "Exposição a eventos climáticos na cadeia logística", valor: "—", tipo: "Hipótese", fonte: "Especialista setorial (papel)", periodo: "—", geografia: "Corredor de Maputo", confianca: "Baixa" },
];

export const LIBRARY: LibraryItem[] = [
  { id: "B1", titulo: "Normas de relato financeiro aplicáveis (referência)", autor: "Organismo normalizador", organizacao: "A identificar no dossier", edicao: "Vigente", data: "—", licenca: "Pública", jurisdicao: "Moçambique", tema: "Contabilidade", categoria: "Normas", localizacao: "Ligação externa (integração futura)", acesso: "—", permissao: "Referência apenas", validade: "Confirmar anualmente" },
  { id: "B2", titulo: "Manual interno de mapeamento de contas", autor: "Equipa de análise", organizacao: "Interno", edicao: "v0.1 (demo)", data: "2026", licenca: "Interna", jurisdicao: "—", tema: "Contabilidade", categoria: "Materiais internos", localizacao: "Repositório interno", acesso: "2026-02", permissao: "Uso interno", validade: "2027-01" },
  { id: "B3", titulo: "Guia interno de valuation por DCF e múltiplos", autor: "Equipa de análise", organizacao: "Interno", edicao: "v0.1 (demo)", data: "2026", licenca: "Interna", jurisdicao: "—", tema: "Valuation", categoria: "Valuation", localizacao: "Repositório interno", acesso: "2026-02", permissao: "Uso interno", validade: "2027-01" },
  { id: "B4", titulo: "Regras de crowdfunding da jurisdição", autor: "Regulador competente", organizacao: "A confirmar", edicao: "—", data: "—", licenca: "Pública", jurisdicao: "Moçambique", tema: "Regulamentação", categoria: "Crowdfunding", localizacao: "Integração futura", acesso: "—", permissao: "Pendente", validade: "—" },
  { id: "B5", titulo: "Matriz de riscos e controlos (modelo interno)", autor: "Risco e compliance", organizacao: "Interno", edicao: "v0.1 (demo)", data: "2026", licenca: "Interna", jurisdicao: "—", tema: "Risco", categoria: "Risco", localizacao: "Repositório interno", acesso: "2026-02", permissao: "Uso interno", validade: "2027-01" },
  { id: "B6", titulo: "Livro de referência em corporate finance (título a registar)", autor: "A registar", organizacao: "Editora a registar", edicao: "—", data: "—", licenca: "Direitos reservados", jurisdicao: "—", tema: "Corporate finance", categoria: "Livros", localizacao: "Biblioteca física", acesso: "—", permissao: "Citação", validade: "—" },
];

export const METHOD_NOTICE =
  "Metodologia informada por referências públicas, normas e materiais autorizados identificados no dossier.";
export const COMMITTEE_NOTICE =
  "O comité virtual representa papéis analíticos e metodologias. Não representa participação real de consultoras, auditoras, universidades ou pessoas externas.";
