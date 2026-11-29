/** LOTE 3 — Decisão (passos 26–34). */
import { useMemo, useState } from "react";
import {
  CheckCircle2,
  FileDown,
  Gavel,
  Play,
  Plus,
  Printer,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Screen, useScreen } from "../components/layout/Screen";
import {
  Badge,
  Banner,
  Btn,
  Card,
  ConfirmModal,
  DataTable,
  Field,
  Grid,
  Input,
  Kv,
  Modal,
  Select,
  Textarea,
} from "../components/ui/primitives";
import { ConfidenceBadge, MetricCard, NatureBadge } from "../components/workflow/badges";
import { RiskHeatmap, inherent, level, levelTone, residual } from "../components/risk/RiskHeatmap";
import { CommitteeOpinionCard, REC_TONE } from "../components/committee/CommitteeOpinionCard";
import {
  buildReport,
  exportWord,
  REPORT_TYPES,
  ReportPreview,
} from "../components/reporting/ReportPreview";
import { useHub, type HubState } from "../hooks/useHub";
import {
  CHECKLIST,
  checklistEvidence,
  modelFor,
  REQUIRED_CHAIRS,
  votingChairs,
} from "../domain/derived";
import { byYear, dcf, fundingNeed, ratios, wacc, type Shock } from "../domain/model";
import {
  COMMITTEE_NOTICE,
  LIBRARY,
  METHOD_NOTICE,
  RISK_CATEGORIES,
  ROLE_LABEL,
  STRESS,
} from "../data/demo";
import type {
  ApprovalOutcome,
  CommitteeOpinion,
  Confidence,
  FundingModality,
  InfoItem,
  Recommendation,
  Risk,
  ScenarioId,
} from "../types";
import { mzn, n1, nowStamp, signed, x } from "../lib/format";

const NATURE_OF: Record<InfoItem["tipo"], string> = {
  "Facto verificado": "Facto",
  "Dado do cliente": "Dado do cliente",
  Entrevista: "Dado do cliente",
  Visita: "Facto",
  Contrato: "Facto",
  Hipótese: "Hipótese",
  Risco: "Hipótese",
  Mitigação: "Recomendação",
  Ajuste: "Estimativa",
  "Informação de mercado": "Estimativa",
};

/* --------------------------------------------- 26 INFORMAÇÃO COMPLEMENTAR */
const INFO_TYPES = Object.keys(NATURE_OF) as InfoItem["tipo"][];
const AREAS = [
  "Receita",
  "Margens",
  "OpEx",
  "Fundo de maneio",
  "Caixa",
  "Dívida",
  "Riscos",
  "Valuation",
];
export function S26() {
  const { s, act } = useHub();
  const { ro } = useScreen();
  const blank = {
    tipo: "Entrevista" as InfoItem["tipo"],
    descricao: "",
    fonte: "",
    data: new Date().toISOString().slice(0, 10),
    periodo: "2026–2030",
    documento: "",
    confianca: "Média" as Confidence,
    areas: [] as string[],
    cenario: "base" as InfoItem["cenario"],
    driver: "",
    delta: 0,
  };
  const [f, setF] = useState(blank);
  const [tried, setTried] = useState(false);
  const errs = {
    descricao: f.descricao.trim().length < 10 && "Descreva com pelo menos 10 caracteres.",
    fonte: !f.fonte.trim() && "Indique a fonte.",
    data: !f.data && "Indique a data.",
    areas: !f.areas.length && "Escolha pelo menos uma área.",
  };
  const valid = Object.values(errs).every((e) => !e);
  const add = () => {
    setTried(true);
    if (!valid) return;
    const item: InfoItem = {
      id: `I${s.info.length + 1}`,
      tipo: f.tipo,
      descricao: f.descricao,
      fonte: f.fonte,
      data: f.data,
      periodo: f.periodo,
      documento: f.documento || "—",
      confianca: f.confianca,
      areas: f.areas,
      cenario: f.cenario,
      efeito: f.driver
        ? { driver: f.driver as NonNullable<InfoItem["efeito"]>["driver"], delta: f.delta }
        : null,
      decisao: "Pendente",
    };
    act((st) => ({ info: [...st.info, item] }), {
      tipo: "Criação",
      oQue: `Informação complementar registada (${f.tipo})`,
      novo: f.descricao,
      fonte: f.fonte,
    });
    setF(blank);
    setTried(false);
  };
  return (
    <Screen
      n={26}
      primary={{ label: "Registar informação", icon: Plus, onClick: add }}
      secondary={{ label: "Limpar", onClick: () => setF(blank) }}
    >
      {tried && !valid ? <Banner kind="error">Corrija os campos assinalados.</Banner> : null}
      <Card title="Nova informação">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <Field label="Tipo" required>
            {(a) => (
              <Select
                {...a}
                disabled={ro}
                value={f.tipo}
                onChange={(e) => setF({ ...f, tipo: e.target.value as InfoItem["tipo"] })}
                options={INFO_TYPES}
              />
            )}
          </Field>
          <Field label="Fonte" required error={tried && errs.fonte}>
            {(a) => (
              <Input
                {...a}
                disabled={ro}
                value={f.fonte}
                onChange={(e) => setF({ ...f, fonte: e.target.value })}
              />
            )}
          </Field>
          <Field label="Data" required error={tried && errs.data}>
            {(a) => (
              <Input
                {...a}
                disabled={ro}
                type="date"
                value={f.data}
                onChange={(e) => setF({ ...f, data: e.target.value })}
              />
            )}
          </Field>
          <Field label="Período">
            {(a) => (
              <Input
                {...a}
                disabled={ro}
                value={f.periodo}
                onChange={(e) => setF({ ...f, periodo: e.target.value })}
              />
            )}
          </Field>
          <div className="md:col-span-2">
            <Field label="Descrição" required error={tried && errs.descricao}>
              {(a) => (
                <Textarea
                  {...a}
                  disabled={ro}
                  value={f.descricao}
                  onChange={(e) => setF({ ...f, descricao: e.target.value })}
                />
              )}
            </Field>
          </div>
          <Field label="Documento">
            {(a) => (
              <Input
                {...a}
                disabled={ro}
                value={f.documento}
                onChange={(e) => setF({ ...f, documento: e.target.value })}
                placeholder="Ex.: D07 anexo"
              />
            )}
          </Field>
          <Field label="Confiança" required>
            {(a) => (
              <Select
                {...a}
                disabled={ro}
                value={f.confianca}
                onChange={(e) => setF({ ...f, confianca: e.target.value as Confidence })}
                options={["Alta", "Média", "Baixa"]}
              />
            )}
          </Field>
          <Field label="Cenário afetado">
            {(a) => (
              <Select
                {...a}
                disabled={ro}
                value={f.cenario}
                onChange={(e) => setF({ ...f, cenario: e.target.value as InfoItem["cenario"] })}
                options={["base", "conservador", "otimista", "todos"]}
              />
            )}
          </Field>
          <Field label="Driver afetado (opcional)">
            {(a) => (
              <Select
                {...a}
                disabled={ro}
                value={f.driver}
                onChange={(e) => setF({ ...f, driver: e.target.value })}
                options={[
                  { v: "", l: "— nenhum —" },
                  "crescimento",
                  "margemBruta",
                  "opexPct",
                  "capexPct",
                  "dso",
                  "dio",
                  "dpo",
                ]}
              />
            )}
          </Field>
          <Field label="Variação proposta (pp ou dias)">
            {(a) => (
              <Input
                {...a}
                disabled={ro || !f.driver}
                type="number"
                value={f.delta}
                onChange={(e) => setF({ ...f, delta: Number(e.target.value) })}
              />
            )}
          </Field>
        </div>
        <fieldset className="mt-3">
          <legend className="afi-label">Áreas afetadas *</legend>
          <div className="flex flex-wrap gap-2">
            {AREAS.map((ar) => (
              <label key={ar} className="flex items-center gap-1.5 text-[13px]">
                <input
                  type="checkbox"
                  disabled={ro}
                  checked={f.areas.includes(ar)}
                  onChange={(e) =>
                    setF({
                      ...f,
                      areas: e.target.checked ? [...f.areas, ar] : f.areas.filter((z) => z !== ar),
                    })
                  }
                />{" "}
                {ar}
              </label>
            ))}
          </div>
          {tried && errs.areas ? <p className="afi-err">{errs.areas}</p> : null}
        </fieldset>
      </Card>
      <DataTable
        caption="Informação registada"
        rowKey={(i) => i.id}
        rows={s.info}
        cols={[
          { h: "ID", r: (i) => i.id },
          { h: "Tipo", r: (i) => i.tipo },
          { h: "Natureza", r: (i) => <NatureBadge n={NATURE_OF[i.tipo]} /> },
          { h: "Descrição", r: (i) => <span className="block min-w-[240px]">{i.descricao}</span> },
          { h: "Fonte", r: (i) => i.fonte },
          { h: "Confiança", r: (i) => <ConfidenceBadge value={i.confianca} /> },
          {
            h: "Efeito",
            r: (i) => (i.efeito ? `${i.efeito.driver} ${signed(i.efeito.delta, String)}` : "—"),
          },
          { h: "Cenário", r: (i) => i.cenario },
          {
            h: "Decisão",
            r: (i) => (
              <Badge
                tone={
                  i.decisao === "Aceite"
                    ? "green"
                    : i.decisao === "Rejeitada"
                      ? "red"
                      : i.decisao === "Pendente"
                        ? "amber"
                        : "violet"
                }
              >
                {i.decisao}
              </Badge>
            ),
          },
        ]}
      />
    </Screen>
  );
}

/* --------------------------------------------------- 27 ANTES E DEPOIS */
function metricsOf(s: HubState, scenario?: ScenarioId) {
  const rows = modelFor(s, { scenario });
  const r = byYear(rows, 2027);
  const w = wacc(s.waccIn).wacc;
  return {
    "Receita 2027": r.receita,
    "EBITDA 2027": r.ebitda,
    "Caixa final 2027": r.caixaFinal,
    "Dívida 2027": r.divida,
    "Necessidade de financiamento": fundingNeed(rows),
    "Equity value (DCF)": dcf(rows, w, s.g).equity,
  } as Record<string, number>;
}
export function S27() {
  const { s, act } = useHub();
  const { ro } = useScreen();
  const [accept, setAccept] = useState<InfoItem | null>(null);
  const pending = s.info.filter((i) => i.decisao === "Pendente");
  const before = metricsOf(s);
  const after = metricsOf({
    ...s,
    info: s.info.map((i) =>
      i.decisao === "Pendente"
        ? {
            ...i,
            decisao: "Aceite" as const,
            cenario: i.cenario === s.scenarioSel ? i.cenario : "todos",
          }
        : i,
    ),
  });
  const decide = (i: InfoItem, decisao: InfoItem["decisao"], motivo?: string) =>
    act(
      (st) => ({ info: st.info.map((z) => (z.id === i.id ? { ...z, decisao } : z)) }),
      {
        tipo:
          decisao === "Rejeitada"
            ? "Rejeição"
            : decisao === "Evidência pedida"
              ? "Pedido"
              : "Aprovação",
        oQue: `Informação ${i.id}: ${decisao}`,
        motivo,
      },
      decisao === "Aceite",
    );
  return (
    <Screen
      n={27}
      primary={{
        label: "Aceitar todas",
        icon: CheckCircle2,
        disabled: !pending.length,
        disabledReason: "Sem registos pendentes",
        onClick: () => pending.forEach((i) => decide(i, "Aceite", "Aceitação em lote")),
        confirm: {
          title: "Aceitar nova informação?",
          description: "Todos os registos pendentes passam a alterar o modelo.",
          requireReason: true,
        },
      }}
      secondary={{
        label: "Manter todas como cenário alternativo",
        onClick: () => pending.forEach((i) => decide(i, "Cenário alternativo")),
      }}
    >
      <Card
        title={`Impacto no cenário «${s.scenarios.find((z) => z.id === s.scenarioSel)!.nome}» (registos pendentes aplicados)`}
      >
        <DataTable
          caption="Antes e depois"
          rowKey={(m) => m}
          rows={Object.keys(before)}
          cols={[
            { h: "Métrica", r: (m) => m },
            { h: "Antes", r: (m) => mzn(before[m]!), num: true },
            { h: "Depois", r: (m) => mzn(after[m]!), num: true },
            {
              h: "Variação",
              r: (m) => (
                <span
                  className={
                    after[m]! - before[m]! >= 0
                      ? "text-[var(--afi-green)]"
                      : "text-[var(--afi-red)]"
                  }
                >
                  {signed((after[m]! - before[m]!) / 1000, (v) => `${n1(v)} M MZN`)}
                </span>
              ),
              num: true,
            },
            { h: "Causa", r: () => pending.map((i) => i.id).join(", ") || "—" },
            { h: "Cenário", r: () => s.scenarioSel },
            {
              h: "Confiança",
              r: () => (
                <ConfidenceBadge
                  value={pending.some((i) => i.confianca === "Baixa") ? "Baixa" : "Média"}
                />
              ),
            },
          ]}
        />
      </Card>
      {pending.length === 0 ? <Banner kind="ok">Todos os registos têm decisão.</Banner> : null}
      <Grid cols={2}>
        {s.info.map((i) => (
          <Card
            key={i.id}
            title={`${i.id} · ${i.tipo}`}
            actions={
              <Badge
                tone={
                  i.decisao === "Pendente"
                    ? "amber"
                    : i.decisao === "Aceite"
                      ? "green"
                      : i.decisao === "Rejeitada"
                        ? "red"
                        : "violet"
                }
              >
                {i.decisao}
              </Badge>
            }
          >
            <p className="text-[13px]">{i.descricao}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <NatureBadge n={NATURE_OF[i.tipo]} />
              <ConfidenceBadge value={i.confianca} />
              {i.efeito ? (
                <Badge tone="violet">{`${i.efeito.driver} ${signed(i.efeito.delta, String)}`}</Badge>
              ) : null}
            </div>
            {i.decisao === "Pendente" ? (
              <div className="mt-3 flex flex-wrap gap-2">
                <Btn size="sm" variant="primary" disabled={ro} onClick={() => setAccept(i)}>
                  Aceitar
                </Btn>
                <Btn
                  size="sm"
                  variant="danger"
                  disabled={ro}
                  onClick={() => decide(i, "Rejeitada")}
                >
                  Rejeitar
                </Btn>
                <Btn size="sm" disabled={ro} onClick={() => decide(i, "Cenário alternativo")}>
                  Cenário alternativo
                </Btn>
                <Btn size="sm" disabled={ro} onClick={() => decide(i, "Evidência pedida")}>
                  Solicitar evidência
                </Btn>
              </div>
            ) : null}
          </Card>
        ))}
      </Grid>
      <ConfirmModal
        open={!!accept}
        onOpenChange={(o) => !o && setAccept(null)}
        title="Aceitar nova informação"
        description={accept?.descricao}
        confirmLabel="Aceitar"
        requireReason
        onConfirm={(r) => accept && decide(accept, "Aceite", r)}
      />
    </Screen>
  );
}

/* ------------------------------------------------------------ 28 RISKS */
export function S28() {
  const { s, act } = useHub();
  const { ro } = useScreen();
  const [mode, setMode] = useState<"inerente" | "residual">("inerente");
  const [add, setAdd] = useState(false);
  const blank: Risk = {
    id: "",
    categoria: "Operacional",
    risco: "",
    causa: "",
    evidencia: "",
    probabilidade: 3,
    impacto: 3,
    controlo: "",
    eficacia: "Moderada",
    mitigacao: "",
    responsavel: "",
    prazo: "",
    estado: "Aberto",
  };
  const [f, setF] = useState<Risk>(blank);
  const critNoMit = s.risks.filter((r) => residual(r) >= 15 && !r.mitigacao);
  const invalid =
    !f.risco.trim() ||
    !f.responsavel.trim() ||
    !f.prazo.trim() ||
    (residual(f) >= 15 && !f.mitigacao.trim());
  return (
    <Screen
      n={28}
      primary={{ label: "Novo risco", icon: Plus, onClick: () => setAdd(true) }}
      secondary={{
        label: mode === "inerente" ? "Ver risco residual" : "Ver risco inerente",
        onClick: () => setMode(mode === "inerente" ? "residual" : "inerente"),
      }}
    >
      {critNoMit.length ? (
        <Banner kind="error">
          Riscos residuais críticos sem mitigação: {critNoMit.map((r) => r.id).join(", ")}.
        </Banner>
      ) : null}
      <Grid cols={2}>
        <Card title={`Matriz de risco ${mode}`}>
          <RiskHeatmap risks={s.risks} mode={mode} />
        </Card>
        <Card title="Resumo">
          {(["Crítico", "Alto", "Médio", "Baixo"] as const).map((lv) => (
            <Kv
              key={lv}
              k={`Residual ${lv.toLowerCase()}`}
              v={s.risks.filter((r) => level(residual(r)) === lv).length}
            />
          ))}
          <Kv k="Categorias disponíveis" v={RISK_CATEGORIES.length} />
          <p className="mt-2 text-[12px] text-[var(--afi-dim)]">
            Risco inerente = probabilidade × impacto. Residual = inerente × fator de eficácia do
            controlo (forte 0,4 · moderada 0,7 · fraca 0,9).
          </p>
        </Card>
      </Grid>
      <DataTable
        caption="Registo de riscos"
        rowKey={(r) => r.id}
        rows={s.risks}
        cols={[
          { h: "ID", r: (r) => r.id },
          { h: "Categoria", r: (r) => r.categoria },
          { h: "Risco", r: (r) => <span className="block min-w-[200px]">{r.risco}</span> },
          {
            h: "Causa",
            r: (r) => <span className="block min-w-[160px] text-[12px]">{r.causa}</span>,
          },
          { h: "Evidência", r: (r) => <span className="text-[12px]">{r.evidencia}</span> },
          { h: "P", r: (r) => r.probabilidade, num: true },
          { h: "I", r: (r) => r.impacto, num: true },
          {
            h: "Inerente",
            r: (r) => (
              <Badge tone={levelTone(inherent(r))}>
                {inherent(r)} · {level(inherent(r))}
              </Badge>
            ),
          },
          { h: "Controlo", r: (r) => <span className="text-[12px]">{r.controlo}</span> },
          { h: "Eficácia", r: (r) => r.eficacia },
          {
            h: "Residual",
            r: (r) => (
              <Badge tone={levelTone(residual(r))}>
                {residual(r)} · {level(residual(r))}
              </Badge>
            ),
          },
          {
            h: "Mitigação",
            r: (r) => (
              <span className="block min-w-[160px] text-[12px]">
                {r.mitigacao || <span className="text-[var(--afi-red)]">Em falta</span>}
              </span>
            ),
          },
          { h: "Responsável", r: (r) => r.responsavel },
          { h: "Prazo", r: (r) => r.prazo },
          {
            h: "Estado",
            r: (r) => (
              <Select
                aria-label={`Estado do risco ${r.id}`}
                disabled={ro}
                value={r.estado}
                onChange={(e) =>
                  act(
                    (st) => ({
                      risks: st.risks.map((z) =>
                        z.id === r.id ? { ...z, estado: e.target.value as Risk["estado"] } : z,
                      ),
                    }),
                    {
                      tipo: "Edição",
                      oQue: `Risco ${r.id}: estado alterado`,
                      anterior: r.estado,
                      novo: e.target.value,
                    },
                  )
                }
                options={["Aberto", "Em tratamento", "Mitigado", "Aceite"]}
              />
            ),
          },
        ]}
      />
      <Modal
        open={add}
        onOpenChange={setAdd}
        title="Novo risco"
        footer={
          <>
            <Btn onClick={() => setAdd(false)}>Cancelar</Btn>
            <Btn
              variant="primary"
              disabled={invalid}
              onClick={() => {
                const r = { ...f, id: `R${s.risks.length + 1}` };
                act((st) => ({ risks: [...st.risks, r] }), {
                  tipo: "Criação",
                  oQue: `Risco ${r.id} registado`,
                  novo: r.risco,
                });
                setF(blank);
                setAdd(false);
              }}
            >
              Registar risco
            </Btn>
          </>
        }
      >
        <Field label="Categoria">
          {(a) => (
            <Select
              {...a}
              value={f.categoria}
              onChange={(e) => setF({ ...f, categoria: e.target.value })}
              options={RISK_CATEGORIES}
            />
          )}
        </Field>
        <Field label="Risco" required error={!f.risco.trim() && "Obrigatório."}>
          {(a) => (
            <Input {...a} value={f.risco} onChange={(e) => setF({ ...f, risco: e.target.value })} />
          )}
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Probabilidade (1–5)">
            {(a) => (
              <Input
                {...a}
                type="number"
                min={1}
                max={5}
                value={f.probabilidade}
                onChange={(e) =>
                  setF({
                    ...f,
                    probabilidade: Math.min(
                      5,
                      Math.max(1, Number(e.target.value)),
                    ) as Risk["probabilidade"],
                  })
                }
              />
            )}
          </Field>
          <Field label="Impacto (1–5)">
            {(a) => (
              <Input
                {...a}
                type="number"
                min={1}
                max={5}
                value={f.impacto}
                onChange={(e) =>
                  setF({
                    ...f,
                    impacto: Math.min(5, Math.max(1, Number(e.target.value))) as Risk["impacto"],
                  })
                }
              />
            )}
          </Field>
        </div>
        <Field label="Eficácia do controlo">
          {(a) => (
            <Select
              {...a}
              value={f.eficacia}
              onChange={(e) => setF({ ...f, eficacia: e.target.value as Risk["eficacia"] })}
              options={["Forte", "Moderada", "Fraca"]}
            />
          )}
        </Field>
        <Field
          label="Mitigação"
          required={residual(f) >= 15}
          error={
            residual(f) >= 15 && !f.mitigacao.trim() && "Risco residual crítico exige mitigação."
          }
        >
          {(a) => (
            <Input
              {...a}
              value={f.mitigacao}
              onChange={(e) => setF({ ...f, mitigacao: e.target.value })}
            />
          )}
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Responsável" required error={!f.responsavel.trim() && "Obrigatório."}>
            {(a) => (
              <Input
                {...a}
                value={f.responsavel}
                onChange={(e) => setF({ ...f, responsavel: e.target.value })}
              />
            )}
          </Field>
          <Field label="Prazo" required error={!f.prazo.trim() && "Obrigatório."}>
            {(a) => (
              <Input
                {...a}
                value={f.prazo}
                onChange={(e) => setF({ ...f, prazo: e.target.value })}
              />
            )}
          </Field>
        </div>
        <p className="text-[12px] text-[var(--afi-muted)]">
          Inerente {inherent(f)} · residual {residual(f)} ({level(residual(f))}).
        </p>
      </Modal>
    </Screen>
  );
}

/* ------------------------------------------------- 29 STRESS & RED TEAM */
function combine(ids: string[]): Shock {
  const out: Shock = {};
  for (const t of STRESS.filter((z) => ids.includes(z.id))) {
    const c = t.choque;
    if (c.receita) out.receita = (1 + (out.receita ?? 0)) * (1 + c.receita) - 1;
    if (c.margem) out.margem = (out.margem ?? 0) + c.margem;
    if (c.juros) out.juros = (out.juros ?? 0) + c.juros;
    if (c.dso) out.dso = (out.dso ?? 0) + c.dso;
    if (c.capex) out.capex = (1 + (out.capex ?? 0)) * (1 + c.capex) - 1;
    if (c.fx) out.fx = (out.fx ?? 0) + c.fx;
    if (c.cogs) out.cogs = (out.cogs ?? 0) + c.cogs;
    if (c.funding !== undefined) out.funding = c.funding;
  }
  return out;
}
export function S29() {
  const { s, act } = useHub();
  const { ro } = useScreen();
  const w = wacc(s.waccIn).wacc;
  const funding = s.funding.maximo;
  const impact = (shock?: Shock) => {
    const rows = modelFor(s, { shock, funding });
    const r = byYear(rows, 2027);
    return {
      Receita: r.receita,
      EBITDA: r.ebitda,
      Caixa: r.caixaFinal,
      Dívida: r.divida,
      DSCR: ratios(rows, 2027).dscr,
      "Equity (DCF)": dcf(rows, w, s.g).equity,
      "Necessidade de financiamento": fundingNeed(rows),
    };
  };
  const base = impact();
  const comb = useMemo(() => impact(combine(s.stressActive)), [s]); // eslint-disable-line react-hooks/exhaustive-deps
  const fmt = (key: string, v: number) => (key === "DSCR" ? x(v) : mzn(v));
  return (
    <Screen
      n={29}
      primary={{
        label: "Executar stress test",
        icon: Play,
        disabled: !s.stressActive.length,
        disabledReason: "Selecione pelo menos um choque",
        onClick: () =>
          act(
            { stressRun: true },
            {
              tipo: "Cálculo",
              oQue: `Stress test executado: ${s.stressActive.join(", ")}`,
              novo: `DSCR 2027 ${x(comb.DSCR)} · caixa ${mzn(comb.Caixa)}`,
            },
          ),
      }}
      secondary={{ label: "Limpar choques", onClick: () => act({ stressActive: [] }) }}
    >
      <Banner kind="info">
        Base: cenário {s.scenarioSel} com crowdfunding de {mzn(funding)} em 2027. Resultados de
        2027.
      </Banner>
      <Grid cols={2}>
        <Card title="Choques predefinidos">
          <ul className="space-y-1.5">
            {STRESS.map((t) => (
              <li key={t.id}>
                <label className="flex items-start gap-2 text-[13px]">
                  <input
                    type="checkbox"
                    disabled={ro}
                    checked={s.stressActive.includes(t.id)}
                    onChange={(e) =>
                      act((st) => ({
                        stressActive: e.target.checked
                          ? [...st.stressActive, t.id]
                          : st.stressActive.filter((z) => z !== t.id),
                        stressRun: false,
                      }))
                    }
                  />
                  <span>
                    <strong>{t.nome}</strong>{" "}
                    <span className="text-[var(--afi-muted)]">— {t.descricao}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Impacto combinado (2027)">
          <DataTable
            caption="Base vs stress"
            rowKey={(m) => m}
            rows={Object.keys(base)}
            cols={[
              { h: "Métrica", r: (m) => m },
              { h: "Base", r: (m) => fmt(m, base[m as keyof typeof base]), num: true },
              {
                h: "Stress",
                r: (m) => (
                  <span
                    className={
                      m === "DSCR" && comb.DSCR < 1 ? "text-[var(--afi-red)] font-semibold" : ""
                    }
                  >
                    {fmt(m, comb[m as keyof typeof comb])}
                  </span>
                ),
                num: true,
              },
              {
                h: "Δ",
                r: (m) =>
                  m === "DSCR"
                    ? signed(comb.DSCR - base.DSCR, x)
                    : signed(
                        (comb[m as keyof typeof comb] - base[m as keyof typeof base]) / 1000,
                        (v) => `${n1(v)} M`,
                      ),
                num: true,
              },
            ]}
          />
          {comb.DSCR < 1 ? (
            <Banner kind="error">
              DSCR inferior a 1,0x: o serviço da dívida não é coberto no cenário de stress.
            </Banner>
          ) : comb.DSCR < 1.2 ? (
            <Banner kind="warn">DSCR abaixo do covenant de 1,2x.</Banner>
          ) : null}
        </Card>
      </Grid>
      <Card title="Choques individuais (2027)">
        <DataTable
          caption="Impacto de cada choque"
          rowKey={(t) => t.id}
          rows={STRESS}
          cols={[
            { h: "Choque", r: (t) => t.nome },
            ...(["EBITDA", "Caixa", "DSCR", "Equity (DCF)"] as const).map((m) => ({
              h: m,
              r: (t: (typeof STRESS)[number]) => fmt(m, impact(combine([t.id]))[m]),
              num: true,
            })),
          ]}
        />
      </Card>
      <Card title="Red Team: explicações alternativas">
        <ul className="space-y-2 text-[13px]">
          {[
            [
              "O aumento do DSO pode dever-se a receita reconhecida antes da entrega (corte de vendas).",
              "Hipótese",
              "Testar notas de entrega de dezembro e janeiro.",
            ],
            [
              "A margem bruta em queda pode refletir preço de trigo e não perda de poder de mercado.",
              "Hipótese",
              "Comparar com índice de preços do trigo (fonte autorizada).",
            ],
            [
              "O crescimento de 2024 pode incluir um contrato pontual não repetível.",
              "Hipótese",
              "Pedir receita por cliente 2023–2025.",
            ],
            [
              "O valuation DCF está abaixo do valor patrimonial: o capital investido pode estar sobreavaliado.",
              "Hipótese",
              "Avaliar imparidade dos ativos fixos.",
            ],
          ].map(([t, n, e]) => (
            <li key={t} className="afi-card p-3">
              <div className="flex items-center justify-between gap-2">
                <span>{t}</span>
                <NatureBadge n={n!} />
              </div>
              <div className="mt-1 text-[12px] text-[var(--afi-muted)]">
                Evidência necessária: {e}
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </Screen>
  );
}

/* ---------------------------------------------------- 30 COMMITTEE SETUP */
export function S30() {
  const { s, act } = useHub();
  const { ro } = useScreen();
  const [conf, setConf] = useState(false);
  const missing = REQUIRED_CHAIRS.filter((id) => !s.chairs.find((c) => c.id === id)?.ativa);
  const set = (id: string, patch: Partial<HubState["chairs"][number]>) =>
    act((st) => ({
      chairs: st.chairs.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      conflictsDeclared: false,
    }));
  return (
    <Screen
      n={30}
      primary={{
        label: "Declarar conflitos e constituir comité",
        icon: ShieldCheck,
        disabled: missing.length > 0,
        disabledReason: "Ative as cadeiras obrigatórias",
        onClick: () => setConf(true),
      }}
      secondary={{
        label: "Ativar todas as cadeiras",
        onClick: () => act((st) => ({ chairs: st.chairs.map((c) => ({ ...c, ativa: true })) })),
      }}
    >
      <Banner kind="warn">{COMMITTEE_NOTICE}</Banner>
      {s.conflictsDeclared ? (
        <Banner kind="ok">Comité constituído e conflitos declarados.</Banner>
      ) : null}
      <Grid cols={2}>
        <Card title="Cadeiras">
          <DataTable
            caption="Cadeiras do comité"
            rowKey={(c) => c.id}
            rows={s.chairs}
            cols={[
              {
                h: "Cadeira",
                r: (c) => (
                  <strong>
                    {c.cadeira}
                    {REQUIRED_CHAIRS.includes(c.id) ? " *" : ""}
                  </strong>
                ),
              },
              {
                h: "Papel",
                r: (c) => <span className="text-[12px] text-[var(--afi-muted)]">{c.papel}</span>,
              },
              {
                h: "Ativa",
                r: (c) => (
                  <input
                    type="checkbox"
                    aria-label={`Ativar ${c.cadeira}`}
                    disabled={ro || REQUIRED_CHAIRS.includes(c.id)}
                    checked={c.ativa}
                    onChange={(e) => set(c.id, { ativa: e.target.checked })}
                  />
                ),
              },
              {
                h: "Conflito de interesse",
                r: (c) => (
                  <input
                    type="checkbox"
                    aria-label={`Conflito em ${c.cadeira}`}
                    disabled={ro}
                    checked={c.conflito}
                    onChange={(e) => set(c.id, { conflito: e.target.checked })}
                  />
                ),
              },
              { h: "Vota", r: (c) => (c.ativa && !c.conflito && c.id !== "C12" ? "Sim" : "Não") },
            ]}
          />
          <p className="mt-2 text-[12px] text-[var(--afi-dim)]">
            * Obrigatória. Cadeira com conflito não vota. O secretário regista a ata, não vota.
          </p>
        </Card>
        <Card title="Metodologia e critérios">
          <div className="space-y-3">
            <Field label="Metodologia">
              {(a) => (
                <Input
                  {...a}
                  disabled={ro}
                  value={s.committeeConfig.metodologia}
                  onChange={(e) =>
                    act({ committeeConfig: { ...s.committeeConfig, metodologia: e.target.value } })
                  }
                />
              )}
            </Field>
            <Field label="Materialidade (% do EBITDA)">
              {(a) => (
                <Input
                  {...a}
                  disabled={ro}
                  type="number"
                  value={s.committeeConfig.materialidade}
                  onChange={(e) =>
                    act({
                      committeeConfig: {
                        ...s.committeeConfig,
                        materialidade: Number(e.target.value),
                      },
                    })
                  }
                />
              )}
            </Field>
            <Field label="Critérios">
              {(a) => (
                <Textarea
                  {...a}
                  disabled={ro}
                  value={s.committeeConfig.criterios}
                  onChange={(e) =>
                    act({ committeeConfig: { ...s.committeeConfig, criterios: e.target.value } })
                  }
                />
              )}
            </Field>
            <fieldset>
              <legend className="afi-label">Fontes autorizadas (Biblioteca)</legend>
              <ul className="space-y-1 text-[12.5px]">
                {LIBRARY.map((l) => (
                  <li key={l.id} className="flex items-center justify-between gap-2">
                    <span>{l.titulo}</span>
                    <Badge tone={l.permissao === "Pendente" ? "amber" : "gray"}>
                      {l.permissao}
                    </Badge>
                  </li>
                ))}
              </ul>
            </fieldset>
            <p className="text-[12px] text-[var(--afi-muted)]">{METHOD_NOTICE}</p>
          </div>
        </Card>
      </Grid>
      <ConfirmModal
        open={conf}
        onOpenChange={setConf}
        title="Declaração de conflitos de interesse"
        description="Confirma que os conflitos foram declarados e que as cadeiras com conflito não votam."
        confirmLabel="Confirmar e constituir"
        onConfirm={() =>
          act(
            { conflictsDeclared: true },
            {
              tipo: "Aprovação",
              oQue: "Comité constituído",
              novo: `${votingChairs(s).length} cadeiras com voto`,
              aprovacao: ROLE_LABEL[s.role],
            },
          )
        }
      />
    </Screen>
  );
}

/* --------------------------------------------- 31 DOSSIER & DELIBERATION */
const RECS: Recommendation[] = [
  "Recomendado",
  "Recomendado com condições",
  "Diligência adicional",
  "Não recomendado",
  "Não elegível",
];
export function S31() {
  const { s, act } = useHub();
  const { ro } = useScreen();
  const rows = modelFor(s);
  const r25 = byYear(rows, 2025);
  const voters = votingChairs(s);
  const [opFor, setOpFor] = useState<string | null>(null);
  const [voteFor, setVoteFor] = useState<string | null>(null);
  const [vote, setVote] = useState<Recommendation>("Recomendado com condições");
  const empty: Omit<CommitteeOpinion, "chairId" | "autor" | "data"> = {
    conclusao: "",
    evidencia: "",
    limitacoes: "",
    maiorRisco: "",
    condicao: "",
    recomendacao: "Recomendado com condições",
    confianca: "Média",
  };
  const [op, setOp] = useState(empty);
  const tally = RECS.map((r) => ({ r, n: voters.filter((c) => s.votes[c.id] === r).length }));
  const fillDemo = () =>
    act(
      (st) => ({
        opinions: [
          ...st.opinions,
          ...votingChairs(st)
            .filter((c) => !st.opinions.some((o) => o.chairId === c.id))
            .map((c) => ({
              chairId: c.id,
              conclusao: `Rascunho de demonstração da cadeira ${c.cadeira}.`,
              evidencia: "Dossier, passos 08–29",
              limitacoes: "Dados de demonstração",
              maiorRisco: "Liquidez 2027",
              condicao: "Covenant DSCR ≥ 1,2x",
              recomendacao: "Recomendado com condições" as Recommendation,
              confianca: "Média" as Confidence,
              autor: `${c.cadeira} (papel analítico)`,
              data: "demo",
            })),
        ],
      }),
      {
        tipo: "Edição",
        oQue: "Rascunhos de parecer de demonstração gerados (requerem revisão humana)",
      },
    );
  const dossier = [
    ["Empresa", `${s.company.nomeLegal} · média empresa`, 3],
    ["Objetivo", s.process.objetivos.join(", ") || "—", 3],
    [
      "Documentos",
      `${s.docs.length} carregados · ${s.docs.filter((d) => d.estado === "Processado").length} processados`,
      4,
    ],
    [
      "Qualidade",
      `${s.fields.filter((f) => f.estado !== "Por rever").length}/${s.fields.length} campos revistos`,
      6,
    ],
    ["Histórico", `Receita 2025 ${mzn(r25.receita)} · EBITDA ${mzn(r25.ebitda)}`, 11],
    ["Benchmark", `${s.peers.filter((p) => p.incluida).length} pares · DSO acima do Q3`, 14],
    ["Mercado", "Crescimento 4–6% (estimativa, confiança baixa)", 15],
    ["Projeções", `Cenário ${s.scenarioSel} · necessidade ${mzn(fundingNeed(rows))}`, 17],
    ["Valuation", `Equity DCF ${mzn(dcf(rows, wacc(s.waccIn).wacc, s.g).equity)}`, 25],
    [
      "Riscos",
      `${s.risks.length} riscos · ${s.risks.filter((r) => residual(r) >= 15).length} críticos residuais`,
      28,
    ],
    ["Uso dos fundos", "Linha de massas 60% · fundo de maneio 30% · contingência 10%", 32],
    ["Informação em falta", "Aging de clientes; contas 2022; certidão comercial", 9],
  ] as const;
  return (
    <Screen
      n={31}
      primary={{
        label: "Encerrar deliberação",
        icon: Gavel,
        onClick: () =>
          act(
            {},
            {
              tipo: "Aprovação",
              oQue: "Deliberação encerrada",
              novo: tally
                .filter((t) => t.n)
                .map((t) => `${t.r}: ${t.n}`)
                .join(" · "),
            },
          ),
        disabled: voters.some((c) => !s.votes[c.id]),
        disabledReason: "Faltam votos",
      }}
      secondary={{ label: "Gerar rascunhos de parecer (demo)", icon: Sparkles, onClick: fillDemo }}
    >
      <Banner kind="warn">{COMMITTEE_NOTICE}</Banner>
      <Card title="Dossier">
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {dossier.map(([t, v, st]) => (
            <div key={t} className="afi-card p-2.5">
              <div className="text-[11px] uppercase tracking-wide text-[var(--afi-dim)]">{t}</div>
              <div className="text-[13px]">{v}</div>
              <div className="text-[11px] text-[var(--afi-dim)]">Passo {st}</div>
            </div>
          ))}
        </div>
      </Card>
      <Card
        title="Votos"
        actions={
          <span className="text-[12px] text-[var(--afi-muted)]">
            {Object.keys(s.votes).length}/{voters.length} registados
          </span>
        }
      >
        <div className="flex flex-wrap gap-2">
          {tally.map((t) => (
            <Badge key={t.r} tone={REC_TONE[t.r]}>
              {t.r}: {t.n}
            </Badge>
          ))}
        </div>
      </Card>
      <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
        {voters.map((c) => (
          <CommitteeOpinionCard
            key={c.id}
            chair={c}
            op={s.opinions.find((o) => o.chairId === c.id)}
            vote={s.votes[c.id]}
            ro={ro}
            onOpinion={() => {
              const cur = s.opinions.find((o) => o.chairId === c.id);
              setOp(cur ? { ...cur } : empty);
              setOpFor(c.id);
            }}
            onVote={() => {
              setVote(
                s.opinions.find((o) => o.chairId === c.id)?.recomendacao ??
                  "Recomendado com condições",
              );
              setVoteFor(c.id);
            }}
          />
        ))}
      </div>
      <Modal
        open={!!opFor}
        onOpenChange={(o) => !o && setOpFor(null)}
        title={`Emitir parecer · ${s.chairs.find((c) => c.id === opFor)?.cadeira ?? ""}`}
        description="Distinga conclusão, evidência e limitações. Hipóteses não são factos."
        footer={
          <>
            <Btn onClick={() => setOpFor(null)}>Cancelar</Btn>
            <Btn
              variant="primary"
              disabled={op.conclusao.trim().length < 10 || !op.evidencia.trim()}
              onClick={() => {
                if (!opFor) return;
                const chair = s.chairs.find((c) => c.id === opFor)!;
                const full: CommitteeOpinion = {
                  ...op,
                  chairId: opFor,
                  autor: `${chair.cadeira} · ${ROLE_LABEL[s.role]} (demo)`,
                  data: nowStamp(),
                };
                act(
                  (st) => ({ opinions: [...st.opinions.filter((o) => o.chairId !== opFor), full] }),
                  {
                    tipo: "Aprovação",
                    oQue: `Parecer emitido: ${chair.cadeira}`,
                    novo: op.recomendacao,
                  },
                );
                setOpFor(null);
              }}
            >
              Emitir parecer
            </Btn>
          </>
        }
      >
        {(["conclusao", "evidencia", "limitacoes", "maiorRisco", "condicao"] as const).map(
          (key) => (
            <Field
              key={key}
              label={
                {
                  conclusao: "Conclusão",
                  evidencia: "Evidência",
                  limitacoes: "Limitações",
                  maiorRisco: "Maior risco",
                  condicao: "Condição",
                }[key]
              }
              required={key === "conclusao" || key === "evidencia"}
            >
              {(a) => (
                <Textarea
                  {...a}
                  rows={2}
                  value={op[key]}
                  onChange={(e) => setOp({ ...op, [key]: e.target.value })}
                />
              )}
            </Field>
          ),
        )}
        <div className="grid grid-cols-2 gap-3">
          <Field label="Recomendação">
            {(a) => (
              <Select
                {...a}
                value={op.recomendacao}
                onChange={(e) => setOp({ ...op, recomendacao: e.target.value as Recommendation })}
                options={RECS}
              />
            )}
          </Field>
          <Field label="Confiança">
            {(a) => (
              <Select
                {...a}
                value={op.confianca}
                onChange={(e) => setOp({ ...op, confianca: e.target.value as Confidence })}
                options={["Alta", "Média", "Baixa"]}
              />
            )}
          </Field>
        </div>
      </Modal>
      <ConfirmModal
        open={!!voteFor}
        onOpenChange={(o) => !o && setVoteFor(null)}
        title={`Registar voto · ${s.chairs.find((c) => c.id === voteFor)?.cadeira ?? ""}`}
        description="O voto fica registado na ata e na auditoria."
        confirmLabel="Registar voto"
        onConfirm={() =>
          voteFor &&
          act((st) => ({ votes: { ...st.votes, [voteFor]: vote } }), {
            tipo: "Aprovação",
            oQue: `Voto registado: ${s.chairs.find((c) => c.id === voteFor)?.cadeira}`,
            novo: vote,
          })
        }
      >
        <Field label="Voto">
          {(a) => (
            <Select
              {...a}
              value={vote}
              onChange={(e) => setVote(e.target.value as Recommendation)}
              options={RECS}
            />
          )}
        </Field>
      </ConfirmModal>
    </Screen>
  );
}

/* ---------------------------------------------------- 32 CROWDFUNDING */
const MODS: { v: FundingModality; l: string }[] = [
  { v: "Doação", l: "Donation (doação)" },
  { v: "Recompensa", l: "Reward (recompensa)" },
  { v: "Dívida", l: "Debt (dívida)" },
  { v: "Equity", l: "Equity (capital)" },
  { v: "Revenue-sharing", l: "Revenue-sharing (partilha de receita)" },
];
export function S32() {
  const { s, act } = useHub();
  const { ro } = useScreen();
  const fd = s.funding;
  const set = (patch: Partial<typeof fd>) => act({ funding: { ...fd, ...patch } });
  const errMin = !(fd.minimo > 0)
    ? "Deve ser maior que zero."
    : fd.minimo > fd.maximo
      ? "O mínimo não pode exceder o máximo."
      : false;
  const errPart =
    fd.modalidade === "Equity" && (fd.participacao <= 0 || fd.participacao > 49)
      ? "Participação entre 0% e 49%."
      : false;
  const without = modelFor(s);
  const withMin = modelFor(s, { funding: fd.minimo });
  const withMax = modelFor(s, { funding: fd.maximo });
  const minCash = (rows: typeof without) =>
    Math.min(...rows.filter((r) => r.ano >= 2026).map((r) => r.caixaFinal));
  const num = (key: keyof typeof fd, label: string, hint?: string, err?: string | false) => (
    <Field label={label} hint={hint} error={err}>
      {(a) => (
        <Input
          {...a}
          type="number"
          disabled={ro}
          value={Number(fd[key])}
          onChange={(e) => set({ [key]: Number(e.target.value) } as Partial<typeof fd>)}
        />
      )}
    </Field>
  );
  const txt = (key: keyof typeof fd, label: string) => (
    <Field label={label}>
      {(a) => (
        <Textarea
          {...a}
          rows={2}
          disabled={ro}
          value={String(fd[key])}
          onChange={(e) => set({ [key]: e.target.value } as Partial<typeof fd>)}
        />
      )}
    </Field>
  );
  return (
    <Screen
      n={32}
      primary={{
        label: "Guardar proposta",
        icon: Save,
        disabled: !!errMin || !!errPart,
        disabledReason: "Corrija os campos",
        onClick: () =>
          act(
            {},
            {
              tipo: "Edição",
              oQue: `Proposta de crowdfunding guardada (${fd.modalidade})`,
              novo: `${mzn(fd.minimo)}–${mzn(fd.maximo)}`,
            },
            true,
          ),
      }}
      secondary={{
        label: "Pedir validação jurídica",
        icon: Send,
        onClick: () =>
          act({}, { tipo: "Pedido", oQue: "Validação jurídica e regulatória solicitada" }),
      }}
    >
      <Banner kind="warn">Requer validação jurídica e regulatória da jurisdição.</Banner>
      <Card title="Modalidade">
        <div
          role="radiogroup"
          aria-label="Modalidade de crowdfunding"
          className="flex flex-wrap gap-2"
        >
          {MODS.map((m) => (
            <Btn
              key={m.v}
              role="radio"
              aria-checked={fd.modalidade === m.v}
              disabled={ro}
              variant={fd.modalidade === m.v ? "primary" : "default"}
              onClick={() => set({ modalidade: m.v })}
            >
              {m.l}
            </Btn>
          ))}
        </div>
      </Card>
      <Grid cols={2}>
        <Card title="Termos financeiros (k MZN)">
          <div className="grid gap-3 sm:grid-cols-2">
            {num("minimo", "Montante mínimo (k MZN)", undefined, errMin)}
            {num("maximo", "Montante máximo (k MZN)")}
            {num(
              "valuation",
              "Valuation pré-money (k MZN)",
              fd.modalidade === "Equity" ? undefined : "Só para equity",
            )}
            {num("participacao", "Participação oferecida (%)", undefined, errPart)}
            {num("taxa", "Taxa / retorno (% a/a)")}
            {num("prazoMeses", "Prazo (meses)")}
            {num("carenciaMeses", "Carência (meses)")}
            {num("tranches", "Tranches")}
          </div>
        </Card>
        <Card title="Proteções e governação">
          <div className="space-y-2">
            {txt("garantias", "Garantias")}
            {txt("covenants", "Covenants")}
            {txt("milestones", "Milestones")}
            {txt("reporting", "Reporting")}
            {txt("default", "Eventual default")}
            {txt("contingencia", "Plano de contingência")}
          </div>
        </Card>
      </Grid>
      <Card title="Efeito no caixa (cenário em uso)">
        <Grid cols={3}>
          <MetricCard
            label="Caixa mínima sem financiamento"
            value={mzn(minCash(without))}
            tone={minCash(without) < 0 ? "bad" : undefined}
          />
          <MetricCard
            label="Com montante mínimo"
            value={mzn(minCash(withMin))}
            tone={minCash(withMin) < 0 ? "bad" : "good"}
          />
          <MetricCard
            label="Com montante máximo"
            value={mzn(minCash(withMax))}
            tone={minCash(withMax) < 0 ? "bad" : "good"}
          />
        </Grid>
        <p className="mt-2 text-[12px] text-[var(--afi-dim)]">
          Necessidade estimada: {mzn(fundingNeed(without))}. No wireframe o montante entra em 2027
          como instrumento de dívida (simplificação).
        </p>
      </Card>
    </Screen>
  );
}

/* ---------------------------------------------------- 33 FINAL APPROVAL */
const OUTCOMES: ApprovalOutcome[] = [
  "Aprovado",
  "Aprovado com condições",
  "Devolvido",
  "Informação solicitada",
  "Rejeitado",
  "Parecer externo solicitado",
];
export function S33() {
  const { s, act } = useHub();
  const { ro } = useScreen();
  const ev = checklistEvidence(s);
  const allTicked = CHECKLIST.every((c) => s.checklist[c]);
  const [f, setF] = useState({
    resultado: "Aprovado com condições" as ApprovalOutcome,
    funcao: "Presidente do comité de investimento",
    justificacao: "",
    condicoes: "",
    assinatura: "",
  });
  const [confirm, setConfirm] = useState(false);
  const preparer = s.role === "analista" || s.role === "operador";
  const needsChecklist = f.resultado === "Aprovado" || f.resultado === "Aprovado com condições";
  const errs = {
    checklist: needsChecklist && !allTicked && "Aprovar exige o checklist completo.",
    justificacao: f.justificacao.trim().length < 20 && "Justificação com pelo menos 20 caracteres.",
    condicoes:
      f.resultado === "Aprovado com condições" && !f.condicoes.trim() && "Indique as condições.",
    assinatura: f.assinatura.trim().length < 3 && "Escreva o nome como assinatura.",
  };
  const valid = Object.values(errs).every((e) => !e) && !preparer;
  return (
    <Screen
      n={33}
      primary={{
        label: "Registar decisão",
        icon: Gavel,
        disabled: !valid,
        disabledReason: preparer
          ? "Quem preparou a análise não pode decidir"
          : "Complete o formulário",
        onClick: () => setConfirm(true),
      }}
      secondary={{
        label: "Marcar itens com evidência",
        onClick: () =>
          act(
            { checklist: Object.fromEntries(CHECKLIST.map((c) => [c, ev[c]!])) },
            { tipo: "Edição", oQue: "Checklist marcado com base na evidência" },
          ),
      }}
    >
      <Banner kind="info">
        Gate de decisão humana. Nenhuma decisão é automática ou irreversível; a decisão fica
        registada com decisor, versão e justificação.
      </Banner>
      {s.decision ? (
        <Banner kind={s.decision.resultado === "Rejeitado" ? "error" : "ok"}>
          Decisão registada: <strong>{s.decision.resultado}</strong> por {s.decision.decisor} (
          {s.decision.funcao}) em {s.decision.data}, versão {s.decision.versao}.
        </Banner>
      ) : null}
      <Grid cols={2}>
        <Card title="Checklist obrigatório">
          <ul className="space-y-1.5">
            {CHECKLIST.map((c) => (
              <li key={c} className="flex items-center justify-between gap-2 text-[13px]">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    disabled={ro}
                    checked={!!s.checklist[c]}
                    onChange={(e) => act({ checklist: { ...s.checklist, [c]: e.target.checked } })}
                  />
                  {c}
                </label>
                {ev[c] ? (
                  <Badge tone="green">Evidência OK</Badge>
                ) : (
                  <Badge tone="amber">Sem evidência</Badge>
                )}
              </li>
            ))}
          </ul>
          {errs.checklist ? <p className="afi-err">{errs.checklist}</p> : null}
        </Card>
        <Card title="Decisão">
          {preparer ? (
            <Banner kind="lock">
              Segregação de funções: o perfil «{ROLE_LABEL[s.role]}» preparou a análise e não pode
              decidir.
            </Banner>
          ) : null}
          <div className="space-y-3">
            <Field label="Resultado" required>
              {(a) => (
                <Select
                  {...a}
                  disabled={ro}
                  value={f.resultado}
                  onChange={(e) => setF({ ...f, resultado: e.target.value as ApprovalOutcome })}
                  options={OUTCOMES}
                />
              )}
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Decisor">
                {(a) => <Input {...a} disabled value={`${ROLE_LABEL[s.role]} (demo)`} />}
              </Field>
              <Field label="Função">
                {(a) => (
                  <Input
                    {...a}
                    disabled={ro}
                    value={f.funcao}
                    onChange={(e) => setF({ ...f, funcao: e.target.value })}
                  />
                )}
              </Field>
              <Field label="Data">{(a) => <Input {...a} disabled value={nowStamp()} />}</Field>
              <Field label="Versão">
                {(a) => <Input {...a} disabled value={`v0.${s.process.versao}`} />}
              </Field>
            </div>
            <Field label="Justificação" required error={f.justificacao && errs.justificacao}>
              {(a) => (
                <Textarea
                  {...a}
                  disabled={ro}
                  value={f.justificacao}
                  onChange={(e) => setF({ ...f, justificacao: e.target.value })}
                />
              )}
            </Field>
            <Field
              label="Condições"
              required={f.resultado === "Aprovado com condições"}
              error={errs.condicoes}
            >
              {(a) => (
                <Textarea
                  {...a}
                  disabled={ro}
                  value={f.condicoes}
                  onChange={(e) => setF({ ...f, condicoes: e.target.value })}
                  placeholder="Ex.: DSCR ≥ 1,2x; aging trimestral; renegociação do DPO"
                />
              )}
            </Field>
            <Field
              label="Assinatura (nome completo)"
              required
              error={f.assinatura && errs.assinatura}
              hint="Assinatura eletrónica qualificada: integração futura."
            >
              {(a) => (
                <Input
                  {...a}
                  disabled={ro}
                  value={f.assinatura}
                  onChange={(e) => setF({ ...f, assinatura: e.target.value })}
                />
              )}
            </Field>
          </div>
        </Card>
      </Grid>
      <ConfirmModal
        open={confirm}
        onOpenChange={setConfirm}
        title={
          f.resultado === "Rejeitado"
            ? "Rejeitar processo"
            : f.resultado === "Aprovado com condições"
              ? "Aprovar com condições"
              : `Confirmar: ${f.resultado}`
        }
        description="Esta decisão humana fica registada no audit trail. Pode ser revista numa nova versão, nunca apagada."
        confirmLabel="Confirmar decisão"
        danger={f.resultado === "Rejeitado"}
        onConfirm={() =>
          act(
            {
              decision: {
                decisor: `${ROLE_LABEL[s.role]} (demo)`,
                funcao: f.funcao,
                data: nowStamp(),
                versao: `v0.${s.process.versao}`,
                resultado: f.resultado,
                justificacao: f.justificacao,
                condicoes: f.condicoes,
                assinatura: f.assinatura,
              },
            },
            {
              tipo: f.resultado === "Rejeitado" ? "Rejeição" : "Aprovação",
              oQue: `Decisão final: ${f.resultado}`,
              novo: f.condicoes || undefined,
              motivo: f.justificacao,
              aprovacao: `Assinado: ${f.assinatura}`,
            },
          )
        }
      />
    </Screen>
  );
}

/* ---------------------------------------------- 34 REPORT & MONITORING */
const FLOW = [
  "Relatório",
  "Versão",
  "Cenário",
  "Idioma",
  "Anexos",
  "Pré-visualizar",
  "Enviar para aprovação",
  "Aprovar",
  "Exportar",
  "Monitorização",
];
const ANNEXES = ["Demonstrações", "Benchmark", "Registo de riscos", "Pareceres", "Audit trail"];
export function S34() {
  const { s, act } = useHub();
  const { ro } = useScreen();
  const rep = s.report;
  const sections = buildReport(s, rep.tipo, rep.cenario);
  const title = `${rep.tipo} — ${s.company.nomeComercial} (${rep.versao})`;
  const stage = s.monitoring
    ? 10
    : rep.estado === "Exportado"
      ? 9
      : rep.estado === "Aprovado"
        ? 8
        : rep.estado === "Em aprovação"
          ? 7
          : 6;
  const setR = (patch: Partial<typeof rep>) =>
    act({ report: { ...rep, ...patch, estado: "Rascunho" } });
  const canApprove = s.role === "comite";
  const mon = [
    { i: "DSCR", f: "Trimestral", r: "Analista", limite: "≥ 1,2x (covenant)", prox: "2026-T2" },
    {
      i: "Dívida líquida / EBITDA",
      f: "Trimestral",
      r: "Analista",
      limite: "≤ 2,5x (covenant)",
      prox: "2026-T2",
    },
    { i: "DSO", f: "Mensal", r: "Operador", limite: "≤ 65 dias (alerta)", prox: "Mensal" },
    { i: "Caixa mínima", f: "Mensal", r: "Analista", limite: "≥ 5% da receita", prox: "Mensal" },
    {
      i: "Milestone: linha de massas",
      f: "Por marco",
      r: "Especialista setorial",
      limite: "Operacional até 2026-T4",
      prox: "2026-T4",
    },
    {
      i: "Contas trimestrais",
      f: "Trimestral",
      r: "Cliente",
      limite: "Entrega ≤ 45 dias após o trimestre",
      prox: "2026-T2",
    },
  ];
  return (
    <Screen
      n={34}
      primary={
        rep.estado === "Rascunho"
          ? {
              label: "Enviar para aprovação",
              icon: Send,
              onClick: () =>
                act(
                  { report: { ...rep, estado: "Em aprovação" } },
                  { tipo: "Pedido", oQue: `Relatório enviado para aprovação: ${title}` },
                ),
            }
          : rep.estado === "Em aprovação"
            ? {
                label: "Aprovar relatório",
                icon: CheckCircle2,
                disabled: !canApprove,
                disabledReason: "Só o Comité de investimento aprova",
                onClick: () =>
                  act(
                    { report: { ...rep, estado: "Aprovado" } },
                    { tipo: "Aprovação", oQue: `Relatório aprovado: ${title}` },
                  ),
              }
            : rep.estado === "Aprovado"
              ? {
                  label: "Exportar Word",
                  icon: FileDown,
                  onClick: () => {
                    exportWord(sections, title);
                    act(
                      { report: { ...rep, estado: "Exportado" } },
                      { tipo: "Exportação", oQue: `Relatório exportado (Word): ${title}` },
                    );
                  },
                  confirm: {
                    title: "Exportar relatório",
                    description:
                      "O ficheiro inclui a marca «Dados fictícios para demonstração do wireframe».",
                  },
                }
              : {
                  label: s.monitoring ? "Monitorização ativa" : "Iniciar monitorização",
                  icon: Play,
                  disabled: s.monitoring,
                  disabledReason: "Monitorização ativa",
                  onClick: () =>
                    act(
                      { monitoring: true },
                      {
                        tipo: "Criação",
                        oQue: "Monitorização iniciada",
                        novo: `${mon.length} indicadores`,
                      },
                    ),
                }
      }
      secondary={{
        label: "Imprimir / guardar PDF",
        icon: Printer,
        onClick: () => window.print(),
        disabled: rep.estado !== "Aprovado" && rep.estado !== "Exportado",
        disabledReason: "Exportação só após aprovação",
      }}
    >
      <Card title="Fluxo do relatório">
        <ol className="flex flex-wrap gap-1.5" aria-label="Etapas do relatório">
          {FLOW.map((f, i) => (
            <li
              key={f}
              className={`rounded-full border px-2.5 py-1 text-[12px] ${i < stage ? "border-[var(--afi-green)] text-[var(--afi-green)]" : i === stage ? "border-[var(--afi-blue)] text-white" : "border-[var(--afi-line2)] text-[var(--afi-muted)]"}`}
              aria-current={i === stage ? "step" : undefined}
            >
              {i + 1}. {f}
            </li>
          ))}
        </ol>
      </Card>
      <div className="grid gap-4 xl:grid-cols-[340px_minmax(0,1fr)]">
        <Card title="Configuração">
          <div className="space-y-3">
            <Field label="Tipo de relatório">
              {(a) => (
                <Select
                  {...a}
                  disabled={ro}
                  value={rep.tipo}
                  onChange={(e) => setR({ tipo: e.target.value })}
                  options={[...REPORT_TYPES]}
                />
              )}
            </Field>
            <Field label="Versão">
              {(a) => (
                <Select
                  {...a}
                  disabled={ro}
                  value={rep.versao}
                  onChange={(e) => setR({ versao: e.target.value })}
                  options={[...new Set([`v0.${s.process.versao}`, "v0.1", rep.versao])]}
                />
              )}
            </Field>
            <Field label="Cenário">
              {(a) => (
                <Select
                  {...a}
                  disabled={ro}
                  value={rep.cenario}
                  onChange={(e) => setR({ cenario: e.target.value as ScenarioId })}
                  options={[
                    { v: "conservador", l: "Conservador" },
                    { v: "base", l: "Base" },
                    { v: "otimista", l: "Otimista" },
                  ]}
                />
              )}
            </Field>
            <Field label="Idioma">
              {(a) => (
                <Select
                  {...a}
                  disabled={ro}
                  value={rep.idioma}
                  onChange={(e) => setR({ idioma: e.target.value as typeof rep.idioma })}
                  options={["Português", "Inglês"]}
                />
              )}
            </Field>
            <fieldset>
              <legend className="afi-label">Anexos</legend>
              {ANNEXES.map((an) => (
                <label key={an} className="flex items-center gap-2 text-[13px]">
                  <input
                    type="checkbox"
                    disabled={ro}
                    checked={rep.anexos.includes(an)}
                    onChange={(e) =>
                      setR({
                        anexos: e.target.checked
                          ? [...rep.anexos, an]
                          : rep.anexos.filter((z) => z !== an),
                      })
                    }
                  />{" "}
                  {an}
                </label>
              ))}
            </fieldset>
            <Kv
              k="Estado"
              v={
                <Badge
                  tone={
                    rep.estado === "Rascunho"
                      ? "gray"
                      : rep.estado === "Em aprovação"
                        ? "amber"
                        : "green"
                  }
                >
                  {rep.estado}
                </Badge>
              }
            />
            {!s.decision ? (
              <Banner kind="warn">
                A decisão final (passo 33) ainda não foi registada; o relatório indica «pendente».
              </Banner>
            ) : null}
            {rep.estado === "Em aprovação" && !canApprove ? (
              <Banner kind="lock">Aguarda aprovação do Comité de investimento.</Banner>
            ) : null}
          </div>
        </Card>
        <div className="afi-print min-w-0">
          <ReportPreview sections={sections} title={title} />
        </div>
      </div>
      <Card
        title="Monitorização"
        actions={
          s.monitoring ? (
            <Badge tone="violet">Em monitorização</Badge>
          ) : (
            <Badge tone="gray">Não iniciada</Badge>
          )
        }
      >
        {s.monitoring ? null : (
          <p className="mb-2 text-[12.5px] text-[var(--afi-muted)]">
            Plano proposto. Inicia após exportação do relatório aprovado.
          </p>
        )}
        <DataTable
          caption="Plano de monitorização"
          rowKey={(m) => m.i}
          rows={mon}
          cols={[
            { h: "Indicador / milestone", r: (m) => m.i },
            { h: "Frequência", r: (m) => m.f },
            { h: "Responsável", r: (m) => m.r },
            { h: "Limite / alerta", r: (m) => m.limite },
            { h: "Próxima revisão", r: (m) => m.prox },
          ]}
        />
        <p className="mt-2 text-[12px] text-[var(--afi-dim)]">
          Alertas automáticos e receção de documentos periódicos: integração futura.
        </p>
      </Card>
    </Screen>
  );
}
