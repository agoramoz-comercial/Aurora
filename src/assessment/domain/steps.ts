/**
 * Single source of truth for the 34 steps: route slug, pattern metadata
 * (objective, required info, validations, source, help), process status,
 * implementation tags and the role permission matrix.
 */
import type { ProcessStatus, UserRole } from "../types";

export type Tag = "Funcional" | "Demonstração" | "Integração futura" | "Requer validação humana";
export type Access = "editar" | "ver" | "nenhum";
export type Lote = 1 | 2 | 3;

export interface StepMeta {
  n: number;
  slug: string;
  titulo: string;
  curto: string;
  lote: Lote;
  secao: string;
  objetivo: string;
  status: ProcessStatus;
  editar: UserRole[];
  /** Roles that can only view. Anyone not in editar/ver has no access. */
  ver: UserRole[];
  obrigatorio: string[];
  validacoes: string[];
  fonte: string;
  ajuda: string;
  tags: Tag[];
}

const INTERNAL: UserRole[] = ["operador", "analista", "setorial", "risco", "comite", "admin", "auditor"];
const without = (list: UserRole[], ...out: UserRole[]) => list.filter((r) => !out.includes(r));
const view = (...edit: UserRole[]) => without(INTERNAL, ...edit);

type Raw = Omit<StepMeta, "n" | "ver"> & { ver?: UserRole[] };

const RAW: Raw[] = [
  { slug: "01-login", titulo: "Login", curto: "Login", lote: 1, secao: "Acesso", objetivo: "Permitir entrada segura no sistema.", status: "Rascunho", editar: [...INTERNAL, "cliente"], ver: [], obrigatorio: ["Email", "Palavra-passe", "Código MFA"], validacoes: ["Formato de email", "Bloqueio após 5 tentativas", "MFA obrigatório"], fonte: "Fornecedor de identidade (integração futura)", ajuda: "Use qualquer email e a palavra-passe «demo». Código MFA de demonstração: 123456.", tags: ["Demonstração", "Integração futura"] },
  { slug: "02-dashboard", titulo: "Dashboard", curto: "Dashboard", lote: 1, secao: "Dashboard", objetivo: "Apresentar a carteira de processos e tarefas.", status: "Rascunho", editar: ["operador", "analista"], ver: [...view("operador", "analista"), "cliente"], obrigatorio: [], validacoes: ["O cliente só vê os seus processos"], fonte: "Carteira de processos (demo)", ajuda: "Os cartões abrem a lista filtrada. «Novo processo de análise» inicia o fluxo.", tags: ["Funcional", "Demonstração"] },
  { slug: "03-new-process", titulo: "Novo processo", curto: "Novo processo", lote: 1, secao: "Processos", objetivo: "Criar o processo de análise.", status: "Rascunho", editar: ["operador"], obrigatorio: ["Nome legal", "País", "Identificador fiscal", "Moeda funcional", "Setor", "Pelo menos um objetivo"], validacoes: ["Campos obrigatórios preenchidos", "Receita e ativos ≥ 0", "Identificador fiscal único"], fonte: "Formulário do operador", ajuda: "Ao guardar, o sistema cria o identificador do processo e o estado «Rascunho».", tags: ["Funcional"] },
  { slug: "04-upload", titulo: "Upload de documentos", curto: "Upload", lote: 1, secao: "Documentos", objetivo: "Receber documentos financeiros e de suporte.", status: "Documentos pendentes", editar: ["operador", "cliente"], ver: view("operador"), obrigatorio: ["Pelo menos 1 documento financeiro", "Categoria", "Período", "Moeda"], validacoes: ["Formatos: PDF, XLSX, XLS, CSV, DOCX, PNG, JPG, ZIP", "Tamanho ≤ 50 MB", "ZIP sujeito a verificação de segurança"], fonte: "Ficheiros carregados", ajuda: "Arraste ficheiros ou use «Selecionar». Nesta fase os ficheiros não saem do navegador.", tags: ["Funcional", "Integração futura"] },
  { slug: "05-processing", titulo: "Processamento documental", curto: "Processamento", lote: 1, secao: "Documentos", objetivo: "Mostrar o processamento de cada ficheiro.", status: "Documentos em processamento", editar: ["operador"], ver: [...view("operador"), "cliente"], obrigatorio: [], validacoes: ["Ficheiros ilegíveis ou duplicados não seguem para extração"], fonte: "Pipeline documental (simulado)", ajuda: "O pipeline é simulado. OCR e extração reais são integração futura.", tags: ["Demonstração", "Integração futura"] },
  { slug: "06-extraction-review", titulo: "Revisão da extração", curto: "Revisão", lote: 1, secao: "Documentos", objetivo: "Comparar documento original com dados extraídos.", status: "Revisão da extração", editar: ["operador", "analista"], obrigatorio: ["Todos os campos de baixa confiança revistos"], validacoes: ["Campos com confiança < 75% exigem confirmação ou edição"], fonte: "Documento D01 · páginas 12–13", ajuda: "Clique numa linha para ver a localização no documento.", tags: ["Demonstração", "Requer validação humana"] },
  { slug: "07-account-mapping", titulo: "Mapeamento de contas", curto: "Mapeamento", lote: 1, secao: "Modelo financeiro", objetivo: "Converter o plano de contas do cliente para uma taxonomia normalizada.", status: "Revisão da extração", editar: ["analista", "operador"], obrigatorio: ["Todas as contas mapeadas, excluídas ou marcadas"], validacoes: ["Regra para empresas equivalentes exige aprovação"], fonte: "Balancete D04 + Relatório D01", ajuda: "Contas «Por esclarecer» bloqueiam o avanço até serem resolvidas.", tags: ["Funcional", "Requer validação humana"] },
  { slug: "08-financial-validation", titulo: "Validação financeira", curto: "Validação", lote: 1, secao: "Modelo financeiro", objetivo: "Reconciliar as demonstrações.", status: "Validação financeira", editar: ["analista"], obrigatorio: ["Checks críticos aprovados ou justificados"], validacoes: ["Ativo = Passivo + Capital", "Caixa do cash flow = caixa do balanço", "Segmentos = consolidado"], fonte: "Demonstrações reconciliadas (demo)", ajuda: "Uma diferença acima da tolerância falha o check. Corrija ou justifique.", tags: ["Funcional", "Requer validação humana"] },
  { slug: "09-historical-confirmation", titulo: "Confirmação dos dados históricos", curto: "Confirmação", lote: 1, secao: "Modelo financeiro", objetivo: "Aprovar os dados importados antes de integrar no modelo.", status: "Validação financeira", editar: ["analista"], ver: [...view("analista"), "cliente"], obrigatorio: ["Checks críticos sem falhas não autorizadas"], validacoes: ["Confirmação bloqueada com falha crítica"], fonte: "Passos 05–08", ajuda: "Pode guardar provisoriamente. A confirmação exige todos os checks críticos.", tags: ["Funcional", "Requer validação humana"] },
  { slug: "10-model-integration", titulo: "Integração no modelo financeiro", curto: "Integração", lote: 1, secao: "Modelo financeiro", objetivo: "Transferir os dados confirmados para as abas financeiras.", status: "Modelo pronto", editar: ["analista"], obrigatorio: ["Dados históricos confirmados (passo 09)"], validacoes: ["Linhas obrigatórias preenchidas"], fonte: "Dados confirmados + pressupostos", ajuda: "«Integrar e recalcular» corre o modelo determinístico de 3 demonstrações.", tags: ["Funcional"] },

  { slug: "11-financial-diagnosis", titulo: "Diagnóstico financeiro", curto: "Diagnóstico", lote: 2, secao: "Modelo financeiro", objetivo: "Mostrar a análise fundamental histórica.", status: "Modelo pronto", editar: ["analista"], obrigatorio: [], validacoes: ["Hipóteses nunca apresentadas como facto"], fonte: "Histórico 2023–2025 (demo)", ajuda: "Clique num indicador para ver fórmula, origem, tendência e comentário.", tags: ["Funcional", "Demonstração"] },
  { slug: "12-sector-classification", titulo: "Classificação setorial e dimensão", curto: "Classificação", lote: 2, secao: "Benchmark", objetivo: "Definir a categoria comparável.", status: "Benchmark em revisão", editar: ["setorial", "analista"], obrigatorio: ["Setor", "Subsetor", "Geografia", "Dimensão"], validacoes: ["Dimensão coerente com receita, ativos e trabalhadores"], fonte: "Passo 03 + regras de dimensão (demo)", ajuda: "A classificação proposta é uma regra simples, não uma decisão.", tags: ["Funcional", "Requer validação humana"] },
  { slug: "13-peer-group", titulo: "Construção do grupo comparável", curto: "Peer group", lote: 2, secao: "Benchmark", objetivo: "Selecionar empresas adequadas para benchmark.", status: "Benchmark em revisão", editar: ["setorial", "analista"], obrigatorio: ["≥ 5 pares incluídos", "Justificação para cada exclusão"], validacoes: ["n ≥ 5 para proteger o anonimato"], fonte: "Base anonimizada (demo)", ajuda: "Os pares são pseudónimos. Nunca são mostrados nomes de clientes.", tags: ["Demonstração", "Integração futura"] },
  { slug: "14-benchmark", titulo: "Benchmark setorial", curto: "Benchmark", lote: 2, secao: "Benchmark", objetivo: "Comparar a empresa com o grupo equivalente.", status: "Benchmark em revisão", editar: ["setorial", "analista"], obrigatorio: ["Peer group confirmado"], validacoes: ["Sem média isolada quando há outliers", "n mostrado em cada indicador"], fonte: "Peer group (passo 13)", ajuda: "Mediana e quartis são a referência. A média aparece só com aviso.", tags: ["Demonstração"] },
  { slug: "15-market", titulo: "Mercado e setor", curto: "Mercado", lote: 2, secao: "Mercado e setor", objetivo: "Avaliar fundamentos externos.", status: "Benchmark em revisão", editar: ["setorial"], obrigatorio: ["Fonte e confiança em cada item"], validacoes: ["Separar facto, estimativa, cenário, hipótese"], fonte: "Fontes por item", ajuda: "Dados macro reais são integração futura com fontes autorizadas.", tags: ["Demonstração", "Integração futura"] },
  { slug: "16-assumptions", titulo: "Drivers e pressupostos", curto: "Pressupostos", lote: 2, secao: "Modelo financeiro", objetivo: "Concentrar todos os drivers do modelo.", status: "Modelo pronto", editar: ["analista", "setorial"], obrigatorio: ["Fonte e responsável em cada driver"], validacoes: ["Drivers sem justificação ficam marcados"], fonte: "Pressupostos (demo)", ajuda: "Cada driver tem uma condição de invalidação.", tags: ["Funcional", "Requer validação humana"] },
  { slug: "17-scenarios", titulo: "Cenários", curto: "Cenários", lote: 2, secao: "Modelo financeiro", objetivo: "Criar cenários conservador, base e otimista.", status: "Modelo pronto", editar: ["analista"], obrigatorio: ["Probabilidades somam 100%"], validacoes: ["Σ probabilidades = 100%", "Cenário bloqueado não é editável"], fonte: "Modelo determinístico", ajuda: "Os resultados recalculam ao alterar os drivers.", tags: ["Funcional"] },
  { slug: "18-revenue", titulo: "Receita, volume e preço", curto: "Receita", lote: 2, secao: "Modelo financeiro", objetivo: "Construir a receita operacional.", status: "Modelo pronto", editar: ["analista"], obrigatorio: [], validacoes: ["Segmentos = receita consolidada"], fonte: "Modelo + segmentos (demo)", ajuda: "A ponte decompõe a variação de receita 2025 → 2026.", tags: ["Funcional", "Demonstração"] },
  { slug: "19-margins", titulo: "Margens e custos", curto: "Margens", lote: 2, secao: "Modelo financeiro", objetivo: "Analisar COGS e margens.", status: "Modelo pronto", editar: ["analista"], obrigatorio: [], validacoes: ["Lucro bruto = receita − COGS"], fonte: "Modelo + segmentos (demo)", ajuda: "Divisão fixos/variáveis é ilustrativa.", tags: ["Funcional", "Demonstração"] },
  { slug: "20-opex", titulo: "Despesas operacionais", curto: "OpEx", lote: 2, secao: "Modelo financeiro", objetivo: "Analisar alavancagem operacional.", status: "Modelo pronto", editar: ["analista"], obrigatorio: [], validacoes: ["Itens não recorrentes justificados"], fonte: "Modelo + mapeamento (passo 07)", ajuda: "Marque itens não recorrentes para normalizar o EBITDA.", tags: ["Funcional", "Demonstração"] },
  { slug: "21-ppe-capex", titulo: "PP&E e capex", curto: "PP&E", lote: 2, secao: "Modelo financeiro", objetivo: "Construir o roll-forward de ativos fixos.", status: "Modelo pronto", editar: ["analista"], obrigatorio: [], validacoes: ["Inicial + capex − alienações − depreciação − imparidade = final"], fonte: "Modelo determinístico", ajuda: "Alienações e imparidade são zero nos dados demo.", tags: ["Funcional"] },
  { slug: "22-working-capital", titulo: "Fundo de maneio (Working Capital)", curto: "Fundo de maneio", lote: 2, secao: "Modelo financeiro", objetivo: "Analisar a conversão operacional em caixa.", status: "Modelo pronto", editar: ["analista"], obrigatorio: [], validacoes: ["Ciclo de conversão = DSO + DIO − DPO"], fonte: "Modelo determinístico", ajuda: "O simulador mostra o impacto no caixa de 2026 ao mudar DSO, DIO e DPO.", tags: ["Funcional"] },
  { slug: "23-debt", titulo: "Dívida e financiamento", curto: "Dívida", lote: 2, secao: "Financiamento", objetivo: "Avaliar estrutura de capital e capacidade de pagamento.", status: "Modelo pronto", editar: ["analista"], obrigatorio: [], validacoes: ["Covenants avaliados", "Dívida líquida = dívida − caixa"], fonte: "Mapa de dívida D05 (demo)", ajuda: "Covenants falhados aparecem a vermelho com texto.", tags: ["Funcional", "Demonstração"] },
  { slug: "24-statements", titulo: "Demonstrações financeiras", curto: "Demonstrações", lote: 2, secao: "Modelo financeiro", objetivo: "Apresentar as três demonstrações integradas.", status: "Modelo pronto", editar: ["analista"], obrigatorio: [], validacoes: ["Balanço fecha em todos os anos", "Caixa final = caixa do balanço"], fonte: "Modelo determinístico", ajuda: "Cores: azul = histórico, âmbar = estimativa, roxo = projeção.", tags: ["Funcional"] },
  { slug: "25-valuation", titulo: "Valuation", curto: "Valuation", lote: 2, secao: "Financiamento", objetivo: "Produzir valuation com múltiplos métodos.", status: "Modelo pronto", editar: ["analista"], obrigatorio: ["WACC", "Crescimento terminal"], validacoes: ["g < WACC (senão o DCF bloqueia)", "Pesos dívida + capital = 100%", "Sensibilidade sem NaN"], fonte: "Modelo + pressupostos", ajuda: "Experimente g ≥ WACC para ver o bloqueio.", tags: ["Funcional", "Requer validação humana"] },

  { slug: "26-additional-information", titulo: "Informação complementar", curto: "Informação", lote: 3, secao: "Processos", objetivo: "Permitir adicionar informação nova sobre o cliente.", status: "Risco em revisão", editar: ["operador", "analista", "setorial", "cliente"], ver: view("operador", "analista", "setorial"), obrigatorio: ["Descrição", "Fonte", "Data", "Confiança"], validacoes: ["Hipótese não altera o cenário base sem aceitação"], fonte: "Registos do operador/cliente", ajuda: "Cada registo pode propor uma alteração a um driver.", tags: ["Funcional"] },
  { slug: "27-before-after", titulo: "Impacto antes e depois", curto: "Antes/depois", lote: 3, secao: "Modelo financeiro", objetivo: "Mostrar como a informação nova altera o modelo.", status: "Risco em revisão", editar: ["analista"], obrigatorio: ["Decisão em cada registo pendente"], validacoes: ["Aceitar exige justificação"], fonte: "Modelo antes/depois", ajuda: "Os valores «depois» aplicam todos os registos pendentes ao cenário.", tags: ["Funcional", "Requer validação humana"] },
  { slug: "28-risks", titulo: "Registo de riscos", curto: "Riscos", lote: 3, secao: "Riscos", objetivo: "Identificar e controlar riscos.", status: "Risco em revisão", editar: ["risco", "analista", "setorial"], obrigatorio: ["Responsável e prazo em cada risco"], validacoes: ["Risco residual crítico exige mitigação"], fonte: "Registo de riscos", ajuda: "Risco inerente = probabilidade × impacto.", tags: ["Funcional"] },
  { slug: "29-stress-red-team", titulo: "Stress test e Red Team", curto: "Stress test", lote: 3, secao: "Riscos", objetivo: "Testar fragilidade e explicações alternativas.", status: "Risco em revisão", editar: ["risco", "analista"], obrigatorio: ["Pelo menos um choque executado"], validacoes: ["DSCR < 1,0x sinalizado"], fonte: "Modelo com choques", ajuda: "Combine choques e compare com o cenário base.", tags: ["Funcional"] },
  { slug: "30-committee-setup", titulo: "Criação do comité", curto: "Comité", lote: 3, secao: "Comité", objetivo: "Configurar análise multidisciplinar.", status: "Preparação do comité", editar: ["risco", "admin"], obrigatorio: ["Presidência, Finanças, Risco, Red Team e Secretário ativos", "Conflitos declarados"], validacoes: ["Cadeira com conflito não vota"], fonte: "Configuração do comité", ajuda: "As cadeiras são papéis analíticos, não pessoas ou firmas reais.", tags: ["Funcional"] },
  { slug: "31-committee-deliberation", titulo: "Dossier e deliberação", curto: "Deliberação", lote: 3, secao: "Comité", objetivo: "Consolidar evidência e permitir pareceres.", status: "Em comité", editar: ["comite"], obrigatorio: ["Parecer de cada cadeira ativa"], validacoes: ["Parecer com evidência e confiança"], fonte: "Dossier (passos 01–30)", ajuda: "Cada parecer distingue conclusão, evidência e limitações.", tags: ["Funcional", "Requer validação humana"] },
  { slug: "32-crowdfunding", titulo: "Estruturação do crowdfunding", curto: "Crowdfunding", lote: 3, secao: "Financiamento", objetivo: "Desenhar a proposta financeira.", status: "Aprovação final", editar: ["analista", "risco"], obrigatorio: ["Modalidade", "Montante mínimo ≤ máximo", "Prazo"], validacoes: ["Mínimo ≤ máximo", "Participação entre 0% e 49%"], fonte: "Proposta (demo)", ajuda: "Requer validação jurídica e regulatória da jurisdição.", tags: ["Demonstração", "Requer validação humana"] },
  { slug: "33-final-approval", titulo: "Aprovação final", curto: "Aprovação", lote: 3, secao: "Comité", objetivo: "Executar o gate de decisão humana.", status: "Aprovação final", editar: ["comite"], obrigatorio: ["Checklist completo", "Justificação", "Assinatura"], validacoes: ["Aprovar exige checklist completo", "Decisor não pode ser quem preparou a análise"], fonte: "Dossier e pareceres", ajuda: "Nenhuma decisão é automática. Requer ação humana registada.", tags: ["Funcional", "Requer validação humana"] },
  { slug: "34-report-monitoring", titulo: "Relatório e monitorização", curto: "Relatório", lote: 3, secao: "Relatórios", objetivo: "Gerar relatório final e preparar acompanhamento.", status: "Em monitorização", editar: ["analista", "comite"], ver: [...view("analista", "comite"), "cliente"], obrigatorio: ["Relatório aprovado antes de exportar"], validacoes: ["Exportação só após aprovação"], fonte: "Dossier aprovado", ajuda: "A exportação real para PDF/Word é integração futura; aqui gera um ficheiro de texto.", tags: ["Demonstração", "Integração futura"] },
];

export const STEPS: StepMeta[] = RAW.map((s, i) => ({
  ...s,
  n: i + 1,
  ver: s.ver ?? view(...s.editar),
}));

export const stepBySlug = (slug: string) => STEPS.find((s) => s.slug === slug);
export const stepByN = (n: number) => STEPS[n - 1];

export function access(step: StepMeta, role: UserRole): Access {
  if (step.editar.includes(role)) return "editar";
  if (step.ver.includes(role)) return "ver";
  return "nenhum";
}

export const NAV = [
  { label: "Dashboard", step: 2, icon: "LayoutDashboard" },
  { label: "Empresas", step: 3, icon: "Building2" },
  { label: "Processos", step: 3, icon: "FolderKanban" },
  { label: "Documentos", step: 4, icon: "FileStack" },
  { label: "Modelo financeiro", step: 10, icon: "Calculator" },
  { label: "Benchmark", step: 14, icon: "BarChart3" },
  { label: "Mercado e setor", step: 15, icon: "Globe2" },
  { label: "Riscos", step: 28, icon: "ShieldAlert" },
  { label: "Comité", step: 31, icon: "Users" },
  { label: "Financiamento", step: 32, icon: "Landmark" },
  { label: "Relatórios", step: 34, icon: "FileText" },
  { label: "Auditoria", page: "audit", icon: "History" },
  { label: "Biblioteca", page: "library", icon: "Library" },
  { label: "Administração", page: "admin", icon: "Settings" },
] as const;

export const PROCESS_STATUSES: ProcessStatus[] = [
  "Rascunho", "Documentos pendentes", "Documentos em processamento", "Revisão da extração", "Validação financeira",
  "Modelo pronto", "Benchmark em revisão", "Risco em revisão", "Preparação do comité", "Em comité", "Diligência adicional",
  "Aprovação final", "Aprovado", "Aprovado com condições", "Rejeitado", "Em monitorização", "Encerrado",
];
