# Agoramoz Financial Intelligence & Crowdfunding Assessment Hub — Protótipo de wireframes (34 passos)

> **Dados fictícios para demonstração do wireframe.** A empresa _Matola Industrial Foods, Lda._ não existe. Nenhuma firma de auditoria, consultora, universidade ou especialista real participou na análise. O comité representa **papéis analíticos**, não pessoas.

Versão curta: [RESUMO.md](RESUMO.md).

## 1. Como executar

```bash
npm ci
npm run dev            # abrir http://localhost:5173/assessment/01-login
```

- Login de demonstração: qualquer email, palavra-passe `demo`, código MFA `123456`.
- Perfil: menu do utilizador (canto superior direito). Num ecrã só de leitura aparece o botão «Mudar para «perfil» (demo)».
- Estados de interface: seletor **Estado** no cabeçalho (carregamento, vazio, erro, bloqueado, sem permissão, informação insuficiente, baixa confiança, versão desatualizada, alteração não guardada).
- Repor tudo: menu do utilizador → «Repor dados de demonstração».
- Testes de navegação (servidor a correr):

```bash
npm run test:assessment
```

O estado demonstrativo fica em `sessionStorage` (`afi.hub.v1`): voltar atrás ou recarregar não perde o estado.

## 2. Mapa de navegação

```
01 Login → 02 Dashboard → 03 Novo processo → 04 Upload → 05 Processamento → 06 Revisão → 07 Mapeamento
→ 08 Validação → 09 Confirmação → 10 Integração                                   (Lote 1 · fluxo documental)
→ 11 Diagnóstico → 12 Classificação → 13 Peer group → 14 Benchmark → 15 Mercado → 16 Pressupostos
→ 17 Cenários → 18 Receita → 19 Margens → 20 OpEx → 21 PP&E → 22 Fundo de maneio → 23 Dívida
→ 24 Demonstrações → 25 Valuation                                                  (Lote 2 · análise financeira)
→ 26 Informação → 27 Antes/depois → 28 Riscos → 29 Stress/Red Team → 30 Comité → 31 Deliberação
→ 32 Crowdfunding → 33 Aprovação final → 34 Relatório e monitorização              (Lote 3 · decisão)

Transversais: /assessment/audit · /assessment/library · /assessment/admin · /assessment/mapa
```

O stepper (barra lateral) abre qualquer passo; um cadeado indica que um gate anterior ainda não foi cumprido e o ecrã mostra o pré-requisito em falta. O botão **Seguinte** só avança quando o gate do passo atual é cumprido.

## 3. Routes, permissões, gates e etiquetas

E = editar · V = só leitura · — = sem acesso. Cli Cliente · Ope Operador · Ana Analista financeiro · Set Especialista setorial · Ris Risco e compliance · Com Comité de investimento · Adm Administrador · Aud Auditor interno.

| Passo                                | Route                                    | Cli | Ope | Ana | Set | Ris | Com | Adm | Aud | Gate                                                                                   | Etiquetas                             |
| ------------------------------------ | ---------------------------------------- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | -------------------------------------------------------------------------------------- | ------------------------------------- |
| 01 Login                             | `/assessment/01-login`                   |  E  |  E  |  E  |  E  |  E  |  E  |  E  |  E  | Email; Palavra-passe; Código MFA                                                       | Demonstração, Integração futura       |
| 02 Dashboard                         | `/assessment/02-dashboard`               |  V  |  E  |  E  |  V  |  V  |  V  |  V  |  V  | —                                                                                      | Funcional, Demonstração               |
| 03 Novo processo                     | `/assessment/03-new-process`             |  —  |  E  |  V  |  V  |  V  |  V  |  V  |  V  | Nome legal; País; Identificador fiscal; Moeda funcional; Setor; Pelo menos um objetivo | Funcional                             |
| 04 Upload de documentos              | `/assessment/04-upload`                  |  E  |  E  |  V  |  V  |  V  |  V  |  V  |  V  | Pelo menos 1 documento financeiro; Categoria; Período; Moeda                           | Funcional, Integração futura          |
| 05 Processamento documental          | `/assessment/05-processing`              |  V  |  E  |  V  |  V  |  V  |  V  |  V  |  V  | —                                                                                      | Demonstração, Integração futura       |
| 06 Revisão da extração               | `/assessment/06-extraction-review`       |  —  |  E  |  E  |  V  |  V  |  V  |  V  |  V  | Todos os campos de baixa confiança revistos                                            | Demonstração, Requer validação humana |
| 07 Mapeamento de contas              | `/assessment/07-account-mapping`         |  —  |  E  |  E  |  V  |  V  |  V  |  V  |  V  | Todas as contas mapeadas, excluídas ou marcadas                                        | Funcional, Requer validação humana    |
| 08 Validação financeira              | `/assessment/08-financial-validation`    |  —  |  V  |  E  |  V  |  V  |  V  |  V  |  V  | Checks críticos aprovados ou justificados                                              | Funcional, Requer validação humana    |
| 09 Confirmação dos dados históricos  | `/assessment/09-historical-confirmation` |  V  |  V  |  E  |  V  |  V  |  V  |  V  |  V  | Checks críticos sem falhas não autorizadas                                             | Funcional, Requer validação humana    |
| 10 Integração no modelo financeiro   | `/assessment/10-model-integration`       |  —  |  V  |  E  |  V  |  V  |  V  |  V  |  V  | Dados históricos confirmados (passo 09)                                                | Funcional                             |
| 11 Diagnóstico financeiro            | `/assessment/11-financial-diagnosis`     |  —  |  V  |  E  |  V  |  V  |  V  |  V  |  V  | —                                                                                      | Funcional, Demonstração               |
| 12 Classificação setorial e dimensão | `/assessment/12-sector-classification`   |  —  |  V  |  E  |  E  |  V  |  V  |  V  |  V  | Setor; Subsetor; Geografia; Dimensão                                                   | Funcional, Requer validação humana    |
| 13 Construção do grupo comparável    | `/assessment/13-peer-group`              |  —  |  V  |  E  |  E  |  V  |  V  |  V  |  V  | ≥ 5 pares incluídos; Justificação para cada exclusão                                   | Demonstração, Integração futura       |
| 14 Benchmark setorial                | `/assessment/14-benchmark`               |  —  |  V  |  E  |  E  |  V  |  V  |  V  |  V  | Peer group confirmado                                                                  | Demonstração                          |
| 15 Mercado e setor                   | `/assessment/15-market`                  |  —  |  V  |  V  |  E  |  V  |  V  |  V  |  V  | Fonte e confiança em cada item                                                         | Demonstração, Integração futura       |
| 16 Drivers e pressupostos            | `/assessment/16-assumptions`             |  —  |  V  |  E  |  E  |  V  |  V  |  V  |  V  | Fonte e responsável em cada driver                                                     | Funcional, Requer validação humana    |
| 17 Cenários                          | `/assessment/17-scenarios`               |  —  |  V  |  E  |  V  |  V  |  V  |  V  |  V  | Probabilidades somam 100%                                                              | Funcional                             |
| 18 Receita, volume e preço           | `/assessment/18-revenue`                 |  —  |  V  |  E  |  V  |  V  |  V  |  V  |  V  | —                                                                                      | Funcional, Demonstração               |
| 19 Margens e custos                  | `/assessment/19-margins`                 |  —  |  V  |  E  |  V  |  V  |  V  |  V  |  V  | —                                                                                      | Funcional, Demonstração               |
| 20 Despesas operacionais             | `/assessment/20-opex`                    |  —  |  V  |  E  |  V  |  V  |  V  |  V  |  V  | —                                                                                      | Funcional, Demonstração               |
| 21 PP&E e capex                      | `/assessment/21-ppe-capex`               |  —  |  V  |  E  |  V  |  V  |  V  |  V  |  V  | —                                                                                      | Funcional                             |
| 22 Fundo de maneio (Working Capital) | `/assessment/22-working-capital`         |  —  |  V  |  E  |  V  |  V  |  V  |  V  |  V  | —                                                                                      | Funcional                             |
| 23 Dívida e financiamento            | `/assessment/23-debt`                    |  —  |  V  |  E  |  V  |  V  |  V  |  V  |  V  | —                                                                                      | Funcional, Demonstração               |
| 24 Demonstrações financeiras         | `/assessment/24-statements`              |  —  |  V  |  E  |  V  |  V  |  V  |  V  |  V  | —                                                                                      | Funcional                             |
| 25 Valuation                         | `/assessment/25-valuation`               |  —  |  V  |  E  |  V  |  V  |  V  |  V  |  V  | WACC; Crescimento terminal                                                             | Funcional, Requer validação humana    |
| 26 Informação complementar           | `/assessment/26-additional-information`  |  E  |  E  |  E  |  E  |  V  |  V  |  V  |  V  | Descrição; Fonte; Data; Confiança                                                      | Funcional                             |
| 27 Impacto antes e depois            | `/assessment/27-before-after`            |  —  |  V  |  E  |  V  |  V  |  V  |  V  |  V  | Decisão em cada registo pendente                                                       | Funcional, Requer validação humana    |
| 28 Registo de riscos                 | `/assessment/28-risks`                   |  —  |  V  |  E  |  E  |  E  |  V  |  V  |  V  | Responsável e prazo em cada risco                                                      | Funcional                             |
| 29 Stress test e Red Team            | `/assessment/29-stress-red-team`         |  —  |  V  |  E  |  V  |  E  |  V  |  V  |  V  | Pelo menos um choque executado                                                         | Funcional                             |
| 30 Criação do comité                 | `/assessment/30-committee-setup`         |  —  |  V  |  V  |  V  |  E  |  V  |  E  |  V  | Presidência, Finanças, Risco, Red Team e Secretário ativos; Conflitos declarados       | Funcional                             |
| 31 Dossier e deliberação             | `/assessment/31-committee-deliberation`  |  —  |  V  |  V  |  V  |  V  |  E  |  V  |  V  | Parecer de cada cadeira ativa                                                          | Funcional, Requer validação humana    |
| 32 Estruturação do crowdfunding      | `/assessment/32-crowdfunding`            |  —  |  V  |  E  |  V  |  E  |  V  |  V  |  V  | Modalidade; Montante mínimo ≤ máximo; Prazo                                            | Demonstração, Requer validação humana |
| 33 Aprovação final                   | `/assessment/33-final-approval`          |  —  |  V  |  V  |  V  |  V  |  E  |  V  |  V  | Checklist completo; Justificação; Assinatura                                           | Funcional, Requer validação humana    |
| 34 Relatório e monitorização         | `/assessment/34-report-monitoring`       |  V  |  V  |  E  |  V  |  V  |  E  |  V  |  V  | Relatório aprovado antes de exportar                                                   | Demonstração, Integração futura       |

Etiquetas: **Funcional** (lógica real no protótipo) · **Demonstração** (dados ou motor simulado) · **Integração futura** · **Requer validação humana**.

## 4. Padrão obrigatório de cada ecrã (componente `Screen`)

Cada um dos 34 ecrãs usa `components/layout/Screen.tsx`, que garante os 20 elementos: título, objetivo, breadcrumb, posição («Passo n de 34 · Lote»), estado do processo, ação principal, ação secundária, anterior/seguinte, ajuda contextual (drawer), informação obrigatória, validações, mensagens de erro (gate e campos), empty state, loading state (skeleton), confirmação para ações críticas (`ConfirmModal`, com justificação quando exigida), permissões por perfil (tabela na ajuda + estado só leitura/sem permissão), fonte dos dados, indicação de confiança e registo de alterações (drawer por passo).

## 5. Arquitetura

```
src/routes/assessment.$step.tsx        route /assessment/$step (TanStack Router, carregamento lazy)
src/assessment/
├── app/            AssessmentApp (registo de páginas por lote), hub.css (tokens .afi)
├── components/
│   ├── layout/     AppShell (sidebar, cabeçalho, stepper), Screen (padrão dos 20 elementos)
│   ├── ui/         Btn, Card, Badge, Field, Input, Select, Textarea, DataTable, Tabs, Modal, ConfirmModal, Drawer, Tip, Banner, Skeleton, EmptyState, Kv, Grid
│   ├── workflow/   StatusBadge, ConfidenceBadge, SourceBadge, PeriodBadge, OriginBadge, TagBadge, DemoBadge, NatureBadge, MetricCard, ModelCheckCard
│   ├── financial/  FinancialTable (+ IS/BS/CF), PeriodLegend, TraceDrawer (documento → dado → cálculo → conclusão)
│   ├── charts/     ChartBox, BoxPlot (BenchmarkChart), Waterfall
│   ├── risk/       RiskHeatmap (+ inerente/residual)
│   ├── committee/  CommitteeOpinionCard
│   └── reporting/  AuditTimeline, ReportPreview (31 secções) + exportação Word
├── pages/          lote1.tsx (01–10), lote2.tsx (11–25), lote3.tsx (26–34), extra.tsx (auditoria, biblioteca, administração, mapa)
├── data/demo/      empresa, documentos, extração, mapeamento, pares, pressupostos, riscos, stress, cadeiras, biblioteca
├── domain/         model.ts (3 demonstrações + rácios + WACC/DCF), derived.ts (checks e gates), metrics.ts (19 indicadores + comentário automático), steps.ts (metadados dos 34 passos + permissões)
├── hooks/          useHub (estado previsível com reducer, sessionStorage e audit trail)
├── lib/            format.ts (pt-PT, moeda e unidade)
├── types/          Company, AnalysisProcess, User, UserRole, SourceDocument, ExtractedField, AccountMapping, FinancialFact, FinancialStatement(Line), ModelCheck, Metric, BenchmarkObservation, PeerCompany, Assumption, Scenario, Risk, StressTest, CommitteeChair, CommitteeOpinion, ApprovalDecision, FundingStructure, Report, AuditEvent
└── tests/          navigation.e2e.cjs (Playwright)
```

**Correspondência com os componentes-base pedidos:** ExtractionReview, DocumentViewer → ecrã 06; AccountMapper → 07; AssumptionEditor → 16; ScenarioComparison → 17; StressTestPanel → 29; ApprovalGate → 33 (implementados dentro das páginas, sobre as primitivas acima). O mapa completo ecrã → componentes está em `/assessment/mapa`.

**Dados de demonstração coerentes:** o modelo determinístico gera 2023–2025 (histórico), 2026 (estimativa) e 2027–2030 (projeção). O balanço fecha em todos os anos por construção (diferença 0), o cash flow reconcilia com a caixa do balanço e os três cenários usam os mesmos motores.

**Falhas plantadas para demonstrar gates:** inventário extraído com casa decimal em falta (passo 06/08, crítica), conta 68.8 por esclarecer (07), soma dos segmentos ≠ consolidado (08, alta), registos de informação pendentes (27), pareceres e votos em falta (31).

## 6. Estados implementados

Carregamento (skeleton em cada entrada de ecrã e pelo seletor), vazio (EmptyState), sucesso e aviso (Banner), erro (campos com `aria-invalid` + mensagem associada; erros de gate), bloqueado (gates, cadeado no stepper, pré-visualização «bloqueado»), sem permissão (matriz de perfis), informação insuficiente, baixa confiança (≤ 75%), versão desatualizada e alteração não guardada (pré-visualização).

Modais: confirmar exclusão, justificar ajuste, solicitar informação, aprovar dados, bloquear versão (cenário), alterar cenário, excluir peer, aceitar nova informação, emitir parecer, registar voto, aprovar com condições, rejeitar, exportar relatório.
Drawers: origem do dado, explicação da fórmula, comentário analítico, benchmark (no indicador), evidência, histórico de alterações, permissões (ajuda), tarefa pendente, notificações.

## 7. Funcionalidades demonstrativas vs. funcionais

| Funcional no protótipo                                                              | Demonstrativo (simulado)                              |
| ----------------------------------------------------------------------------------- | ----------------------------------------------------- |
| Modelo de 3 demonstrações, rácios, cenários, WACC, DCF, sensibilidade, stress tests | Pipeline documental (segurança, OCR, extração)        |
| Checks de reconciliação e de valuation; gates; bloqueio do DCF com g ≥ WACC         | Base de pares (sintética) e estatísticas do benchmark |
| Permissões por perfil, segregação de funções, audit trail, versões                  | Dados de mercado e macro                              |
| Upload local com validação de formato e tamanho (sem envio)                         | Pareceres «rascunho demo» do comité                   |
| Exportação Word (.doc) e impressão para PDF; exportação do log em CSV               | Envio de pedidos ao cliente, notificações, assinatura |

## 8. Integrações futuras

Fornecedor de identidade com MFA real; armazenamento cifrado de documentos e antivírus para ZIP; OCR e extração de tabelas; classificação documental; base de benchmark anonimizada com regra n ≥ 5 no servidor; fontes macro e setoriais autorizadas; portal do cliente e email; assinatura eletrónica qualificada; geração de PDF no servidor; alertas de monitorização e receção periódica de documentos; backend com API, base de dados relacional, controlo de acesso no servidor e log de auditoria imutável.

## 9. Limitações

- Tudo corre no navegador; as permissões são só de interface (não são controlo de acesso real).
- Uma única empresa e um único processo de demonstração; seletores de empresa/processo são ilustrativos.
- O financiamento de crowdfunding entra no modelo como instrumento de dívida em 2027 (simplificação).
- Dimensão empresarial usa uma regra de demonstração por número de trabalhadores; confirmar a definição legal da jurisdição.
- Texto e regras de crowdfunding não substituem a validação jurídica e regulatória.
- Idioma inglês ainda não implementado.

## 10. Riscos técnicos

1. Passar de estado local para backend sem perder a rastreabilidade (cada valor precisa de origem e versão no servidor).
2. Qualidade de OCR em PDFs digitalizados (o protótipo já prevê revisão humana abaixo de 75%).
3. Anonimato do benchmark: reidentificação com n pequeno ou combinações de filtros; aplicar n ≥ 5 e supressão no servidor.
4. Mapeamento de planos de contas heterogéneos entre países.
5. Regras regulatórias de crowdfunding variam por jurisdição.
6. Recharts e páginas grandes: dividir por lote já está feito; com dados reais, virtualizar tabelas longas.

## 11. Backlog técnico (proposta)

| #   | Item                                                                                                | Prioridade |
| --- | --------------------------------------------------------------------------------------------------- | ---------- |
| 1   | Backend (API + base de dados) para processos, documentos, factos financeiros e audit trail imutável | Alta       |
| 2   | Autenticação real com MFA e autorização no servidor (RBAC por passo)                                | Alta       |
| 3   | Armazenamento de documentos com cifragem, antivírus e verificação de ZIP                            | Alta       |
| 4   | OCR + extração de tabelas com confiança por campo e localização na página                           | Alta       |
| 5   | Motor de mapeamento com regras por período, empresa e equivalentes (com aprovação)                  | Média      |
| 6   | Motor financeiro no servidor (mesma lógica de `domain/model.ts`) com testes de reconciliação        | Alta       |
| 7   | Base de benchmark anonimizada e auditável                                                           | Média      |
| 8   | Integração de fontes de mercado autorizadas, com período, geografia e confiança                     | Média      |
| 9   | Geração de relatórios PDF/Word no servidor com versão e anexos                                      | Média      |
| 10  | Assinatura eletrónica e registo de decisão                                                          | Média      |
| 11  | Monitorização com alertas e covenants                                                               | Baixa      |
| 12  | Internacionalização (inglês)                                                                        | Baixa      |
| 13  | Testes unitários do modelo e testes de acessibilidade automáticos (axe)                             | Média      |

## 12. Próximos passos

1. Rever os 34 ecrãs com utilizadores de cada perfil (5–8 sessões) e registar alterações.
2. Validar textos jurídicos e regras de crowdfunding da jurisdição piloto.
3. Fixar o contrato de dados (tipos em `types/`) com a equipa de backend.
4. Implementar os itens 1, 2, 3 e 6 do backlog antes dos motores de IA.
