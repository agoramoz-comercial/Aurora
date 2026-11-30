/** Cross-cutting screens: Auditoria, Biblioteca, Administração, Mapa dos 34 ecrãs. */
import { useState, type ReactNode } from "react";
import { ChevronRight, Download, KeyRound } from "lucide-react";
import {
  Badge,
  Banner,
  Btn,
  Card,
  DataTable,
  Field,
  Grid,
  Kv,
  Select,
} from "../components/ui/primitives";
import { DemoBadge, TagBadge } from "../components/workflow/badges";
import { AuditTimeline } from "../components/reporting/AuditTimeline";
import { useGo } from "../components/layout/AppShell";
import { useHub } from "../hooks/useHub";
import { STEPS, access, type StepMeta } from "../domain/steps";
import {
  LIBRARY,
  METHOD_NOTICE,
  NORMALIZED_ACCOUNTS,
  RISK_CATEGORIES,
  ROLE_LABEL,
  USERS,
} from "../data/demo";
import type { AuditEvent, UserRole } from "../types";

function Page({
  title,
  objetivo,
  crumb,
  allowed,
  children,
}: {
  title: string;
  objetivo: string;
  crumb: string;
  allowed: UserRole[];
  children: ReactNode;
}) {
  const { s, act } = useHub();
  const ok = allowed.includes(s.role);
  return (
    <div className="afi-fade mx-auto max-w-[1440px] space-y-4">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1 text-[12px] text-[var(--afi-muted)]"
      >
        <span>Plataforma</span>
        <ChevronRight size={12} aria-hidden />
        <span aria-current="page" className="text-[var(--afi-text)]">
          {crumb}
        </span>
      </nav>
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight">{title}</h1>
        <p className="text-[13.5px] text-[var(--afi-muted)]">{objetivo}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <DemoBadge />
          <Badge tone="gray">Acesso: {allowed.map((r) => ROLE_LABEL[r]).join(", ")}</Badge>
        </div>
      </div>
      {ok ? (
        children
      ) : (
        <div className="afi-card grid place-items-center px-6 py-14 text-center">
          <KeyRound size={28} aria-hidden className="text-[var(--afi-dim)]" />
          <p className="mt-3 font-semibold">Sem permissão</p>
          <p className="mt-1 text-[13px] text-[var(--afi-muted)]">
            O perfil «{ROLE_LABEL[s.role]}» não tem acesso a esta área.
          </p>
          <Btn className="mt-4" onClick={() => act({ role: allowed[0]! })}>
            Mudar para «{ROLE_LABEL[allowed[0]!]}» (demo)
          </Btn>
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------- AUDITORIA */
export function Audit() {
  const { s } = useHub();
  const [who, setWho] = useState("Todos");
  const [tipo, setTipo] = useState("Todos");
  const versions = [...new Set(s.audit.map((e) => e.versao))].sort();
  const [va, setVa] = useState(versions[0] ?? "v0.1");
  const [vb, setVb] = useState(versions[versions.length - 1] ?? "v0.1");
  const list = s.audit.filter(
    (e) => (who === "Todos" || e.quem.startsWith(who)) && (tipo === "Todos" || e.tipo === tipo),
  );
  const between = s.audit.filter((e) => e.versao > va && e.versao <= vb);
  const exportCsv = () => {
    const cols: (keyof AuditEvent)[] = [
      "id",
      "quando",
      "quem",
      "passo",
      "tipo",
      "oQue",
      "anterior",
      "novo",
      "motivo",
      "fonte",
      "versao",
      "aprovacao",
    ];
    const csv = [
      cols.join(";"),
      ...s.audit.map((e) =>
        cols.map((c) => `"${String(e[c] ?? "").replace(/"/g, '""')}"`).join(";"),
      ),
    ].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv" }));
    a.download = "audit-log-demo.csv";
    a.click();
  };
  return (
    <Page
      title="Auditoria"
      crumb="Auditoria"
      objetivo="Linha do tempo, comparação de versões e exportação do log. O auditor consulta, não altera."
      allowed={["auditor", "admin", "risco", "comite", "analista"]}
    >
      <Card
        title="Filtros"
        actions={
          <Btn icon={Download} onClick={exportCsv} disabled={!s.audit.length}>
            Exportar log (CSV)
          </Btn>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Utilizador">
            {(a) => (
              <Select
                {...a}
                value={who}
                onChange={(e) => setWho(e.target.value)}
                options={["Todos", ...Object.values(ROLE_LABEL)]}
              />
            )}
          </Field>
          <Field label="Tipo de alteração">
            {(a) => (
              <Select
                {...a}
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
                options={[
                  "Todos",
                  "Criação",
                  "Edição",
                  "Aprovação",
                  "Rejeição",
                  "Upload",
                  "Cálculo",
                  "Pedido",
                  "Bloqueio",
                  "Exportação",
                ]}
              />
            )}
          </Field>
        </div>
      </Card>
      <Grid cols={2}>
        <Card title={`Linha do tempo (${list.length})`}>
          <AuditTimeline
            events={list}
            empty="Sem eventos. Percorra o processo para gerar registos."
          />
        </Card>
        <Card title="Comparação de versões">
          <div className="grid grid-cols-2 gap-3">
            <Field label="De">
              {(a) => (
                <Select
                  {...a}
                  value={va}
                  onChange={(e) => setVa(e.target.value)}
                  options={versions.length ? versions : ["v0.1"]}
                />
              )}
            </Field>
            <Field label="Até">
              {(a) => (
                <Select
                  {...a}
                  value={vb}
                  onChange={(e) => setVb(e.target.value)}
                  options={versions.length ? versions : ["v0.1"]}
                />
              )}
            </Field>
          </div>
          <div className="mt-3">
            <DataTable
              caption="Alterações entre versões"
              rowKey={(e) => e.id}
              rows={between}
              empty="Sem alterações entre as versões escolhidas."
              cols={[
                { h: "Versão", r: (e) => e.versao },
                { h: "O quê", r: (e) => e.oQue },
                { h: "Anterior", r: (e) => e.anterior ?? "—" },
                { h: "Novo", r: (e) => e.novo ?? "—" },
              ]}
            />
          </div>
        </Card>
      </Grid>
    </Page>
  );
}

/* ---------------------------------------------------------- BIBLIOTECA */
const LIB_CATS = [
  "Todas",
  "Contabilidade",
  "Auditoria",
  "Corporate finance",
  "Valuation",
  "Risco",
  "Estratégia",
  "Setores",
  "Regulamentação",
  "Crowdfunding",
  "Livros",
  "Artigos",
  "Normas",
  "Materiais internos",
  "Casos empresariais",
];
export function Library() {
  const [cat, setCat] = useState("Todas");
  const rows = LIBRARY.filter((l) => cat === "Todas" || l.categoria === cat || l.tema === cat);
  return (
    <Page
      title="Biblioteca de Metodologias e Conhecimento Autorizado"
      crumb="Biblioteca"
      objetivo="Referências usadas pelo comité e pelos analistas, com licença e permissão de uso."
      allowed={["operador", "analista", "setorial", "risco", "comite", "admin", "auditor"]}
    >
      <Banner kind="info">
        {METHOD_NOTICE} Não são reproduzidos materiais protegidos sem autorização; nenhuma firma ou
        instituição reconhecida participa das decisões.
      </Banner>
      <Card title="Categoria">
        <Select
          aria-label="Categoria"
          value={cat}
          onChange={(e) => setCat(e.target.value)}
          options={LIB_CATS}
          className="max-w-[280px]"
        />
      </Card>
      <DataTable
        caption="Materiais da biblioteca"
        rowKey={(l) => l.id}
        rows={rows}
        empty="Sem materiais nesta categoria (a carregar pelo administrador)."
        cols={[
          { h: "Título", r: (l) => <strong className="block min-w-[200px]">{l.titulo}</strong> },
          { h: "Autor", r: (l) => l.autor },
          { h: "Organização", r: (l) => l.organizacao },
          { h: "Edição", r: (l) => l.edicao },
          { h: "Data", r: (l) => l.data },
          { h: "Licença", r: (l) => l.licenca },
          { h: "Jurisdição", r: (l) => l.jurisdicao },
          { h: "Tema", r: (l) => l.tema },
          { h: "Localização", r: (l) => l.localizacao },
          { h: "Acesso", r: (l) => l.acesso },
          {
            h: "Permissão de uso",
            r: (l) => (
              <Badge
                tone={
                  l.permissao === "Pendente"
                    ? "amber"
                    : l.permissao === "Uso interno"
                      ? "green"
                      : "gray"
                }
              >
                {l.permissao}
              </Badge>
            ),
          },
          { h: "Validade", r: (l) => l.validade },
        ]}
      />
    </Page>
  );
}

/* ------------------------------------------------------- ADMINISTRAÇÃO */
const ROLES = Object.keys(ROLE_LABEL) as UserRole[];
export function PermissionMatrix({ steps = STEPS }: { steps?: StepMeta[] }) {
  return (
    <div className="afi-table-wrap">
      <table className="afi-table">
        <caption className="sr-only">
          Matriz de permissões: passos × perfis (E = editar, V = ver, — = sem acesso)
        </caption>
        <thead>
          <tr>
            <th scope="col">Passo</th>
            {ROLES.map((r) => (
              <th key={r} scope="col" className="text-center">
                {ROLE_LABEL[r]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {steps.map((st) => (
            <tr key={st.n}>
              <th scope="row" className="!static !bg-transparent font-normal">
                {String(st.n).padStart(2, "0")} {st.curto}
              </th>
              {ROLES.map((r) => {
                const a = access(st, r);
                return (
                  <td key={r} className="text-center">
                    {a === "editar" ? (
                      <Badge tone="green">E</Badge>
                    ) : a === "ver" ? (
                      <Badge tone="blue">V</Badge>
                    ) : (
                      <span className="text-[var(--afi-dim)]">—</span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function Admin() {
  const { s } = useHub();
  const edit = s.role === "admin";
  return (
    <Page
      title="Administração"
      crumb="Administração"
      objetivo="Utilizadores, taxonomias, regras, bibliotecas, benchmarks e permissões."
      allowed={["admin", "auditor"]}
    >
      {!edit ? <Banner kind="lock">Só leitura para o perfil «{ROLE_LABEL[s.role]}».</Banner> : null}
      <Grid cols={3}>
        <Card title="Utilizadores (fictícios)">
          {USERS.map((u) => (
            <Kv key={u.id} k={u.nome} v={ROLE_LABEL[u.role]} />
          ))}
        </Card>
        <Card title="Taxonomia de contas">
          <div className="flex flex-wrap gap-1.5">
            {NORMALIZED_ACCOUNTS.map((a) => (
              <Badge key={a}>{a}</Badge>
            ))}
          </div>
        </Card>
        <Card title="Regras e benchmarks">
          <Kv k="Tolerância de reconciliação" v="1 k MZN" />
          <Kv k="Confiança mínima sem revisão" v="75%" />
          <Kv k="n mínimo do benchmark" v="5" />
          <Kv k="Materialidade do comité" v="2% EBITDA" />
          <Kv k="Categorias de risco" v={RISK_CATEGORIES.length} />
          <Kv k="Regras de mapeamento pendentes" v="0" />
        </Card>
      </Grid>
      <Card title="Matriz de permissões (E editar · V ver · — sem acesso)">
        <PermissionMatrix />
      </Card>
    </Page>
  );
}

/* ---------------------------------------------------------------- MAPA */
const COMPONENTS: Record<number, string> = {
  1: "Field, Banner, Modal (recuperar acesso)",
  2: "MetricCard, BarChart, PieChart, DataTable, Drawer (tarefa), AuditTimeline",
  3: "Field, Input, Banner (erros)",
  4: "Dropzone, DataTable, ConfirmModal (exclusão)",
  5: "Pipeline, DataTable, ConfidenceBadge, Drawer (documento)",
  6: "DocumentViewer, ExtractionReview (DataTable), Modal (justificar ajuste)",
  7: "AccountMapper (DataTable + Select), RequestInfoModal, ConfirmModal",
  8: "ModelCheckCard, Tabs, FinancialTable, TraceDrawer, ConfirmModal (justificar)",
  9: "MetricCard, AuditTimeline, ConfirmModal (aprovar dados), RequestInfoModal",
  10: "Pipeline de integração, MetricCard (cobertura)",
  11: "MetricCard, Drawer (fórmula + comentário), LineChart",
  12: "Field, Select, ConfirmModal (alterar)",
  13: "DataTable, filtros, ConfirmModal (excluir peer)",
  14: "BenchmarkChart (BoxPlot, barras, radar, tendência, distribuição), DataTable",
  15: "Tabs (natureza), DataTable, NatureBadge",
  16: "AssumptionEditor (DataTable + Modal), Drawer (driver)",
  17: "ScenarioComparison, ConfirmModal (alterar cenário)",
  18: "Waterfall, BarChart por tipo de período",
  19: "Waterfall (ponte de margem), LineChart",
  20: "DataTable, BarChart, itens não recorrentes",
  21: "Roll-forward (DataTable), Banner (check)",
  22: "DataTable, simulador (sliders)",
  23: "DataTable (dívida, covenants), BarChart (maturidades)",
  24: "FinancialTable (3 demonstrações), TraceDrawer, PeriodLegend",
  25: "WACC form, DCF table, sensibilidade, intervalo de valuation",
  26: "Formulário com validação, DataTable",
  27: "Antes/depois (DataTable), ConfirmModal (aceitar nova informação)",
  28: "RiskHeatmap, DataTable, Modal (novo risco)",
  29: "StressTestPanel, DataTable, Red Team",
  30: "Cadeiras (DataTable), ConfirmModal (conflitos)",
  31: "Dossier, CommitteeOpinionCard, Modal (emitir parecer), ConfirmModal (registar voto)",
  32: "Seletor de modalidade, formulário, MetricCard",
  33: "ApprovalGate (checklist + decisão), ConfirmModal (aprovar/rejeitar)",
  34: "ReportPreview, exportação Word/PDF, plano de monitorização",
};
export function Mapa() {
  const go = useGo();
  return (
    <Page
      title="Mapa dos 34 ecrãs"
      crumb="Mapa de navegação"
      objetivo="Relação entre routes, componentes, estados e etiquetas de implementação."
      allowed={[
        "cliente",
        "operador",
        "analista",
        "setorial",
        "risco",
        "comite",
        "admin",
        "auditor",
      ]}
    >
      <Banner kind="info">
        Estados comuns a todos os ecrãs (seletor «Estado» no cabeçalho): carregamento, vazio, erro,
        bloqueado, sem permissão, informação insuficiente, baixa confiança, versão desatualizada,
        alteração não guardada.
      </Banner>
      <DataTable
        caption="Mapa de navegação"
        rowKey={(st) => st.slug}
        rows={STEPS}
        onRow={(st) => go(st.n)}
        cols={[
          { h: "#", r: (st) => String(st.n).padStart(2, "0"), num: true },
          { h: "Route", r: (st) => <code className="text-[12px]">/assessment/{st.slug}</code> },
          { h: "Ecrã", r: (st) => st.titulo },
          { h: "Lote", r: (st) => st.lote, num: true },
          { h: "Estado do processo", r: (st) => st.status },
          {
            h: "Componentes",
            r: (st) => (
              <span className="block min-w-[240px] text-[12px] text-[var(--afi-muted)]">
                {COMPONENTS[st.n]}
              </span>
            ),
          },
          { h: "Gate", r: (st) => st.obrigatorio.join("; ") || "—" },
          {
            h: "Etiquetas",
            r: (st) => (
              <div className="flex flex-wrap gap-1">
                {st.tags.map((t) => (
                  <TagBadge key={t} tag={t} />
                ))}
              </div>
            ),
          },
        ]}
      />
    </Page>
  );
}
