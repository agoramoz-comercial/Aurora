/**
 * Domain types of the Financial Intelligence & Crowdfunding Assessment Hub.
 * Wireframe phase: every value shown in the UI comes from typed demo mocks.
 */

export type UserRole =
  | "cliente"
  | "operador"
  | "analista"
  | "setorial"
  | "risco"
  | "comite"
  | "admin"
  | "auditor";

export interface User {
  id: string;
  nome: string;
  role: UserRole;
  email: string;
}

export type ProcessStatus =
  | "Rascunho"
  | "Documentos pendentes"
  | "Documentos em processamento"
  | "Revisão da extração"
  | "Validação financeira"
  | "Modelo pronto"
  | "Benchmark em revisão"
  | "Risco em revisão"
  | "Preparação do comité"
  | "Em comité"
  | "Diligência adicional"
  | "Aprovação final"
  | "Aprovado"
  | "Aprovado com condições"
  | "Rejeitado"
  | "Em monitorização"
  | "Encerrado";

export type SizeClass = "Micro" | "Pequena" | "Média" | "Grande";

export interface Company {
  id: string;
  nomeLegal: string;
  nomeComercial: string;
  pais: string;
  jurisdicao: string;
  nuit: string;
  moeda: string;
  anoFiscal: string;
  setor: string;
  subsetor: string;
  empregados: number;
  receita: number;
  ativos: number;
  dimensao: SizeClass;
}

export type AnalysisGoal =
  | "Diagnóstico"
  | "Risco"
  | "Financiamento"
  | "Crowdfunding"
  | "Valuation"
  | "Reestruturação"
  | "Investimento"
  | "Monitorização";

export interface AnalysisProcess {
  id: string;
  companyId: string;
  objetivo: AnalysisGoal[];
  status: ProcessStatus;
  versao: string;
  criadoEm: string;
  responsavel: string;
}

export type DocCategory =
  | "Financeiros"
  | "Fiscais"
  | "Comerciais"
  | "Operacionais"
  | "Jurídicos"
  | "Societários"
  | "Mercado"
  | "Projeções";

export type DocState =
  | "Em fila"
  | "Processado"
  | "Baixa confiança"
  | "Ilegível"
  | "Duplicado"
  | "Requer revisão"
  | "Falha";

export interface SourceDocument {
  id: string;
  nome: string;
  formato: "PDF" | "PDF digitalizado" | "XLSX" | "XLS" | "CSV" | "DOCX" | "PNG" | "JPG" | "ZIP";
  categoria: DocCategory;
  periodo: string;
  moeda: string;
  auditado: boolean;
  entidade: string;
  notas: string;
  tamanhoKb: number;
  estado: DocState;
  /** 0–10 pipeline stage reached (see PIPELINE). */
  etapa: number;
  confianca: number;
  paginas: number;
}

export interface ExtractedField {
  id: string;
  docId: string;
  pagina: number;
  linha: string;
  periodo: string;
  valor: number;
  valorOriginal: number;
  confianca: number;
  estado: "Por rever" | "Confirmado" | "Incorreto" | "Editado";
  comentario?: string;
  /** Relative box on the page (0–1) for "ver localização da fonte". */
  bbox: [number, number, number, number];
}

export type StatementKind = "DR" | "Balanço" | "Cash flow";

export interface AccountMapping {
  id: string;
  contaOriginal: string;
  descricao: string;
  valor: number;
  contaNormalizada: string;
  demonstracao: StatementKind;
  natureza: "Ativo" | "Passivo" | "Capital" | "Rendimento" | "Gasto";
  confianca: number;
  estado: "Mapeada" | "Sugerida" | "Por esclarecer" | "Excluída" | "Não recorrente";
  ambito?: "Período" | "Empresa" | "Equivalentes (aprovação)";
}

export type PeriodType = "Histórico" | "Estimativa" | "Projeção";

export interface Period {
  ano: number;
  tipo: PeriodType;
}

export type ValueOrigin = "Importado" | "Calculado" | "Ajustado" | "Manual" | "Estimado";

export interface FinancialFact {
  conta: string;
  ano: number;
  valor: number;
  origem: ValueOrigin;
  fonte: string;
}

export interface FinancialStatementLine {
  conta: string;
  label: string;
  valores: Record<number, number>;
  total?: boolean;
  origem: ValueOrigin;
  formula?: string;
}

export interface FinancialStatement {
  kind: StatementKind;
  unidade: "milhares MZN";
  linhas: FinancialStatementLine[];
}

export type Severity = "Crítica" | "Alta" | "Média" | "Baixa";

export interface ModelCheck {
  id: string;
  nome: string;
  formula: string;
  diferenca: number;
  tolerancia: number;
  ok: boolean;
  severidade: Severity;
  origem: string;
  justificado?: string;
}

export type Confidence = "Alta" | "Média" | "Baixa";

export interface Metric {
  id: string;
  nome: string;
  pt: string;
  grupo:
    | "Crescimento"
    | "Rentabilidade"
    | "Liquidez"
    | "Eficiência"
    | "Endividamento"
    | "Qualidade dos resultados";
  unidade: "%" | "x" | "dias";
  formula: string;
  valores: Record<number, number>;
  melhorSe: "maior" | "menor";
}

export interface BenchmarkObservation {
  metricId: string;
  cliente: number;
  q1: number;
  mediana: number;
  media: number;
  q3: number;
  p90: number;
  n: number;
  outliers: number;
  periodo: string;
}

export interface PeerCompany {
  id: string;
  alias: string;
  setor: string;
  dimensao: SizeClass;
  geografia: string;
  receitaFaixa: string;
  margem: number;
  maturidade: "Arranque" | "Crescimento" | "Maturidade";
  similaridade: number;
  periodo: string;
  qualidade: Confidence;
  incluida: boolean;
  justificacao?: string;
}

export interface Assumption {
  id: string;
  driver: string;
  valor: number;
  unidade: string;
  periodo: string;
  fonte: string;
  justificacao: string;
  confianca: Confidence;
  responsavel: string;
  invalidacao: string;
}

export type ScenarioId = "conservador" | "base" | "otimista";

export interface Scenario {
  id: ScenarioId;
  nome: string;
  probabilidade: number;
  bloqueado: boolean;
  drivers: {
    crescimento: number;
    margemBruta: number;
    opexPct: number;
    capexPct: number;
    dso: number;
    dio: number;
    dpo: number;
  };
}

export interface Risk {
  id: string;
  categoria: string;
  risco: string;
  causa: string;
  evidencia: string;
  probabilidade: 1 | 2 | 3 | 4 | 5;
  impacto: 1 | 2 | 3 | 4 | 5;
  controlo: string;
  eficacia: "Forte" | "Moderada" | "Fraca";
  mitigacao: string;
  responsavel: string;
  prazo: string;
  estado: "Aberto" | "Em tratamento" | "Mitigado" | "Aceite";
}

export interface StressTest {
  id: string;
  nome: string;
  descricao: string;
  choque: {
    receita?: number;
    margem?: number;
    juros?: number;
    dso?: number;
    capex?: number;
    fx?: number;
    cogs?: number;
    funding?: number;
  };
  ativo: boolean;
}

export interface CommitteeChair {
  id: string;
  cadeira: string;
  papel: string;
  ativa: boolean;
  conflito: boolean;
}

export type Recommendation =
  | "Recomendado"
  | "Recomendado com condições"
  | "Diligência adicional"
  | "Não recomendado"
  | "Não elegível";

export interface CommitteeOpinion {
  chairId: string;
  conclusao: string;
  evidencia: string;
  limitacoes: string;
  maiorRisco: string;
  condicao: string;
  recomendacao: Recommendation;
  confianca: Confidence;
  autor: string;
  data: string;
}

export type ApprovalOutcome =
  | "Devolvido"
  | "Informação solicitada"
  | "Aprovado"
  | "Aprovado com condições"
  | "Rejeitado"
  | "Parecer externo solicitado";

export interface ApprovalDecision {
  decisor: string;
  funcao: string;
  data: string;
  versao: string;
  resultado: ApprovalOutcome;
  justificacao: string;
  condicoes: string;
  assinatura: string;
}

export type FundingModality = "Doação" | "Recompensa" | "Dívida" | "Equity" | "Revenue-sharing";

export interface FundingStructure {
  modalidade: FundingModality;
  minimo: number;
  maximo: number;
  valuation: number;
  participacao: number;
  taxa: number;
  prazoMeses: number;
  carenciaMeses: number;
  garantias: string;
  covenants: string;
  milestones: string;
  tranches: number;
  reporting: string;
  default: string;
  contingencia: string;
}

export interface Report {
  id: string;
  tipo: string;
  versao: string;
  cenario: ScenarioId;
  idioma: "Português" | "Inglês";
  anexos: string[];
  estado: "Rascunho" | "Em aprovação" | "Aprovado" | "Exportado";
}

export interface AuditEvent {
  id: string;
  quem: string;
  role: UserRole;
  quando: string;
  passo: number;
  oQue: string;
  tipo:
    | "Criação"
    | "Edição"
    | "Aprovação"
    | "Rejeição"
    | "Upload"
    | "Cálculo"
    | "Pedido"
    | "Bloqueio"
    | "Exportação";
  anterior?: string;
  novo?: string;
  motivo?: string;
  fonte?: string;
  versao: string;
  aprovacao?: string;
}

export interface InfoItem {
  id: string;
  tipo:
    | "Facto verificado"
    | "Dado do cliente"
    | "Entrevista"
    | "Visita"
    | "Contrato"
    | "Hipótese"
    | "Risco"
    | "Mitigação"
    | "Ajuste"
    | "Informação de mercado";
  descricao: string;
  fonte: string;
  data: string;
  periodo: string;
  documento: string;
  confianca: Confidence;
  areas: string[];
  cenario: ScenarioId | "todos";
  efeito: { driver: keyof Scenario["drivers"]; delta: number } | null;
  decisao: "Pendente" | "Aceite" | "Rejeitada" | "Cenário alternativo" | "Evidência pedida";
}

export interface LibraryItem {
  id: string;
  titulo: string;
  autor: string;
  organizacao: string;
  edicao: string;
  data: string;
  licenca: string;
  jurisdicao: string;
  tema: string;
  categoria: string;
  localizacao: string;
  acesso: string;
  permissao: "Uso interno" | "Citação" | "Referência apenas" | "Pendente";
  validade: string;
}
