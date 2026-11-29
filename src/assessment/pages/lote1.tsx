/** LOTE 1 — Fluxo documental (passos 01–10). */
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  FilePlus2,
  FileSearch,
  Lock,
  Play,
  RefreshCw,
  Repeat,
  Save,
  Send,
  Trash2,
  Upload,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Screen, useScreen } from "../components/layout/Screen";
import { useGo } from "../components/layout/AppShell";
import {
  Badge,
  Banner,
  Btn,
  Card,
  ConfirmModal,
  DataTable,
  Drawer,
  EmptyState,
  Field,
  Grid,
  Input,
  Kv,
  Modal,
  Select,
  Tabs,
  Textarea,
  InfoTip,
} from "../components/ui/primitives";
import {
  ConfidenceBadge,
  MetricCard,
  ModelCheckCard,
  PeriodBadge,
} from "../components/workflow/badges";
import {
  BS_LINES,
  CF_LINES,
  FinancialTable,
  IS_LINES,
  PeriodLegend,
  type LineDef,
} from "../components/financial/FinancialTable";
import { TraceDrawer } from "../components/financial/TraceDrawer";
import { AuditTimeline } from "../components/reporting/AuditTimeline";
import { useHub } from "../hooks/useHub";
import {
  DOCUMENTS,
  EXTRACTED,
  NORMALIZED_ACCOUNTS,
  OTHER_COMPANIES,
  PIPELINE,
  COMPANY,
} from "../data/demo";
import { modelFor, reconciliationChecks, segmentRevenue } from "../domain/derived";
import { byYear, HIST_YEARS } from "../domain/model";
import { PROCESS_STATUSES } from "../domain/steps";
import type {
  AccountMapping,
  AnalysisGoal,
  DocCategory,
  ExtractedField,
  SourceDocument,
} from "../types";
import { conf, k, mzn, n0 } from "../lib/format";

const CHART = {
  blue: "#60a5fa",
  green: "#34d399",
  amber: "#fbbf24",
  red: "#f87171",
  violet: "#a78bfa",
  gray: "#94a3b8",
};
const axis = { stroke: "#7d8ba1", fontSize: 11 };
const tooltipStyle = {
  contentStyle: {
    background: "#0d1526",
    border: "1px solid rgba(148,163,184,.3)",
    borderRadius: 8,
    fontSize: 12,
  },
};

/* ------------------------------------------------------------- 01 LOGIN */
export function S01() {
  const { s, act } = useHub();
  const go = useGo();
  const [email, setEmail] = useState("analista@demo.invalid");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [keep, setKeep] = useState(false);
  const [code, setCode] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [lang, setLang] = useState("Português");
  const [recover, setRecover] = useState(false);
  const stage = s.auth.loggedIn && !s.auth.mfa ? "mfa" : s.auth.mfa ? "ok" : "cred";
  const emailErr =
    email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? "Formato de email inválido." : false;

  const submit = () => {
    if (s.auth.locked) return;
    if (emailErr || !email || !pw) return setErr("Preencha email e palavra-passe.");
    if (pw !== "demo") {
      const attempts = s.auth.attempts + 1;
      const locked = attempts >= 5;
      act(
        { auth: { ...s.auth, attempts, locked } },
        {
          tipo: "Bloqueio",
          oQue: locked ? "Conta bloqueada após 5 tentativas" : "Credenciais incorretas",
          passo: 1,
        },
      );
      return setErr(
        locked
          ? "Conta bloqueada após 5 tentativas. Use «Recuperar acesso»."
          : `Credenciais incorretas (${attempts}/5).`,
      );
    }
    setErr(null);
    act({ auth: { ...s.auth, loggedIn: true, mfa: false, expired: false, attempts: 0 } });
  };
  const verify = () => {
    if (code !== "123456") return setErr("Código MFA inválido. Demonstração: 123456.");
    setErr(null);
    act(
      { auth: { ...s.auth, mfa: true } },
      { tipo: "Aprovação", oQue: "Sessão iniciada com MFA", passo: 1 },
    );
    go(2);
  };

  return (
    <Screen
      n={1}
      primary={
        stage === "cred"
          ? {
              label: "Entrar",
              onClick: submit,
              disabled: s.auth.locked,
              disabledReason: "Conta bloqueada",
            }
          : stage === "mfa"
            ? { label: "Verificar MFA", onClick: verify }
            : { label: "Ir para o dashboard", onClick: () => go(2) }
      }
      secondary={{ label: "Recuperar acesso", onClick: () => setRecover(true) }}
    >
      <div className="mx-auto grid max-w-[960px] gap-4 md:grid-cols-[1fr_360px]">
        <Card>
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--afi-blue-strong)] text-[15px] font-bold">
              AF
            </div>
            <div>
              <div className="text-[16px] font-semibold">Agoramoz Financial Intelligence</div>
              <div className="text-[12.5px] text-[var(--afi-muted)]">
                & Crowdfunding Assessment Hub
              </div>
            </div>
          </div>
          {s.auth.expired ? (
            <div className="mt-4">
              <Banner kind="warn">A sua sessão expirou por inatividade. Entre novamente.</Banner>
            </div>
          ) : null}
          {s.auth.locked ? (
            <div className="mt-4">
              <Banner
                kind="error"
                action={
                  <Btn
                    size="sm"
                    onClick={() => act({ auth: { ...s.auth, locked: false, attempts: 0 } })}
                  >
                    Desbloquear (demo)
                  </Btn>
                }
              >
                Conta bloqueada após 5 tentativas falhadas.
              </Banner>
            </div>
          ) : null}
          {err ? (
            <div className="mt-4">
              <Banner kind="error">{err}</Banner>
            </div>
          ) : null}
          {stage === "cred" ? (
            <form
              className="mt-4 space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                submit();
              }}
            >
              <Field label="Email" required error={emailErr}>
                {(a) => (
                  <Input
                    {...a}
                    type="email"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                )}
              </Field>
              <Field label="Palavra-passe" required hint="Demonstração: «demo».">
                {(a) => (
                  <div className="flex gap-2">
                    <Input
                      {...a}
                      type={show ? "text" : "password"}
                      autoComplete="current-password"
                      value={pw}
                      onChange={(e) => setPw(e.target.value)}
                    />
                    <Btn
                      icon={show ? EyeOff : Eye}
                      aria-label={show ? "Ocultar palavra-passe" : "Mostrar palavra-passe"}
                      aria-pressed={show}
                      onClick={() => setShow((v) => !v)}
                    />
                  </div>
                )}
              </Field>
              <label className="flex items-center gap-2 text-[13px]">
                <input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} />{" "}
                Manter sessão iniciada neste dispositivo
              </label>
              <button type="submit" className="sr-only" tabIndex={-1} aria-hidden>
                Entrar
              </button>
            </form>
          ) : stage === "mfa" ? (
            <form
              className="mt-4 space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                verify();
              }}
            >
              <Banner kind="info">
                MFA pendente: introduza o código de 6 dígitos da sua aplicação autenticadora.
              </Banner>
              <Field label="Código MFA" required hint="Demonstração: 123456.">
                {(a) => (
                  <Input
                    {...a}
                    inputMode="numeric"
                    maxLength={6}
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  />
                )}
              </Field>
              <button type="submit" className="sr-only" tabIndex={-1} aria-hidden>
                Verificar
              </button>
            </form>
          ) : (
            <div className="mt-4">
              <Banner kind="ok">Sessão iniciada com autenticação multifator.</Banner>
            </div>
          )}
          <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--afi-line)] pt-3">
            <Btn
              size="sm"
              onClick={() =>
                act({ auth: { ...s.auth, loggedIn: false, mfa: false, expired: true } })
              }
            >
              Simular sessão expirada
            </Btn>
          </div>
        </Card>
        <div className="space-y-3">
          <Card title="Idioma">
            <Field label="Idioma da interface">
              {(a) => (
                <Select
                  {...a}
                  value={lang}
                  onChange={(e) => setLang(e.target.value)}
                  options={["Português", "English (integração futura)"]}
                />
              )}
            </Field>
          </Card>
          <Card title="Aviso de privacidade">
            <p className="text-[12.5px] text-[var(--afi-muted)]">
              Os documentos e dados financeiros são confidenciais e tratados apenas para a
              finalidade do processo. O acesso é registado (audit trail). Nenhum cliente vê dados de
              outras empresas. Este protótipo não envia dados para servidores.
            </p>
          </Card>
        </div>
      </div>
      <Modal
        open={recover}
        onOpenChange={setRecover}
        title="Recuperar acesso"
        description="Enviaremos instruções para o email registado (integração futura)."
        footer={
          <>
            <Btn onClick={() => setRecover(false)}>Cancelar</Btn>
            <Btn variant="primary" onClick={() => setRecover(false)}>
              Enviar instruções
            </Btn>
          </>
        }
      >
        <Field label="Email">{(a) => <Input {...a} type="email" defaultValue={email} />}</Field>
      </Modal>
    </Screen>
  );
}

/* --------------------------------------------------------- 02 DASHBOARD */
export function S02() {
  const { s } = useHub();
  const go = useGo();
  const [task, setTask] = useState<string | null>(null);
  const cliente = s.role === "cliente";
  const portfolio = [
    {
      id: s.process.id ?? "AFI-2026-0007 (rascunho)",
      empresa: COMPANY.nomeLegal,
      setor: "Indústria alimentar",
      dimensao: "Média",
      estado: s.process.id ? "Em análise" : "Rascunho",
    },
    ...(cliente
      ? []
      : OTHER_COMPANIES.map((c, i) => ({
          id: `AFI-2026-000${i + 3}`,
          empresa: c.nome,
          setor: c.setor,
          dimensao: ["Pequena", "Média", "Grande"][i]!,
          estado: c.estado,
        }))),
  ];
  const cards = [
    { l: "Processos ativos", v: portfolio.length, step: 3 },
    {
      l: "Documentos pendentes",
      v: s.docs.length ? s.docs.filter((d) => d.estado !== "Processado").length : 1,
      step: 4,
    },
    { l: "Validações pendentes", v: s.histConfirmed ? 0 : 1, step: 8 },
    { l: "Processos em comité", v: cliente ? 0 : 1, step: 31 },
    { l: "Decisões pendentes", v: s.decision ? 0 : 1, step: 33 },
    {
      l: "Relatórios prontos",
      v: s.report.estado === "Aprovado" || s.report.estado === "Exportado" ? 1 : 0,
      step: 34,
    },
    {
      l: "Riscos críticos",
      v: s.risks.filter((r) => r.probabilidade * r.impacto >= 16).length,
      step: 28,
    },
    { l: "Pedidos ao cliente", v: s.audit.filter((e) => e.tipo === "Pedido").length, step: 26 },
  ];
  const byStatus = PROCESS_STATUSES.slice(0, 12).map((st, i) => ({
    st: st.replace("Documentos ", "Doc. "),
    n: [1, 1, 0, 1, 1, 0, 0, 0, 0, 1, 0, 0][i]!,
  }));
  const bySector = [
    { name: "Indústria alimentar", value: 1 },
    { name: "Logística", value: cliente ? 0 : 1 },
    { name: "Agro-processamento", value: cliente ? 0 : 1 },
    { name: "Retalho", value: cliente ? 0 : 1 },
  ].filter((x) => x.value);
  const bySize = [
    { d: "Micro", n: 0 },
    { d: "Pequena", n: cliente ? 0 : 1 },
    { d: "Média", n: cliente ? 1 : 2 },
    { d: "Grande", n: cliente ? 0 : 1 },
  ];
  const tasks = [
    { t: "Rever campos de baixa confiança", step: 6, who: "Operador", prazo: "Hoje" },
    { t: "Esclarecer conta 68.8", step: 7, who: "Analista", prazo: "Amanhã" },
    { t: "Justificar diferença de segmentos", step: 8, who: "Analista", prazo: "2 dias" },
    { t: "Confirmar peer group", step: 13, who: "Especialista setorial", prazo: "3 dias" },
    { t: "Emitir pareceres do comité", step: 31, who: "Comité", prazo: "5 dias" },
  ];
  return (
    <Screen
      n={2}
      primary={{ label: "Novo processo de análise", icon: FilePlus2, onClick: () => go(3) }}
      secondary={{ label: "Ver tarefas pendentes", onClick: () => setTask(tasks[0]!.t) }}
      aside={
        <>
          <Card title="Alertas">
            <ul className="space-y-2 text-[12.5px]">
              <li className="flex gap-2">
                <AlertTriangle
                  size={14}
                  className="mt-0.5 flex-none text-[var(--afi-amber)]"
                  aria-hidden
                />{" "}
                DSO subiu de 47 para 71 dias (2023→2025). Hipóteses por confirmar.
              </li>
              <li className="flex gap-2">
                <AlertTriangle
                  size={14}
                  className="mt-0.5 flex-none text-[var(--afi-red)]"
                  aria-hidden
                />{" "}
                Caixa projetada abaixo do mínimo em 2027 (cenário base).
              </li>
              <li className="flex gap-2">
                <AlertTriangle
                  size={14}
                  className="mt-0.5 flex-none text-[var(--afi-amber)]"
                  aria-hidden
                />{" "}
                Contas 2023 não auditadas (documento digitalizado).
              </li>
            </ul>
          </Card>
          <Card title="Atividade recente">
            <AuditTimeline events={s.audit.slice(0, 5)} empty="Sem atividade nesta sessão." />
          </Card>
        </>
      }
    >
      {cliente ? (
        <Banner kind="info">
          Perfil Cliente: apenas os seus processos são visíveis. Dados de outras empresas estão
          ocultos.
        </Banner>
      ) : null}
      <Grid cols={4}>
        {cards.map((c) => (
          <MetricCard
            key={c.l}
            label={c.l}
            value={n0(c.v)}
            onClick={() => go(c.step)}
            sub="Abrir →"
          />
        ))}
      </Grid>
      <Grid cols={3}>
        <Card title="Processos por estado">
          <div
            className="h-[200px]"
            role="img"
            aria-label="Gráfico de barras: número de processos por estado"
          >
            <ResponsiveContainer>
              <BarChart data={byStatus} layout="vertical" margin={{ left: 10 }}>
                <XAxis type="number" allowDecimals={false} {...axis} />
                <YAxis type="category" dataKey="st" width={120} {...axis} />
                <RTooltip {...tooltipStyle} />
                <Bar
                  isAnimationActive={false}
                  dataKey="n"
                  name="Processos"
                  fill={CHART.blue}
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card title="Processos por setor">
          <div className="h-[200px]" role="img" aria-label="Gráfico circular: processos por setor">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  isAnimationActive={false}
                  data={bySector}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={2}
                >
                  {bySector.map((_, i) => (
                    <Cell key={i} fill={[CHART.blue, CHART.violet, CHART.green, CHART.amber][i]} />
                  ))}
                </Pie>
                <RTooltip {...tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-1 flex flex-wrap gap-x-3 text-[11.5px] text-[var(--afi-muted)]">
            {bySector.map((x, i) => (
              <li key={x.name} className="inline-flex items-center gap-1">
                <span
                  aria-hidden
                  className="h-2 w-2 rounded-full"
                  style={{ background: [CHART.blue, CHART.violet, CHART.green, CHART.amber][i] }}
                />
                {x.name} ({x.value})
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Processos por dimensão">
          <div
            className="h-[200px]"
            role="img"
            aria-label="Gráfico de barras: processos por dimensão"
          >
            <ResponsiveContainer>
              <BarChart data={bySize}>
                <CartesianGrid stroke="rgba(148,163,184,.1)" vertical={false} />
                <XAxis dataKey="d" {...axis} />
                <YAxis allowDecimals={false} {...axis} />
                <RTooltip {...tooltipStyle} />
                <Bar
                  isAnimationActive={false}
                  dataKey="n"
                  name="Processos"
                  fill={CHART.violet}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </Grid>
      <Card title="Carteira de processos">
        <DataTable
          caption="Carteira de processos"
          rowKey={(r) => r.id}
          rows={portfolio}
          onRow={() => go(3)}
          cols={[
            { h: "Processo", r: (r) => r.id },
            { h: "Empresa", r: (r) => r.empresa },
            { h: "Setor", r: (r) => r.setor },
            { h: "Dimensão", r: (r) => r.dimensao },
            { h: "Estado", r: (r) => <Badge tone="blue">{r.estado}</Badge> },
          ]}
        />
      </Card>
      <Card title="Lista de tarefas">
        <DataTable
          caption="Tarefas"
          rowKey={(r) => r.t}
          rows={tasks}
          onRow={(r) => setTask(r.t)}
          cols={[
            { h: "Tarefa", r: (r) => r.t },
            { h: "Passo", r: (r) => String(r.step).padStart(2, "0"), num: true },
            { h: "Responsável", r: (r) => r.who },
            { h: "Prazo", r: (r) => r.prazo },
          ]}
        />
      </Card>
      <Drawer open={!!task} onOpenChange={(o) => !o && setTask(null)} title="Tarefa pendente">
        {(() => {
          const t = tasks.find((x) => x.t === task);
          if (!t) return null;
          return (
            <>
              <Kv k="Tarefa" v={t.t} />
              <Kv k="Passo" v={t.step} />
              <Kv k="Responsável" v={t.who} />
              <Kv k="Prazo" v={t.prazo} />
              <Btn variant="primary" onClick={() => go(t.step)}>
                Abrir passo {t.step}
              </Btn>
            </>
          );
        })()}
      </Drawer>
    </Screen>
  );
}

/* ------------------------------------------------------ 03 NOVO PROCESSO */
const GOALS: AnalysisGoal[] = [
  "Diagnóstico",
  "Risco",
  "Financiamento",
  "Crowdfunding",
  "Valuation",
  "Reestruturação",
  "Investimento",
  "Monitorização",
];
export function S03() {
  const { s, act } = useHub();
  const go = useGo();
  const { ro } = useScreen();
  const [mode, setMode] = useState<"existente" | "nova">("existente");
  const [f, setF] = useState({
    ...s.company,
    objetivos: s.process.objetivos.length ? s.process.objetivos : ["Diagnóstico", "Crowdfunding"],
  });
  const [tried, setTried] = useState(false);
  const errs = {
    nomeLegal: !f.nomeLegal.trim() && "Indique o nome legal.",
    pais: !f.pais.trim() && "Indique o país.",
    nuit: !f.nuit.trim() && "Indique o identificador fiscal.",
    moeda: !/^[A-Z]{3}$/.test(f.moeda) && "Use um código ISO de 3 letras (ex.: MZN).",
    setor: !f.setor.trim() && "Indique o setor.",
    receita: f.receita < 0 && "A receita não pode ser negativa.",
    ativos: f.ativos < 0 && "Os ativos não podem ser negativos.",
    objetivos: f.objetivos.length === 0 && "Escolha pelo menos um objetivo.",
  };
  const valid = Object.values(errs).every((e) => !e);
  const set = (k2: keyof typeof f, v: string | number) => setF((o) => ({ ...o, [k2]: v }));
  const save = () => {
    setTried(true);
    if (!valid) return;
    const { objetivos, ...company } = f;
    const id = s.process.id ?? "AFI-2026-0007";
    act(
      { company, process: { ...s.process, id, status: "Rascunho", objetivos } },
      {
        tipo: "Criação",
        oQue: `Processo ${id} criado`,
        novo: `Estado: Rascunho · Objetivos: ${objetivos.join(", ")}`,
        fonte: "Formulário do operador",
      },
    );
    go(4);
  };
  const txt = (
    key:
      | "nomeLegal"
      | "nomeComercial"
      | "pais"
      | "jurisdicao"
      | "nuit"
      | "moeda"
      | "anoFiscal"
      | "setor"
      | "subsetor",
    label: string,
    req?: boolean,
  ) => (
    <Field
      label={label}
      required={req}
      error={tried && (errs as Record<string, string | false>)[key]}
    >
      {(a) => (
        <Input {...a} disabled={ro} value={f[key]} onChange={(e) => set(key, e.target.value)} />
      )}
    </Field>
  );
  const num = (key: "empregados" | "receita" | "ativos", label: string, hint?: string) => (
    <Field label={label} hint={hint} error={tried && (errs as Record<string, string | false>)[key]}>
      {(a) => (
        <Input
          {...a}
          disabled={ro}
          type="number"
          inputMode="numeric"
          value={f[key]}
          onChange={(e) => set(key, Number(e.target.value))}
        />
      )}
    </Field>
  );
  return (
    <Screen
      n={3}
      primary={{ label: "Guardar e continuar", icon: Save, onClick: save }}
      secondary={{
        label: "Limpar formulário",
        onClick: () =>
          setF({ ...f, nomeLegal: "", nomeComercial: "", nuit: "", setor: "", objetivos: [] }),
      }}
      aside={
        <Card title="Resultado ao guardar">
          <Kv k="Identificador" v={s.process.id ?? "AFI-2026-0007 (a criar)"} />
          <Kv k="Estado inicial" v="Rascunho" />
          <Kv k="Versão" v={`v0.${s.process.versao}`} />
          <p className="mt-2 text-[12px] text-[var(--afi-dim)]">
            Empresa fictícia pré-preenchida para a demonstração.
          </p>
        </Card>
      }
    >
      {tried && !valid ? (
        <Banner kind="error">Corrija os campos assinalados antes de guardar.</Banner>
      ) : null}
      <Card title="Empresa">
        <div role="radiogroup" aria-label="Empresa existente ou nova" className="mb-3 flex gap-2">
          {(["existente", "nova"] as const).map((m) => (
            <Btn
              key={m}
              role="radio"
              aria-checked={mode === m}
              variant={mode === m ? "primary" : "default"}
              onClick={() => setMode(m)}
            >
              {m === "existente" ? "Empresa existente" : "Nova empresa"}
            </Btn>
          ))}
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {txt("nomeLegal", "Nome legal", true)}
          {txt("nomeComercial", "Nome comercial")}
          {txt("pais", "País", true)}
          {txt("jurisdicao", "Jurisdição")}
          {txt("nuit", "Identificador fiscal (NUIT)", true)}
          {txt("moeda", "Moeda funcional", true)}
          {txt("anoFiscal", "Ano fiscal")}
          {txt("setor", "Setor", true)}
          {txt("subsetor", "Subsetor")}
          {num("empregados", "Empregados")}
          {num("receita", "Receita (k MZN)", "Milhares de MZN, último ano")}
          {num("ativos", "Ativos (k MZN)", "Milhares de MZN, último ano")}
        </div>
      </Card>
      <Card title="Objetivo da análise">
        <fieldset>
          <legend className="sr-only">Objetivos</legend>
          <div className="flex flex-wrap gap-2">
            {GOALS.map((g) => {
              const on = f.objetivos.includes(g);
              return (
                <label
                  key={g}
                  className={`afi-btn cursor-pointer ${on ? "border-[var(--afi-blue)] bg-[rgba(96,165,250,.12)]" : ""}`}
                >
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={on}
                    disabled={ro}
                    onChange={() =>
                      setF((o) => ({
                        ...o,
                        objetivos: on ? o.objetivos.filter((x) => x !== g) : [...o.objetivos, g],
                      }))
                    }
                  />
                  {on ? <CheckCircle2 size={14} aria-hidden /> : null}
                  {g}
                </label>
              );
            })}
          </div>
          {tried && errs.objetivos ? <p className="afi-err">{errs.objetivos}</p> : null}
        </fieldset>
      </Card>
    </Screen>
  );
}

/* ------------------------------------------------------------ 04 UPLOAD */
const CATEGORIES: DocCategory[] = [
  "Financeiros",
  "Fiscais",
  "Comerciais",
  "Operacionais",
  "Jurídicos",
  "Societários",
  "Mercado",
  "Projeções",
];
const EXT: Record<string, SourceDocument["formato"]> = {
  pdf: "PDF",
  xlsx: "XLSX",
  xls: "XLS",
  csv: "CSV",
  docx: "DOCX",
  png: "PNG",
  jpg: "JPG",
  jpeg: "JPG",
  zip: "ZIP",
};

export function S04() {
  const { s, act } = useHub();
  const { ro } = useScreen();
  const input = useRef<HTMLInputElement>(null);
  const replaceInput = useRef<HTMLInputElement>(null);
  const [replaceId, setReplaceId] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);
  const [progress, setProgress] = useState<Record<string, number>>({});
  const [rejected, setRejected] = useState<string[]>([]);
  const [del, setDel] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const addFiles = (files: FileList | null) => {
    if (!files) return;
    const bad: string[] = [];
    const added: SourceDocument[] = [];
    Array.from(files).forEach((file, i) => {
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
      if (!EXT[ext]) return bad.push(`${file.name}: formato não suportado`);
      if (file.size > 50 * 1024 * 1024) return bad.push(`${file.name}: excede 50 MB`);
      added.push({
        id: `U${Date.now()}${i}`,
        nome: file.name,
        formato: EXT[ext]!,
        categoria: "Financeiros",
        periodo: "2025",
        moeda: "MZN",
        auditado: false,
        entidade: COMPANY.nomeComercial,
        notas: ext === "zip" ? "ZIP: verificação de segurança pendente" : "",
        tamanhoKb: Math.round(file.size / 1024),
        estado: "Em fila",
        etapa: 0,
        confianca: 0.9,
        paginas: 1,
      });
    });
    setRejected(bad);
    if (added.length) {
      act((st) => ({ docs: [...st.docs, ...added], processed: false }), {
        tipo: "Upload",
        oQue: `${added.length} ficheiro(s) carregado(s)`,
        novo: added.map((d) => d.nome).join(", "),
      });
      animate(added.map((d) => d.id));
    }
  };
  const loadDemo = () => {
    const demo = DOCUMENTS.map((d) => ({ ...d, estado: "Em fila" as const, etapa: 0 }));
    act(
      { docs: demo, processed: false },
      {
        tipo: "Upload",
        oQue: "10 documentos de demonstração carregados",
        fonte: "Dados de demonstração",
      },
    );
    animate(demo.map((d) => d.id));
  };
  const animate = (ids: string[]) => {
    let p = 0;
    const t = setInterval(() => {
      p += 20;
      setProgress((o) => ({
        ...o,
        ...Object.fromEntries(ids.map((id) => [id, Math.min(100, p)])),
      }));
      if (p >= 100) clearInterval(t);
    }, 120);
  };
  const update = (id: string, patch: Partial<SourceDocument>) =>
    act((st) => ({ docs: st.docs.map((d) => (d.id === id ? { ...d, ...patch } : d)) }));
  const fin = s.docs.some((d) => d.categoria === "Financeiros");

  return (
    <Screen
      n={4}
      primary={{
        label: "Concluir submissão",
        icon: Send,
        disabled: !fin,
        disabledReason: "Carregue pelo menos um documento financeiro.",
        onClick: () => {
          setSubmitted(true);
          act(
            {},
            { tipo: "Aprovação", oQue: `Submissão concluída (${s.docs.length} documentos)` },
            true,
          );
        },
        confirm: {
          title: "Concluir submissão?",
          description:
            "Os documentos seguem para processamento. Pode substituir ficheiros depois, com registo na auditoria.",
        },
      }}
      secondary={{
        label: "Carregar documentos",
        icon: Upload,
        onClick: () => input.current?.click(),
      }}
      extra={
        <Btn onClick={loadDemo} disabled={ro}>
          Usar documentos de demonstração
        </Btn>
      }
      aside={
        <Card title="Checklist documental">
          {CATEGORIES.map((c) => {
            const n = s.docs.filter((d) => d.categoria === c).length;
            return (
              <Kv
                key={c}
                k={c}
                v={n ? <Badge tone="green">{n}</Badge> : <Badge tone="gray">0</Badge>}
              />
            );
          })}
          <p className="mt-2 text-[12px] text-[var(--afi-dim)]">
            Obrigatório: pelo menos um documento financeiro.
          </p>
        </Card>
      }
    >
      {submitted ? (
        <Banner kind="ok">Submissão concluída. Avance para o processamento.</Banner>
      ) : null}
      {rejected.length ? (
        <Banner kind="error">
          Ficheiros rejeitados:
          <ul className="list-disc pl-5">
            {rejected.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </Banner>
      ) : null}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          if (!ro) addFiles(e.dataTransfer.files);
        }}
        className={`grid place-items-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors duration-200 ${drag ? "border-[var(--afi-blue)] bg-[rgba(96,165,250,.08)]" : "border-[var(--afi-line2)]"}`}
      >
        <Upload size={28} aria-hidden className="text-[var(--afi-blue)]" />
        <p className="mt-2 font-semibold">Arraste ficheiros para aqui</p>
        <p className="text-[12.5px] text-[var(--afi-muted)]">
          PDF nativo ou digitalizado, XLSX, XLS, CSV, DOCX, PNG, JPG, ZIP (verificação de
          segurança). Máx. 50 MB por ficheiro.
        </p>
        <Btn className="mt-3" disabled={ro} onClick={() => input.current?.click()}>
          Selecionar ficheiros
        </Btn>
        <input
          ref={input}
          type="file"
          multiple
          className="sr-only"
          aria-label="Selecionar ficheiros"
          onChange={(e) => addFiles(e.target.files)}
        />
        <input
          ref={replaceInput}
          type="file"
          className="sr-only"
          aria-label="Substituir ficheiro"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f && replaceId) {
              update(replaceId, {
                nome: f.name,
                tamanhoKb: Math.round(f.size / 1024),
                estado: "Em fila",
                etapa: 0,
              });
              act({}, { tipo: "Upload", oQue: "Ficheiro substituído", novo: f.name });
            }
          }}
        />
      </div>
      {s.docs.length === 0 ? (
        <EmptyState
          title="Nenhum documento carregado"
          text="Carregue os relatórios de contas, balancetes, mapas de dívida e restantes documentos de suporte."
          action={<Btn onClick={loadDemo}>Usar documentos de demonstração</Btn>}
        />
      ) : (
        <DataTable
          caption="Documentos carregados"
          rowKey={(d) => d.id}
          rows={s.docs}
          cols={[
            {
              h: "Ficheiro",
              r: (d) => (
                <div className="min-w-[180px]">
                  <div className="font-medium">{d.nome}</div>
                  <div className="text-[11px] text-[var(--afi-dim)]">
                    {d.formato} · {n0(d.tamanhoKb)} KB
                  </div>
                  <div
                    className="mt-1 h-1 rounded bg-[rgba(148,163,184,.15)]"
                    role="progressbar"
                    aria-label={`Progresso de ${d.nome}`}
                    aria-valuenow={progress[d.id] ?? 100}
                  >
                    <div
                      className="h-1 rounded bg-[var(--afi-blue)] transition-all duration-200"
                      style={{ width: `${progress[d.id] ?? 100}%` }}
                    />
                  </div>
                </div>
              ),
            },
            {
              h: "Categoria",
              r: (d) => (
                <Select
                  aria-label={`Categoria de ${d.nome}`}
                  disabled={ro}
                  value={d.categoria}
                  onChange={(e) => update(d.id, { categoria: e.target.value as DocCategory })}
                  options={CATEGORIES}
                />
              ),
            },
            {
              h: "Período",
              r: (d) => (
                <Input
                  aria-label={`Período de ${d.nome}`}
                  disabled={ro}
                  className="!w-[96px]"
                  value={d.periodo}
                  onChange={(e) => update(d.id, { periodo: e.target.value })}
                />
              ),
            },
            {
              h: "Moeda",
              r: (d) => (
                <Input
                  aria-label={`Moeda de ${d.nome}`}
                  disabled={ro}
                  className="!w-[64px]"
                  value={d.moeda}
                  onChange={(e) => update(d.id, { moeda: e.target.value.toUpperCase() })}
                />
              ),
            },
            {
              h: "Auditado",
              r: (d) => (
                <input
                  type="checkbox"
                  aria-label={`${d.nome} auditado`}
                  disabled={ro}
                  checked={d.auditado}
                  onChange={(e) => update(d.id, { auditado: e.target.checked })}
                />
              ),
            },
            {
              h: "Entidade",
              r: (d) => (
                <Input
                  aria-label={`Entidade de ${d.nome}`}
                  disabled={ro}
                  className="!w-[120px]"
                  value={d.entidade}
                  onChange={(e) => update(d.id, { entidade: e.target.value })}
                />
              ),
            },
            {
              h: "Notas",
              r: (d) => (
                <Input
                  aria-label={`Notas de ${d.nome}`}
                  disabled={ro}
                  className="!w-[150px]"
                  value={d.notas}
                  onChange={(e) => update(d.id, { notas: e.target.value })}
                />
              ),
            },
            {
              h: "Ações",
              r: (d) => (
                <div className="flex gap-1">
                  <Btn
                    size="sm"
                    icon={Repeat}
                    disabled={ro}
                    aria-label={`Substituir ${d.nome}`}
                    onClick={() => {
                      setReplaceId(d.id);
                      replaceInput.current?.click();
                    }}
                  />
                  <Btn
                    size="sm"
                    variant="danger"
                    icon={Trash2}
                    disabled={ro}
                    aria-label={`Remover ${d.nome}`}
                    onClick={() => setDel(d.id)}
                  />
                </div>
              ),
            },
          ]}
        />
      )}
      <ConfirmModal
        open={!!del}
        onOpenChange={(o) => !o && setDel(null)}
        title="Confirmar exclusão"
        description={`Remover «${s.docs.find((d) => d.id === del)?.nome}»? A remoção fica registada na auditoria.`}
        confirmLabel="Remover"
        danger
        requireReason
        onConfirm={(r) => {
          const d = s.docs.find((x) => x.id === del);
          act((st) => ({ docs: st.docs.filter((x) => x.id !== del) }), {
            tipo: "Edição",
            oQue: "Documento removido",
            anterior: d?.nome,
            motivo: r,
          });
          setDel(null);
        }}
      />
    </Screen>
  );
}

/* ------------------------------------------------------- 05 PROCESSING */
const DOC_TONE: Record<SourceDocument["estado"], "green" | "amber" | "red" | "gray" | "violet"> = {
  "Em fila": "gray",
  Processado: "green",
  "Baixa confiança": "amber",
  Ilegível: "red",
  Duplicado: "violet",
  "Requer revisão": "amber",
  Falha: "red",
};
export function S05() {
  const { s, act } = useHub();
  const { ro } = useScreen();
  const go = useGo();
  const [running, setRunning] = useState(false);
  const [open, setOpen] = useState<SourceDocument | null>(null);
  const target = (d: SourceDocument) =>
    DOCUMENTS.find((x) => x.id === d.id) ?? { ...d, estado: "Processado" as const, etapa: 10 };

  const run = (ids?: string[]) => {
    setRunning(true);
    let tick = 0;
    const t = setInterval(() => {
      tick++;
      act((st) => ({
        docs: st.docs.map((d) => {
          if (ids && !ids.includes(d.id)) return d;
          const tg = target(d);
          const etapa = Math.min(tg.etapa, tick);
          return {
            ...d,
            etapa,
            estado: etapa >= tg.etapa ? tg.estado : "Em fila",
            confianca: tg.confianca,
          };
        }),
      }));
      if (tick >= 10) {
        clearInterval(t);
        setRunning(false);
        act(
          { processed: true },
          {
            tipo: "Cálculo",
            oQue: ids ? "Documento reprocessado" : "Processamento documental executado (simulado)",
            fonte: "Pipeline simulado",
          },
        );
      }
    }, 140);
  };
  useEffect(() => () => undefined, []);
  const counts = Object.entries(
    s.docs.reduce<Record<string, number>>(
      (a, d) => ({ ...a, [d.estado]: (a[d.estado] ?? 0) + 1 }),
      {},
    ),
  );

  return (
    <Screen
      n={5}
      primary={{
        label: running ? "A processar…" : "Executar processamento",
        icon: Play,
        onClick: () => run(),
        disabled: running || !s.docs.length,
        disabledReason: "Sem documentos",
      }}
      secondary={{
        label: "Enviar para revisão",
        icon: FileSearch,
        onClick: () => go(6),
        disabled: !s.processed,
        disabledReason: "Execute o processamento primeiro",
      }}
      confidence={
        s.docs.length ? s.docs.reduce((a, d) => a + d.confianca, 0) / s.docs.length : undefined
      }
      aside={
        <Card title="Resumo">
          {counts.length ? (
            counts.map(([k2, v]) => <Kv key={k2} k={k2} v={v} />)
          ) : (
            <p className="text-[12.5px] text-[var(--afi-muted)]">Sem documentos.</p>
          )}
          <p className="mt-2 text-[12px] text-[var(--afi-dim)]">
            OCR, classificação e extração reais são integração futura. Aqui o pipeline é simulado.
          </p>
        </Card>
      }
    >
      {!s.docs.length ? (
        <EmptyState
          title="Sem documentos para processar"
          text="Carregue documentos no passo 04."
          action={<Btn onClick={() => go(4)}>Ir para upload</Btn>}
        />
      ) : (
        <DataTable
          caption="Pipeline por documento"
          rowKey={(d) => d.id}
          rows={s.docs}
          cols={[
            { h: "Documento", r: (d) => <span className="font-medium">{d.nome}</span> },
            {
              h: "Pipeline",
              r: (d) => (
                <ol className="flex items-center gap-1" aria-label={`Etapa ${d.etapa} de 10`}>
                  {PIPELINE.map((p, i) => (
                    <li key={p} title={p}>
                      <span
                        className="block h-2.5 w-2.5 rounded-full transition-colors duration-200"
                        style={{
                          background:
                            i < d.etapa
                              ? d.estado === "Ilegível" || d.estado === "Falha"
                                ? CHART.red
                                : CHART.green
                              : "rgba(148,163,184,.25)",
                        }}
                      />
                      <span className="sr-only">
                        {p}: {i < d.etapa ? "concluído" : "pendente"}
                      </span>
                    </li>
                  ))}
                </ol>
              ),
            },
            { h: "Etapa", r: (d) => (d.etapa >= 10 ? "Conclusão" : (PIPELINE[d.etapa] ?? "—")) },
            { h: "Estado", r: (d) => <Badge tone={DOC_TONE[d.estado]}>{d.estado}</Badge> },
            { h: "Confiança", r: (d) => (d.etapa ? <ConfidenceBadge value={d.confianca} /> : "—") },
            {
              h: "Ações",
              r: (d) => (
                <div className="flex gap-1">
                  <Btn
                    size="sm"
                    icon={RefreshCw}
                    disabled={ro || running}
                    aria-label={`Reprocessar ${d.nome}`}
                    onClick={() => run([d.id])}
                  />
                  <Btn
                    size="sm"
                    icon={Eye}
                    aria-label={`Abrir ${d.nome}`}
                    onClick={() => setOpen(d)}
                  />
                </div>
              ),
            },
          ]}
        />
      )}
      <Card title="Legenda do pipeline">
        <div className="flex flex-wrap gap-2 text-[12px] text-[var(--afi-muted)]">
          {PIPELINE.map((p, i) => (
            <span key={p}>
              {i + 1}. {p}
            </span>
          ))}
        </div>
      </Card>
      <Drawer open={!!open} onOpenChange={(o) => !o && setOpen(null)} title={open?.nome ?? ""}>
        {open ? (
          <>
            <Kv k="Formato" v={open.formato} />
            <Kv k="Categoria" v={open.categoria} />
            <Kv k="Período" v={open.periodo} />
            <Kv k="Moeda / unidade" v={`${open.moeda} · milhares`} />
            <Kv k="Páginas" v={open.paginas} />
            <Kv k="Auditado" v={open.auditado ? "Sim" : "Não"} />
            <Kv k="Estado" v={open.estado} />
            {open.estado === "Duplicado" ? (
              <Banner kind="warn">
                Duplicado de D01 (mesmo conteúdo). Não segue para extração.
              </Banner>
            ) : null}
            {open.estado === "Ilegível" ? (
              <Banner kind="error">
                Imagem ilegível. Peça ao cliente uma nova fotografia ou digitalização.
              </Banner>
            ) : null}
            {open.estado === "Baixa confiança" ? (
              <Banner kind="warn">
                OCR com baixa confiança. Revisão humana obrigatória no passo 06.
              </Banner>
            ) : null}
          </>
        ) : null}
      </Drawer>
    </Screen>
  );
}

/* ------------------------------------------------ 06 EXTRACTION REVIEW */
export function S06() {
  const { s, act } = useHub();
  const { ro } = useScreen();
  const [sel, setSel] = useState<string>("X8");
  const [page, setPage] = useState(12);
  const [zoom, setZoom] = useState(1);
  const [edit, setEdit] = useState<ExtractedField | null>(null);
  const [val, setVal] = useState("");
  const [comment, setComment] = useState("");
  const field = s.fields.find((f) => f.id === sel)!;
  const pageFields = s.fields.filter((f) => f.pagina === page);
  const pend = s.fields.filter((f) => f.confianca < 0.75 && f.estado === "Por rever").length;
  const setField = (
    id: string,
    patch: Partial<ExtractedField>,
    audit?: Parameters<typeof act>[1],
  ) =>
    act(
      (st) => ({
        fields: st.fields.map((f) => (f.id === id ? { ...f, ...patch } : f)),
        extractionConfirmed: false,
      }),
      audit,
    );

  return (
    <Screen
      n={6}
      confidence={s.fields.reduce((a, f) => a + f.confianca, 0) / s.fields.length}
      source={`D01 · Relatório de contas 2025 · página ${page}`}
      primary={{
        label: "Confirmar extração",
        icon: CheckCircle2,
        disabled: pend > 0,
        disabledReason: `${pend} campo(s) de baixa confiança por rever`,
        onClick: () =>
          act(
            { extractionConfirmed: true },
            { tipo: "Aprovação", oQue: "Extração confirmada", novo: `${s.fields.length} campos` },
            true,
          ),
        confirm: {
          title: "Aprovar dados extraídos?",
          description:
            "A extração confirmada passa ao mapeamento de contas. Fica registada a versão.",
        },
      }}
      secondary={{
        label: "Confirmar todos os campos de alta confiança",
        onClick: () =>
          act(
            (st) => ({
              fields: st.fields.map((f) =>
                f.confianca >= 0.9 && f.estado === "Por rever" ? { ...f, estado: "Confirmado" } : f,
              ),
            }),
            { tipo: "Edição", oQue: "Campos de alta confiança confirmados em lote" },
          ),
      }}
    >
      {s.extractionConfirmed ? (
        <Banner kind="ok">Extração confirmada.</Banner>
      ) : pend ? (
        <Banner kind="warn">
          {pend} campo(s) com confiança inferior a 75% exigem revisão humana.
        </Banner>
      ) : null}
      <div className="grid gap-4 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_300px] xl:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <Card
          title="Documento original"
          actions={
            <>
              <Btn
                size="sm"
                aria-label="Página anterior"
                disabled={page <= 12}
                onClick={() => setPage((p) => p - 1)}
              >
                ‹
              </Btn>
              <span className="num text-[12px]">p. {page}/42</span>
              <Btn
                size="sm"
                aria-label="Página seguinte"
                disabled={page >= 13}
                onClick={() => setPage((p) => p + 1)}
              >
                ›
              </Btn>
              <Btn
                size="sm"
                icon={ZoomOut}
                aria-label="Reduzir"
                onClick={() => setZoom((z) => Math.max(0.8, z - 0.2))}
              />
              <Btn
                size="sm"
                icon={ZoomIn}
                aria-label="Ampliar"
                onClick={() => setZoom((z) => Math.min(1.6, z + 0.2))}
              />
            </>
          }
        >
          <div className="overflow-auto rounded-lg bg-[#e8e6df]" style={{ height: 420 }}>
            <div
              className="relative origin-top-left p-6 text-[#1f2937]"
              style={{ transform: `scale(${zoom})`, width: `${100 / zoom}%` }}
            >
              <div className="text-[11px] uppercase tracking-wide text-[#6b7280]">
                Matola Industrial Foods, Lda. — Relatório e contas 2025 (fictício)
              </div>
              <div className="mt-1 text-[14px] font-bold">
                {page === 12 ? "Demonstração dos resultados" : "Balanço (extrato)"}
              </div>
              <div className="relative mt-4 space-y-2 text-[12px]">
                {pageFields.map((f) => (
                  <div
                    key={f.id}
                    className={`flex justify-between rounded px-1 ${f.id === sel ? "outline outline-2 outline-[#2563eb] bg-[rgba(37,99,235,.12)]" : ""}`}
                  >
                    <span>{f.linha}</span>
                    <span className="font-mono">{n0(f.valorOriginal)}</span>
                  </div>
                ))}
                <div className="pt-6 text-[10px] text-[#9ca3af]">
                  Valores em milhares de meticais. Documento de demonstração.
                </div>
              </div>
            </div>
          </div>
        </Card>
        <Card title="Tabela extraída">
          <DataTable
            caption="Campos extraídos"
            rowKey={(f) => f.id}
            rows={s.fields}
            selected={sel}
            onRow={(f) => {
              setSel(f.id);
              setPage(f.pagina);
            }}
            rowClass={(f) =>
              f.confianca < 0.75 && f.estado === "Por rever"
                ? "bg-[rgba(248,113,113,.06)]"
                : undefined
            }
            cols={[
              { h: "Linha", r: (f) => f.linha },
              { h: "p.", r: (f) => f.pagina, num: true },
              { h: "Valor (k MZN)", r: (f) => k(f.valor), num: true },
              { h: "Confiança", r: (f) => <ConfidenceBadge value={f.confianca} /> },
              {
                h: "Estado",
                r: (f) => (
                  <Badge
                    tone={
                      f.estado === "Confirmado" || f.estado === "Editado"
                        ? "green"
                        : f.estado === "Incorreto"
                          ? "red"
                          : "gray"
                    }
                  >
                    {f.estado}
                  </Badge>
                ),
              },
              {
                h: "Ações",
                r: (f) => (
                  <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                    <Btn
                      size="sm"
                      disabled={ro}
                      onClick={() =>
                        setField(
                          f.id,
                          { estado: "Confirmado" },
                          {
                            tipo: "Aprovação",
                            oQue: `Campo confirmado: ${f.linha}`,
                            novo: k(f.valor),
                          },
                        )
                      }
                    >
                      Confirmar
                    </Btn>
                    <Btn
                      size="sm"
                      disabled={ro}
                      onClick={() => {
                        setEdit(f);
                        setVal(String(f.valor));
                        setComment(f.comentario ?? "");
                      }}
                    >
                      Editar
                    </Btn>
                    <Btn
                      size="sm"
                      variant="danger"
                      disabled={ro}
                      onClick={() =>
                        setField(
                          f.id,
                          { estado: "Incorreto" },
                          { tipo: "Edição", oQue: `Campo marcado como incorreto: ${f.linha}` },
                        )
                      }
                    >
                      Incorreto
                    </Btn>
                  </div>
                ),
              },
            ]}
          />
        </Card>
        <Card title="Confiança e observações" className="xl:col-span-2 2xl:col-span-1">
          <Kv k="Campo" v={field.linha} />
          <Kv
            k="Localização"
            v={`D01 · p. ${field.pagina} · caixa ${field.bbox.map((b) => b.toFixed(2)).join(", ")}`}
          />
          <Kv k="Valor lido (OCR)" v={`${k(field.valorOriginal)} k MZN`} />
          <Kv k="Valor atual" v={`${k(field.valor)} k MZN`} />
          <Kv k="Confiança" v={<ConfidenceBadge value={field.confianca} />} />
          {field.comentario ? <Banner kind="warn">{field.comentario}</Banner> : null}
          {field.id === "X8" && field.valor === 11_800 ? (
            <p className="mt-2 text-[12px] text-[var(--afi-muted)]">
              Hipótese: falta uma casa decimal. O balancete (D04) indica 118 000 k MZN. Confirme ou
              corrija com justificação.
            </p>
          ) : null}
        </Card>
      </div>
      <Modal
        open={!!edit}
        onOpenChange={(o) => !o && setEdit(null)}
        title="Justificar ajuste"
        description={edit ? `${edit.linha} · valor lido ${k(edit.valorOriginal)} k MZN` : undefined}
        footer={
          <>
            <Btn onClick={() => setEdit(null)}>Cancelar</Btn>
            <Btn
              variant="primary"
              disabled={comment.trim().length < 10 || !Number.isFinite(Number(val))}
              onClick={() => {
                if (!edit) return;
                setField(
                  edit.id,
                  { valor: Number(val), estado: "Editado", comentario: comment },
                  {
                    tipo: "Edição",
                    oQue: `Célula editada: ${edit.linha}`,
                    anterior: k(edit.valor),
                    novo: k(Number(val)),
                    motivo: comment,
                    fonte: "D04 balancete",
                  },
                );
                setEdit(null);
              }}
            >
              Guardar alteração
            </Btn>
          </>
        }
      >
        <Field label="Novo valor (k MZN)" required>
          {(a) => (
            <Input {...a} type="number" value={val} onChange={(e) => setVal(e.target.value)} />
          )}
        </Field>
        <Field
          label="Justificação / comentário"
          required
          hint="Mínimo 10 caracteres. Fica no audit trail."
        >
          {(a) => <Textarea {...a} value={comment} onChange={(e) => setComment(e.target.value)} />}
        </Field>
      </Modal>
    </Screen>
  );
}

/* ---------------------------------------------------- 07 ACCOUNT MAPPING */
export function S07() {
  const { s, act } = useHub();
  const { ro } = useScreen();
  const [ask, setAsk] = useState<AccountMapping | null>(null);
  const [excl, setExcl] = useState<AccountMapping | null>(null);
  const [split, setSplit] = useState<AccountMapping | null>(null);
  const [scope, setScope] = useState<NonNullable<AccountMapping["ambito"]>>("Período");
  const upd = (
    id: string,
    patch: Partial<AccountMapping>,
    oQue: string,
    extra?: { motivo?: string },
  ) =>
    act((st) => ({ mappings: st.mappings.map((m) => (m.id === id ? { ...m, ...patch } : m)) }), {
      tipo: "Edição",
      oQue,
      novo: JSON.stringify(patch),
      ...extra,
    });
  const tone = (e: AccountMapping["estado"]) =>
    e === "Mapeada"
      ? "green"
      : e === "Sugerida"
        ? "blue"
        : e === "Por esclarecer"
          ? "red"
          : e === "Não recorrente"
            ? "amber"
            : "gray";
  const pend = s.mappings.filter(
    (m) => m.estado === "Por esclarecer" || (!m.contaNormalizada && m.estado !== "Excluída"),
  ).length;

  return (
    <Screen
      n={7}
      confidence={s.mappings.reduce((a, m) => a + m.confianca, 0) / s.mappings.length}
      primary={{
        label: "Aplicar mapeamento",
        icon: CheckCircle2,
        disabled: pend > 0,
        disabledReason: `${pend} conta(s) por resolver`,
        onClick: () =>
          act(
            {},
            {
              tipo: "Aprovação",
              oQue: `Mapeamento aplicado (âmbito: ${scope})`,
              aprovacao:
                scope === "Equivalentes (aprovação)"
                  ? "Pendente de aprovação do administrador"
                  : undefined,
            },
            true,
          ),
      }}
      secondary={{
        label: "Aceitar sugestões",
        onClick: () =>
          act(
            (st) => ({
              mappings: st.mappings.map((m) =>
                m.estado === "Sugerida" ? { ...m, estado: "Mapeada" } : m,
              ),
            }),
            { tipo: "Edição", oQue: "Sugestões de mapeamento aceites" },
          ),
      }}
      aside={
        <Card title="Aplicar regra">
          <Field
            label="Âmbito da regra"
            hint="Empresas equivalentes exige aprovação do administrador."
          >
            {(a) => (
              <Select
                {...a}
                disabled={ro}
                value={scope}
                onChange={(e) => setScope(e.target.value as typeof scope)}
                options={["Período", "Empresa", "Equivalentes (aprovação)"]}
              />
            )}
          </Field>
          {scope === "Equivalentes (aprovação)" ? (
            <Banner kind="info">A regra ficará pendente de aprovação.</Banner>
          ) : null}
          <div className="mt-3">
            <Kv k="Contas" v={s.mappings.length} />
            <Kv k="Por resolver" v={pend} />
          </div>
        </Card>
      }
    >
      {pend ? (
        <Banner kind="warn">
          Há contas por esclarecer ou mapear. O avanço fica bloqueado até serem resolvidas.
        </Banner>
      ) : (
        <Banner kind="ok">Todas as contas estão resolvidas.</Banner>
      )}
      <DataTable
        caption="Mapeamento de contas"
        rowKey={(m) => m.id}
        rows={s.mappings}
        cols={[
          {
            h: "Conta original",
            r: (m) => <span className="num !text-left">{m.contaOriginal}</span>,
          },
          { h: "Descrição", r: (m) => <span className="block min-w-[200px]">{m.descricao}</span> },
          { h: "Valor (k MZN)", r: (m) => k(m.valor), num: true },
          {
            h: "Conta normalizada",
            r: (m) => (
              <Select
                aria-label={`Conta normalizada para ${m.contaOriginal}`}
                disabled={ro || m.estado === "Excluída"}
                value={m.contaNormalizada}
                onChange={(e) =>
                  upd(
                    m.id,
                    { contaNormalizada: e.target.value, estado: "Mapeada" },
                    `Conta ${m.contaOriginal} mapeada para ${e.target.value}`,
                  )
                }
                options={[{ v: "", l: "— escolher —" }, ...NORMALIZED_ACCOUNTS]}
              />
            ),
          },
          { h: "Demonstração", r: (m) => m.demonstracao },
          { h: "Natureza", r: (m) => m.natureza },
          { h: "Confiança", r: (m) => <ConfidenceBadge value={m.confianca} /> },
          { h: "Estado", r: (m) => <Badge tone={tone(m.estado)}>{m.estado}</Badge> },
          {
            h: "Ações",
            r: (m) => (
              <div className="flex flex-wrap gap-1">
                <Btn size="sm" disabled={ro} onClick={() => setSplit(m)}>
                  Dividir
                </Btn>
                <Btn
                  size="sm"
                  disabled={ro}
                  onClick={() =>
                    upd(
                      m.id,
                      { contaNormalizada: "Outros rendimentos", estado: "Mapeada" },
                      `Conta ${m.contaOriginal} agregada em Outros`,
                    )
                  }
                >
                  Agregar
                </Btn>
                <Btn
                  size="sm"
                  disabled={ro}
                  onClick={() =>
                    upd(
                      m.id,
                      { demonstracao: m.demonstracao === "DR" ? "Balanço" : "DR" },
                      `Conta ${m.contaOriginal} reclassificada`,
                    )
                  }
                >
                  Reclassificar
                </Btn>
                <Btn size="sm" disabled={ro} onClick={() => setAsk(m)}>
                  Esclarecer
                </Btn>
                <Btn
                  size="sm"
                  disabled={ro}
                  onClick={() =>
                    upd(
                      m.id,
                      {
                        estado: "Não recorrente",
                        contaNormalizada: m.contaNormalizada || "OpEx — FSE",
                      },
                      `Conta ${m.contaOriginal} marcada como não recorrente`,
                    )
                  }
                >
                  Não recorrente
                </Btn>
                <Btn size="sm" variant="danger" disabled={ro} onClick={() => setExcl(m)}>
                  Excluir
                </Btn>
              </div>
            ),
          },
        ]}
      />
      <RequestInfoModal
        open={!!ask}
        onOpenChange={(o) => !o && setAsk(null)}
        subject={ask ? `Conta ${ask.contaOriginal} — ${ask.descricao}` : ""}
      />
      <ConfirmModal
        open={!!excl}
        onOpenChange={(o) => !o && setExcl(null)}
        title="Confirmar exclusão da conta"
        description={excl ? `A conta ${excl.contaOriginal} deixa de entrar no modelo.` : undefined}
        confirmLabel="Excluir"
        danger
        requireReason
        onConfirm={(r) =>
          excl &&
          upd(
            excl.id,
            { estado: "Excluída", contaNormalizada: "" },
            `Conta ${excl.contaOriginal} excluída`,
            { motivo: r },
          )
        }
      />
      <Modal
        open={!!split}
        onOpenChange={(o) => !o && setSplit(null)}
        title="Dividir conta"
        description={split ? `${split.contaOriginal} · ${k(split.valor)} k MZN` : undefined}
        footer={
          <>
            <Btn onClick={() => setSplit(null)}>Cancelar</Btn>
            <Btn
              variant="primary"
              onClick={() => {
                if (split)
                  upd(
                    split.id,
                    { estado: "Mapeada", contaNormalizada: split.contaNormalizada || "OpEx — FSE" },
                    `Conta ${split.contaOriginal} dividida 70/30`,
                  );
                setSplit(null);
              }}
            >
              Dividir 70% / 30%
            </Btn>
          </>
        }
      >
        <p className="text-[13px] text-[var(--afi-muted)]">
          Na versão final, a divisão permite escolher contas e percentagens. Aqui demonstra o fluxo
          e o registo na auditoria.
        </p>
      </Modal>
    </Screen>
  );
}

export function RequestInfoModal({
  open,
  onOpenChange,
  subject,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  subject: string;
}) {
  const { act } = useHub();
  const [msg, setMsg] = useState("");
  const [due, setDue] = useState("5 dias úteis");
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Solicitar informação"
      description={subject}
      footer={
        <>
          <Btn onClick={() => onOpenChange(false)}>Cancelar</Btn>
          <Btn
            variant="primary"
            disabled={msg.trim().length < 10}
            onClick={() => {
              act(
                {},
                {
                  tipo: "Pedido",
                  oQue: `Pedido ao cliente: ${subject}`,
                  novo: msg,
                  motivo: `Prazo: ${due}`,
                },
              );
              setMsg("");
              onOpenChange(false);
            }}
          >
            Enviar pedido
          </Btn>
        </>
      }
    >
      <Field label="Mensagem ao cliente" required hint="Mínimo 10 caracteres.">
        {(a) => (
          <Textarea
            {...a}
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            placeholder="Ex.: Enviar detalhe da conta e documento de suporte."
          />
        )}
      </Field>
      <Field label="Prazo">
        {(a) => (
          <Select
            {...a}
            value={due}
            onChange={(e) => setDue(e.target.value)}
            options={["2 dias úteis", "5 dias úteis", "10 dias úteis"]}
          />
        )}
      </Field>
      <p className="text-[12px] text-[var(--afi-dim)]">
        O envio real ao cliente é integração futura (portal/email).
      </p>
    </Modal>
  );
}

/* ----------------------------------------------- 08 FINANCIAL VALIDATION */
const VTABS = [
  "Balanço",
  "Resultados",
  "Cash flow",
  "Balancete",
  "Períodos",
  "Intercompany",
] as const;
export function S08() {
  const { s, act } = useHub();
  const { ro } = useScreen();
  const go = useGo();
  const rows = useMemo(() => modelFor(s), [s]);
  const checks = reconciliationChecks(s, rows);
  const [tab, setTab] = useState<(typeof VTABS)[number]>("Balanço");
  const [just, setJust] = useState<string | null>(null);
  const [trace, setTrace] = useState<{ l: LineDef; y: number } | null>(null);
  const [running, setRunning] = useState(false);
  const hist = rows.filter((r) => HIST_YEARS.includes(r.ano));
  const segs = segmentRevenue(s, rows);
  const failing = checks.filter((c) => !c.ok && !c.justificado);

  const fix = (id: string) => {
    if (id === "seg")
      act(
        { segmentFixed: true },
        {
          tipo: "Edição",
          oQue: "Mapa de segmentos corrigido",
          anterior: "Rações −4 200 k MZN",
          novo: "Rações reconciliada com o consolidado",
          fonte: "Mapa de vendas corrigido pelo cliente (demo)",
        },
      );
    if (id === "inv") go(6);
  };
  return (
    <Screen
      n={8}
      primary={{
        label: running ? "A executar…" : "Reexecutar checks",
        icon: RefreshCw,
        disabled: running,
        onClick: () => {
          setRunning(true);
          setTimeout(() => {
            setRunning(false);
            act(
              {},
              {
                tipo: "Cálculo",
                oQue: `Checks reexecutados: ${checks.filter((c) => c.ok).length}/${checks.length} aprovados`,
              },
            );
          }, 500);
        },
      }}
      secondary={{
        label: "Abrir primeira diferença",
        onClick: () => setTab(failing[0]?.id === "seg" ? "Resultados" : "Balanço"),
        disabled: !failing.length,
        disabledReason: "Sem diferenças",
      }}
      aside={
        <Card title="Resumo dos checks">
          <Kv k="Aprovados" v={checks.filter((c) => c.ok).length} />
          <Kv k="Justificados" v={checks.filter((c) => !c.ok && c.justificado).length} />
          <Kv k="Falhados" v={failing.length} />
          <p className="mt-2 text-[12px] text-[var(--afi-dim)]">
            Críticos e altos bloqueiam o avanço até serem corrigidos ou justificados.
          </p>
        </Card>
      }
    >
      {running ? <div className="afi-skel h-1.5" aria-label="A executar checks" /> : null}
      <Grid cols={2}>
        {checks.map((c) => (
          <ModelCheckCard
            key={c.id}
            c={c}
            actions={
              !c.ok ? (
                <>
                  {c.id === "seg" || c.id === "inv" ? (
                    <Btn size="sm" variant="primary" disabled={ro} onClick={() => fix(c.id)}>
                      {c.id === "inv" ? "Corrigir na revisão (passo 06)" : "Corrigir"}
                    </Btn>
                  ) : null}
                  <Btn size="sm" disabled={ro} onClick={() => setJust(c.id)}>
                    Justificar
                  </Btn>
                  <Btn
                    size="sm"
                    onClick={() =>
                      setTab(
                        c.id === "seg" ? "Resultados" : c.id === "inv" ? "Balancete" : "Balanço",
                      )
                    }
                  >
                    Abrir diferença
                  </Btn>
                </>
              ) : null
            }
          />
        ))}
      </Grid>
      <Card>
        <Tabs tabs={VTABS} value={tab} onChange={setTab} label="Demonstrações a reconciliar" />
        <div className="mt-3" role="tabpanel" aria-label={tab}>
          {tab === "Balanço" ? (
            <FinancialTable
              rows={hist}
              lines={BS_LINES}
              caption="Balanço histórico"
              onCell={(l, y) => setTrace({ l, y })}
            />
          ) : tab === "Resultados" ? (
            <div className="space-y-3">
              <FinancialTable
                rows={hist}
                lines={IS_LINES}
                caption="Demonstração de resultados histórica"
                onCell={(l, y) => setTrace({ l, y })}
              />
              <DataTable
                caption="Receita por segmento 2025"
                rowKey={(g) => g.nome}
                rows={segs}
                cols={[
                  { h: "Segmento", r: (g) => g.nome },
                  { h: "Receita 2025 (k MZN)", r: (g) => k(g.receita), num: true },
                ]}
              />
              <p className="text-[12.5px] text-[var(--afi-muted)]">
                Σ segmentos: {k(segs.reduce((a, g) => a + g.receita, 0))} k MZN · Consolidado:{" "}
                {k(byYear(rows, 2025).receita)} k MZN
              </p>
            </div>
          ) : tab === "Cash flow" ? (
            <FinancialTable
              rows={hist}
              lines={CF_LINES}
              caption="Cash flow histórico"
              onCell={(l, y) => setTrace({ l, y })}
            />
          ) : tab === "Balancete" ? (
            <DataTable
              caption="Balancete Dez 2025 (extrato)"
              rowKey={(r) => r.c}
              rows={[
                { c: "11/12 Caixa e depósitos", d: Math.round(byYear(rows, 2025).caixa), cr: 0 },
                { c: "21 Clientes", d: 168_844, cr: 0 },
                { c: "32 Inventários (balancete)", d: 118_000, cr: 0 },
                {
                  c: "32 Inventários (extraído D01)",
                  d: s.fields.find((f) => f.id === "X8")!.valor,
                  cr: 0,
                },
              ]}
              cols={[
                { h: "Conta", r: (r) => r.c },
                { h: "Débito (k MZN)", r: (r) => k(r.d), num: true },
                { h: "Crédito (k MZN)", r: (r) => k(r.cr), num: true },
              ]}
            />
          ) : tab === "Períodos" ? (
            <DataTable
              caption="Períodos"
              rowKey={(r) => String(r.a)}
              rows={HIST_YEARS.map((a) => ({ a, ini: `${a}-01-01`, fim: `${a}-12-31` }))}
              cols={[
                { h: "Ano", r: (r) => r.a },
                { h: "Início", r: (r) => r.ini },
                { h: "Fim", r: (r) => r.fim },
                { h: "Tipo", r: () => <PeriodBadge tipo="Histórico" /> },
                { h: "Sobreposição", r: () => <Badge tone="green">Não</Badge> },
              ]}
            />
          ) : (
            <EmptyState
              title="Sem operações intercompany"
              text="O cliente não declarou entidades relacionadas. Confirmar no passo 26 se existirem."
            />
          )}
        </div>
      </Card>
      <ConfirmModal
        open={!!just}
        onOpenChange={(o) => !o && setJust(null)}
        title="Justificar diferença"
        description="A justificação autoriza o avanço com a diferença, fica visível no dossier e é registada na auditoria."
        confirmLabel="Registar justificação"
        requireReason
        onConfirm={(r) =>
          just &&
          act((st) => ({ checkJustif: { ...st.checkJustif, [just]: r } }), {
            tipo: "Aprovação",
            oQue: `Diferença justificada: ${checks.find((c) => c.id === just)?.nome}`,
            motivo: r,
          })
        }
      />
      <TraceDrawer
        open={!!trace}
        onOpenChange={(o) => !o && setTrace(null)}
        line={trace?.l ?? null}
        ano={trace?.y ?? 2025}
        rows={rows}
      />
    </Screen>
  );
}

/* --------------------------------------------- 09 HISTORICAL CONFIRMATION */
export function S09() {
  const { s, act } = useHub();
  const rows = useMemo(() => modelFor(s), [s]);
  const checks = reconciliationChecks(s, rows);
  const crit = checks.filter(
    (c) => !c.ok && !c.justificado && (c.severidade === "Crítica" || c.severidade === "Alta"),
  );
  const [ask, setAsk] = useState(false);
  const adjustments = s.audit.filter(
    (e) => e.passo >= 6 && e.passo <= 8 && (e.tipo === "Edição" || e.tipo === "Aprovação"),
  );
  const avgConf = s.fields.reduce((a, f) => a + f.confianca, 0) / s.fields.length;
  return (
    <Screen
      n={9}
      confidence={avgConf}
      primary={{
        label: "Confirmar dados",
        icon: Lock,
        disabled: crit.length > 0,
        disabledReason: "Existe falha crítica não autorizada",
        onClick: () =>
          act(
            { histConfirmed: true, histProvisional: false },
            {
              tipo: "Aprovação",
              oQue: "Dados históricos 2023–2025 confirmados",
              aprovacao: "Analista financeiro (demo)",
            },
            true,
          ),
        confirm: {
          title: "Aprovar dados históricos?",
          description:
            "Os dados ficam bloqueados nesta versão e seguem para o modelo. Alterações posteriores criam nova versão.",
        },
      }}
      secondary={{
        label: "Guardar provisoriamente",
        icon: Save,
        onClick: () =>
          act(
            { histProvisional: true },
            { tipo: "Edição", oQue: "Confirmação guardada provisoriamente" },
          ),
      }}
      extra={
        <Btn icon={Send} onClick={() => setAsk(true)}>
          Solicitar informação
        </Btn>
      }
    >
      {s.histConfirmed ? (
        <Banner kind="ok">Dados confirmados na versão v0.{s.process.versao}.</Banner>
      ) : crit.length ? (
        <Banner kind="error">
          Confirmação impedida: {crit.map((c) => c.nome).join(", ")}. Corrija ou justifique no passo
          08.
        </Banner>
      ) : s.histProvisional ? (
        <Banner kind="info">Guardado provisoriamente.</Banner>
      ) : null}
      <Grid cols={4}>
        <MetricCard label="Períodos disponíveis" value="2023–2025" sub="3 exercícios" />
        <MetricCard
          label="Períodos ausentes"
          value="2022"
          sub="Recomendado para tendência de 4 anos"
          tone="warn"
        />
        <MetricCard
          label="Qualidade da extração"
          value={conf(avgConf)}
          sub={`${s.fields.filter((f) => f.estado !== "Por rever").length}/${s.fields.length} campos revistos`}
        />
        <MetricCard
          label="Checks"
          value={`${checks.filter((c) => c.ok || c.justificado).length}/${checks.length}`}
          sub="aprovados ou justificados"
          tone={crit.length ? "bad" : "good"}
        />
      </Grid>
      <Grid cols={2}>
        <Card title="Ajustes registados">
          <AuditTimeline events={adjustments} empty="Sem ajustes." />
        </Card>
        <Card title="Documentos em falta e limitações">
          <ul className="list-disc space-y-1 pl-5 text-[13px]">
            <li>Aging de clientes (antiguidade de saldos) — em falta</li>
            <li>Contas 2022 — em falta</li>
            <li>Fotografia do inventário ilegível (D08)</li>
            <li className="text-[var(--afi-amber)]">
              Limitação: contas 2023 não auditadas (documento digitalizado, baixa confiança)
            </li>
            <li className="text-[var(--afi-amber)]">
              Limitação: mapa de dívida requer revisão (D05)
            </li>
          </ul>
        </Card>
      </Grid>
      <RequestInfoModal
        open={ask}
        onOpenChange={setAsk}
        subject="Documentos em falta: aging de clientes, contas 2022"
      />
    </Screen>
  );
}

/* ------------------------------------------------- 10 MODEL INTEGRATION */
const MODEL_TABS = [
  "Histórico",
  "Drivers",
  "Volume",
  "Receita",
  "Margens",
  "OpEx",
  "PP&E",
  "Fundo de maneio",
  "Dívida",
  "Demonstrações",
  "Valuation",
];
export function S10() {
  const { s, act } = useHub();
  const [stage, setStage] = useState(s.modelIntegrated ? MODEL_TABS.length : 0);
  const [running, setRunning] = useState(false);
  const run = () => {
    setRunning(true);
    setStage(0);
    let i = 0;
    const t = setInterval(() => {
      i++;
      setStage(i);
      if (i >= MODEL_TABS.length) {
        clearInterval(t);
        setRunning(false);
        act(
          { modelIntegrated: true },
          {
            tipo: "Cálculo",
            oQue: "Dados integrados e modelo recalculado",
            novo: "11 abas atualizadas",
          },
          true,
        );
      }
    }, 110);
  };
  const coverage = [
    { tipo: "Linhas preenchidas", n: 38, tone: "green" as const },
    { tipo: "Linhas ausentes", n: 3, tone: "red" as const },
    { tipo: "Dados calculados", n: 112, tone: "gray" as const },
    { tipo: "Dados estimados", n: 24, tone: "amber" as const },
    {
      tipo: "Dados manuais",
      n: s.audit.filter((e) => e.tipo === "Edição").length,
      tone: "violet" as const,
    },
  ];
  return (
    <Screen
      n={10}
      primary={{
        label: running ? "A integrar…" : "Integrar e recalcular",
        icon: Play,
        onClick: run,
        disabled: running || !s.histConfirmed,
        disabledReason: "Confirme os dados históricos (passo 09)",
      }}
      secondary={{
        label: "Ver demonstrações",
        onClick: () => undefined,
        disabled: !s.modelIntegrated,
        disabledReason: "Integre primeiro",
      }}
    >
      {!s.histConfirmed ? (
        <Banner kind="lock">
          Integração bloqueada: os dados históricos ainda não foram confirmados.
        </Banner>
      ) : null}
      <Card title="Pipeline de integração">
        <ol className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {MODEL_TABS.map((t, i) => (
            <li key={t} className="afi-card flex items-center gap-2 p-2.5 text-[13px]">
              {i < stage ? (
                <CheckCircle2
                  size={15}
                  className="text-[var(--afi-green)]"
                  aria-label="concluído"
                />
              ) : (
                <span className="afi-dot" aria-hidden>
                  {i + 1}
                </span>
              )}
              {t}
            </li>
          ))}
        </ol>
      </Card>
      <Card title="Cobertura">
        <Grid cols={4}>
          {coverage.map((c) => (
            <MetricCard
              key={c.tipo}
              label={c.tipo}
              value={n0(c.n)}
              footer={<Badge tone={c.tone}>{c.tipo.split(" ")[0]}</Badge>}
            />
          ))}
        </Grid>
        <p className="mt-3 text-[12.5px] text-[var(--afi-muted)]">
          Linhas ausentes: contas 2022, aging de clientes, detalhe de capex por projeto.{" "}
          <InfoTip text="Linhas ausentes não bloqueiam a integração, mas reduzem a confiança do diagnóstico." />
        </p>
      </Card>
      {s.modelIntegrated ? (
        <Banner kind="ok">
          Modelo integrado. Receita 2025: {mzn(byYear(modelFor(s), 2025).receita)} · EBITDA 2025:{" "}
          {mzn(byYear(modelFor(s), 2025).ebitda)}.
        </Banner>
      ) : null}
      <PeriodLegend />
    </Screen>
  );
}
