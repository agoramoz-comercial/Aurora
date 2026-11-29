/** LOTE 2 — Análise financeira (passos 11–25). */
import { useMemo, useState } from "react";
import { CheckCircle2, Copy, Lock, LockOpen, Save, Unlock } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ReferenceLine,
  Tooltip,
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
  InfoTip,
  Input,
  Kv,
  Modal,
  Select,
  Tabs,
  Textarea,
} from "../components/ui/primitives";
import {
  ConfidenceBadge,
  MetricCard,
  NatureBadge,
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
import { AX, BoxPlot, C, ChartBox, TT, Waterfall } from "../components/charts/charts";
import { useHub } from "../hooks/useHub";
import { ASSUMPTIONS, BENCH, COMPANY, DEBT, MARKET, SEGMENTS } from "../data/demo";
import { modelFor, valuationChecks } from "../domain/derived";
import {
  byYear,
  dcf,
  fundingNeed,
  HIST_YEARS,
  periodType,
  ratios,
  RATE,
  sensitivity,
  TAX,
  wacc,
  YEARS,
  type Ratios,
} from "../domain/model";
import { autoComment, METRIC_DEFS, metricSeries } from "../domain/metrics";
import type { Assumption, PeerCompany, Scenario, ScenarioId } from "../types";
import { days, k, mzn, n0, n1, pct, signed, unitFmt, x } from "../lib/format";

const yrs = (from = 2023) => YEARS.filter((y) => y >= from);

/* ----------------------------------------------------- 11 DIAGNÓSTICO */
const GROUPS = [
  "Crescimento",
  "Rentabilidade",
  "Liquidez",
  "Eficiência",
  "Endividamento",
  "Qualidade dos resultados",
] as const;
export function S11() {
  const { s } = useHub();
  const rows = useMemo(() => modelFor(s), [s]);
  const [sel, setSel] = useState<string | null>(null);
  const def = METRIC_DEFS.find((m) => m.id === sel);
  const fmt = (u: "%" | "x" | "dias") => (v: number) => unitFmt(u, v);
  const series = def
    ? metricSeries(rows, def, def.id === "crescimento" ? [2024, 2025] : HIST_YEARS)
    : {};
  const bench = def ? BENCH.find((b) => b.metricId === def.id) : undefined;
  const cm = def ? autoComment(def, series, fmt(def.unidade), bench) : null;
  return (
    <Screen
      n={11}
      confidence="Média"
      primary={{ label: "Registar diagnóstico", icon: Save, onClick: () => undefined }}
      secondary={{ label: "Abrir DSO (exemplo)", onClick: () => setSel("dso") }}
    >
      <Banner kind="info">
        Clique num indicador para ver fórmula, valores de origem, tendência e comentário. As
        hipóteses são apresentadas como hipóteses, nunca como factos.
      </Banner>
      {GROUPS.map((g) => (
        <Card key={g} title={g}>
          <Grid cols={4}>
            {METRIC_DEFS.filter((m) => m.grupo === g).map((m) => {
              const ser = metricSeries(rows, m, m.id === "crescimento" ? [2024, 2025] : HIST_YEARS);
              const v = ser[2025]!;
              const first = ser[Math.min(...Object.keys(ser).map(Number))]!;
              const good = m.melhorSe === "maior" ? v >= first : v <= first;
              return (
                <MetricCard
                  key={m.id}
                  label={
                    <>
                      {m.pt} <span className="text-[var(--afi-dim)]">({m.nome})</span>
                    </>
                  }
                  value={unitFmt(m.unidade, v)}
                  sub={
                    Object.keys(ser).length > 1
                      ? `${unitFmt(m.unidade, first)} → ${unitFmt(m.unidade, v)} (2023→2025)`
                      : "2023–2025"
                  }
                  tone={Object.keys(ser).length > 1 ? (good ? "good" : "warn") : undefined}
                  onClick={() => setSel(m.id)}
                />
              );
            })}
          </Grid>
        </Card>
      ))}
      <Drawer
        open={!!def}
        onOpenChange={(o) => !o && setSel(null)}
        title={def ? `${def.pt} (${def.nome})` : ""}
      >
        {def && cm ? (
          <>
            <Kv k="Fórmula" v={def.formula} />
            {Object.entries(series).map(([y, v]) => (
              <Kv key={y} k={`${y} (${periodType(Number(y))})`} v={unitFmt(def.unidade, v)} />
            ))}
            {Object.keys(series).length > 1 ? (
              <ChartBox label={`Tendência de ${def.pt}`} h={140}>
                <LineChart data={Object.entries(series).map(([y, v]) => ({ y, v }))}>
                  <XAxis dataKey="y" {...AX} />
                  <YAxis {...AX} width={40} />
                  <Tooltip {...TT} formatter={(v: number) => unitFmt(def.unidade, v)} />
                  <Line isAnimationActive={false} dataKey="v" stroke={C.blue} strokeWidth={2} dot />
                  {bench ? (
                    <ReferenceLine
                      y={bench.mediana}
                      stroke={C.gray}
                      strokeDasharray="4 3"
                      label={{ value: "mediana", fill: "#a3b1c6", fontSize: 10 }}
                    />
                  ) : null}
                </LineChart>
              </ChartBox>
            ) : null}
            <section className="space-y-2 text-[13px]" aria-label="Comentário analítico">
              <h4 className="font-semibold">Comentário analítico</h4>
              {(
                [
                  ["1. Observação", cm.observacao, "Facto"],
                  ["2. Interpretação", cm.interpretacao, "Estimativa"],
                  ["3. Possíveis causas", cm.causas.join("; "), "Hipótese"],
                  ["4. Risco", cm.risco, "Hipótese"],
                  ["5. Hipótese alternativa", cm.alternativa, "Hipótese"],
                  ["6. Evidência necessária", cm.evidencia.join("; "), "Não disponível"],
                  ["7. Benchmark", cm.benchmark, "Estimativa"],
                  ["8. Impacto potencial", cm.impacto, "Estimativa"],
                  ["9. Recomendação", cm.recomendacao, "Recomendação"],
                ] as const
              ).map(([t, v, n]) => (
                <div key={t} className="afi-card p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-semibold text-[var(--afi-muted)]">{t}</span>
                    <NatureBadge n={n} />
                  </div>
                  <p className="mt-1">{v}</p>
                </div>
              ))}
              <div className="flex items-center gap-2">
                <span className="text-[12px] font-semibold text-[var(--afi-muted)]">
                  10. Confiança
                </span>
                <ConfidenceBadge value={cm.confianca} />
              </div>
            </section>
          </>
        ) : null}
      </Drawer>
    </Screen>
  );
}

/* --------------------------------------------------- 12 CLASSIFICAÇÃO */
export function S12() {
  const { s, act } = useHub();
  const { ro } = useScreen();
  const [f, setF] = useState({
    setor: COMPANY.setor,
    subsetor: COMPANY.subsetor,
    geografia: "Moçambique · Sul",
    modelo: "Produção e venda por grosso",
    b2: "B2B",
    receita: s.company.receita,
    ativos: s.company.ativos,
    trabalhadores: s.company.empregados,
    maturidade: "Maturidade",
    capital: "Média",
    exportador: "Não",
    sazonalidade: "Moderada (picos no T4)",
  });
  const [alt, setAlt] = useState(false);
  const proposed =
    f.trabalhadores < 10
      ? "Micro"
      : f.trabalhadores < 50
        ? "Pequena"
        : f.trabalhadores < 250
          ? "Média"
          : "Grande";
  const dim = s.dimensaoOverride ?? proposed;
  const t = (key: keyof typeof f, label: string) => (
    <Field label={label}>
      {(a) => (
        <Input
          {...a}
          disabled={ro}
          value={String(f[key])}
          onChange={(e) =>
            setF({
              ...f,
              [key]: typeof f[key] === "number" ? Number(e.target.value) : e.target.value,
            })
          }
        />
      )}
    </Field>
  );
  return (
    <Screen
      n={12}
      confidence="Média"
      primary={{
        label: "Confirmar classificação",
        icon: CheckCircle2,
        onClick: () =>
          act(
            { classConfirmed: true },
            { tipo: "Aprovação", oQue: `Classificação confirmada: ${f.setor} · ${dim}` },
          ),
      }}
      secondary={{ label: "Alterar classificação", onClick: () => setAlt(true) }}
      aside={
        <Card title="Classificação proposta">
          <Kv k="Setor" v={f.setor} />
          <Kv k="Subsetor" v={f.subsetor} />
          <Kv k="Dimensão" v={<Badge tone="blue">{dim}</Badge>} />
          <Kv k="Grupo comparável" v={`${f.setor} · ${dim} · ${f.geografia.split(" ")[0]}`} />
          <p className="mt-2 text-[12px] text-[var(--afi-muted)]">
            Explicação: {n0(f.trabalhadores)} trabalhadores (50–249 ⇒ média), receita{" "}
            {mzn(f.receita)}, ativos {mzn(f.ativos)}. Regra de demonstração; confirmar com a
            definição legal da jurisdição.
          </p>
          {s.dimensaoOverride ? (
            <Banner kind="warn">Dimensão alterada manualmente (registado na auditoria).</Banner>
          ) : null}
        </Card>
      }
    >
      {s.classConfirmed ? <Banner kind="ok">Classificação confirmada.</Banner> : null}
      <Card title="Critérios">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {t("setor", "Setor")}
          {t("subsetor", "Subsetor")}
          {t("geografia", "Geografia")}
          {t("modelo", "Modelo de receita")}
          <Field label="B2B ou B2C">
            {(a) => (
              <Select
                {...a}
                disabled={ro}
                value={f.b2}
                onChange={(e) => setF({ ...f, b2: e.target.value })}
                options={["B2B", "B2C", "Misto"]}
              />
            )}
          </Field>
          {t("receita", "Receita (k MZN)")}
          {t("ativos", "Ativos (k MZN)")}
          {t("trabalhadores", "Trabalhadores")}
          <Field label="Maturidade">
            {(a) => (
              <Select
                {...a}
                disabled={ro}
                value={f.maturidade}
                onChange={(e) => setF({ ...f, maturidade: e.target.value })}
                options={["Arranque", "Crescimento", "Maturidade"]}
              />
            )}
          </Field>
          <Field label="Intensidade de capital">
            {(a) => (
              <Select
                {...a}
                disabled={ro}
                value={f.capital}
                onChange={(e) => setF({ ...f, capital: e.target.value })}
                options={["Baixa", "Média", "Alta"]}
              />
            )}
          </Field>
          <Field label="Exportador">
            {(a) => (
              <Select
                {...a}
                disabled={ro}
                value={f.exportador}
                onChange={(e) => setF({ ...f, exportador: e.target.value })}
                options={["Não", "Sim (< 20%)", "Sim (≥ 20%)"]}
              />
            )}
          </Field>
          {t("sazonalidade", "Sazonalidade")}
        </div>
      </Card>
      <ConfirmModal
        open={alt}
        onOpenChange={setAlt}
        title="Alterar classificação"
        description="Escolha a dimensão e justifique a alteração à regra proposta."
        confirmLabel="Alterar"
        requireReason
        onConfirm={(r) =>
          act(
            { dimensaoOverride: dim === "Média" ? "Grande" : "Média", classConfirmed: false },
            {
              tipo: "Edição",
              oQue: "Dimensão alterada manualmente",
              anterior: dim,
              novo: dim === "Média" ? "Grande" : "Média",
              motivo: r,
            },
          )
        }
      >
        <p className="text-[13px] text-[var(--afi-muted)]">
          Nesta demonstração, alterna entre Média e Grande.
        </p>
      </ConfirmModal>
    </Screen>
  );
}

/* ------------------------------------------------------ 13 PEER GROUP */
export function S13() {
  const { s, act } = useHub();
  const { ro } = useScreen();
  const [geo, setGeo] = useState("Todas");
  const [dim, setDim] = useState("Todas");
  const [setor, setSetor] = useState("Todos");
  const [excl, setExcl] = useState<PeerCompany | null>(null);
  const rows = s.peers.filter(
    (p) =>
      (geo === "Todas" || p.geografia.includes(geo)) &&
      (dim === "Todas" || p.dimensao === dim) &&
      (setor === "Todos" || p.setor === setor),
  );
  const inc = s.peers.filter((p) => p.incluida).length;
  const setPeer = (id: string, patch: Partial<PeerCompany>) =>
    act((st) => ({
      peers: st.peers.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      peerConfirmed: false,
    }));
  return (
    <Screen
      n={13}
      confidence="Média"
      primary={{
        label: "Confirmar peer group",
        icon: CheckCircle2,
        disabled: inc < 5,
        disabledReason: "Mínimo de 5 pares para proteger o anonimato",
        onClick: () =>
          act(
            { peerConfirmed: true },
            {
              tipo: "Aprovação",
              oQue: `Peer group confirmado (${inc} pares)`,
              novo: s.peers
                .filter((p) => p.incluida)
                .map((p) => p.alias)
                .join(", "),
            },
          ),
      }}
      secondary={{
        label: "Limpar filtros",
        onClick: () => (setGeo("Todas"), setDim("Todas"), setSetor("Todos")),
      }}
      aside={
        <Card title="Seleção">
          <Kv k="Incluídos" v={inc} />
          <Kv k="Excluídos" v={s.peers.length - inc} />
          <Kv k="Mínimo para publicar" v="5" />
          <p className="mt-2 text-[12px] text-[var(--afi-muted)]">
            Pseudónimos gerados pela plataforma. Nunca são mostrados nomes, NUIT ou valores
            absolutos de outros clientes.
          </p>
        </Card>
      }
    >
      {inc < 5 ? (
        <Banner kind="error">
          Apenas {inc} pares incluídos. São necessários pelo menos 5 para garantir anonimato.
        </Banner>
      ) : s.peerConfirmed ? (
        <Banner kind="ok">Peer group confirmado.</Banner>
      ) : null}
      <Card title="Filtros">
        <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">
          <Field label="País / região">
            {(a) => (
              <Select
                {...a}
                value={geo}
                onChange={(e) => setGeo(e.target.value)}
                options={["Todas", "Moçambique", "Maputo", "SADC"]}
              />
            )}
          </Field>
          <Field label="Dimensão">
            {(a) => (
              <Select
                {...a}
                value={dim}
                onChange={(e) => setDim(e.target.value)}
                options={["Todas", "Micro", "Pequena", "Média", "Grande"]}
              />
            )}
          </Field>
          <Field label="Setor">
            {(a) => (
              <Select
                {...a}
                value={setor}
                onChange={(e) => setSetor(e.target.value)}
                options={["Todos", "Indústria alimentar", "Bebidas"]}
              />
            )}
          </Field>
          <Field label="Modelo de negócio">
            {(a) => <Select {...a} options={["Todos", "Produção B2B", "Produção B2C"]} />}
          </Field>
          <Field label="Intervalo temporal">
            {(a) => <Select {...a} options={["2023–2025", "2022–2024"]} />}
          </Field>
          <Field label="Similaridade mínima">
            {(a) => <Select {...a} options={["0,50", "0,75", "0,85"]} />}
          </Field>
        </div>
      </Card>
      <DataTable
        caption="Empresas comparáveis anonimizadas"
        rowKey={(p) => p.id}
        rows={rows}
        empty="Nenhum par corresponde aos filtros."
        cols={[
          { h: "Empresa (anonimizada)", r: (p) => p.alias },
          { h: "Setor", r: (p) => p.setor },
          { h: "Dimensão", r: (p) => p.dimensao },
          { h: "Geografia", r: (p) => p.geografia },
          { h: "Receita (faixa)", r: (p) => p.receitaFaixa },
          { h: "Margem EBITDA", r: (p) => pct(p.margem), num: true },
          { h: "Maturidade", r: (p) => p.maturidade },
          { h: "Similaridade", r: (p) => n1(p.similaridade * 100) + "%", num: true },
          { h: "Período", r: (p) => p.periodo },
          { h: "Qualidade", r: (p) => <ConfidenceBadge value={p.qualidade} /> },
          {
            h: "Estado",
            r: (p) =>
              p.incluida ? (
                <Btn size="sm" variant="danger" disabled={ro} onClick={() => setExcl(p)}>
                  Excluir
                </Btn>
              ) : (
                <div className="flex items-center gap-2">
                  <Btn
                    size="sm"
                    disabled={ro}
                    onClick={() => setPeer(p.id, { incluida: true, justificacao: undefined })}
                  >
                    Incluir
                  </Btn>
                  {p.justificacao ? (
                    <InfoTip label={`Justificação de ${p.alias}`} text={p.justificacao} />
                  ) : null}
                </div>
              ),
          },
        ]}
      />
      <ConfirmModal
        open={!!excl}
        onOpenChange={(o) => !o && setExcl(null)}
        title="Excluir peer"
        description={
          excl ? `Excluir ${excl.alias} do grupo comparável? A seleção fica auditável.` : undefined
        }
        confirmLabel="Excluir"
        danger
        requireReason
        onConfirm={(r) => {
          if (!excl) return;
          setPeer(excl.id, { incluida: false, justificacao: r });
          act({}, { tipo: "Edição", oQue: `${excl.alias} excluído do peer group`, motivo: r });
        }}
      />
    </Screen>
  );
}

/* -------------------------------------------------------- 14 BENCHMARK */
const BT = ["Boxplot", "Barras", "Radar", "Tendência", "Distribuição"] as const;
export function S14() {
  const { s } = useHub();
  const rows = useMemo(() => modelFor(s), [s]);
  const r25 = ratios(rows, 2025);
  const [tab, setTab] = useState<(typeof BT)[number]>("Boxplot");
  const inc = s.peers.filter((p) => p.incluida).length;
  const data = BENCH.map((b) => {
    const d = METRIC_DEFS.find((m) => m.id === b.metricId)!;
    const cliente = r25[b.metricId as keyof Ratios];
    const better = d.melhorSe === "maior";
    const q = cliente >= b.q3 ? 4 : cliente >= b.mediana ? 3 : cliente >= b.q1 ? 2 : 1;
    const pos = better ? q : 5 - q;
    return { ...b, d, cliente, pos, best: better ? b.q3 : b.q1 };
  });
  if (inc < 5)
    return (
      <Screen n={14}>
        <EmptyState
          title="Benchmark indisponível"
          text="Menos de 5 pares incluídos: os resultados não são mostrados para proteger o anonimato. Reveja o passo 13."
        />
      </Screen>
    );
  const posLabel = (p: number) =>
    ["", "4.º quartil (pior)", "3.º quartil", "2.º quartil", "1.º quartil (melhor)"][p];
  const norm = (b: (typeof data)[number]) => {
    const span = b.p90 - b.q1 || 1;
    const v = (b.cliente - b.q1) / span;
    return Math.round(Math.max(0, Math.min(1, b.d.melhorSe === "maior" ? v : 1 - v)) * 100);
  };
  return (
    <Screen
      n={14}
      confidence="Média"
      source={`Peer group anonimizado · n = ${inc} · 2025`}
      primary={{ label: "Validar benchmark", icon: CheckCircle2, onClick: () => undefined }}
      secondary={{ label: "Ver limitações", onClick: () => undefined }}
      aside={
        <Card title="Regras de anonimização">
          <ul className="list-disc space-y-1 pl-5 text-[12.5px] text-[var(--afi-muted)]">
            <li>n ≥ 5 em todos os indicadores</li>
            <li>Só estatísticas agregadas (quartis, mediana)</li>
            <li>Média só com aviso quando há outliers</li>
            <li>Mesmo segmento e mesma dimensão (média empresa)</li>
            <li>Valores normalizados para MZN 2025</li>
          </ul>
          <p className="mt-2 text-[12px] text-[var(--afi-amber)]">
            Limitação: base de pares sintética (demonstração).
          </p>
        </Card>
      }
    >
      <DataTable
        caption="Benchmark por indicador"
        rowKey={(b) => b.metricId}
        rows={data}
        cols={[
          { h: "Indicador", r: (b) => b.d.pt },
          { h: "Cliente", r: (b) => <strong>{unitFmt(b.d.unidade, b.cliente)}</strong>, num: true },
          { h: "Q1", r: (b) => unitFmt(b.d.unidade, b.q1), num: true },
          { h: "Mediana", r: (b) => unitFmt(b.d.unidade, b.mediana), num: true },
          {
            h: "Média",
            r: (b) =>
              b.outliers ? (
                <span title="Há outliers: a média não deve ser lida isoladamente">
                  {unitFmt(b.d.unidade, b.media)} <span className="text-[var(--afi-amber)]">⚠</span>
                </span>
              ) : (
                unitFmt(b.d.unidade, b.media)
              ),
            num: true,
          },
          { h: "Q3", r: (b) => unitFmt(b.d.unidade, b.q3), num: true },
          {
            h: "Melhor quartil",
            r: (b) => `${b.d.melhorSe === "maior" ? "≥" : "≤"} ${unitFmt(b.d.unidade, b.best)}`,
            num: true,
          },
          {
            h: "Posição",
            r: (b) => (
              <Badge tone={b.pos >= 3 ? "green" : b.pos === 2 ? "amber" : "red"}>
                {posLabel(b.pos)}
              </Badge>
            ),
          },
          { h: "n", r: (b) => b.n, num: true },
          { h: "Período", r: (b) => b.periodo },
        ]}
      />
      {data.some((b) => b.outliers) ? (
        <Banner kind="warn">
          Há outliers em DSO e Dívida líquida/EBITDA: use a mediana e os quartis; a média aparece
          apenas como referência.
        </Banner>
      ) : null}
      <Card>
        <Tabs tabs={BT} value={tab} onChange={setTab} label="Gráficos de benchmark" />
        <div className="mt-3" role="tabpanel" aria-label={tab}>
          {tab === "Boxplot" ? (
            <div className="grid gap-2 md:grid-cols-2">
              {data.map((b) => (
                <div key={b.metricId} className="afi-card p-3">
                  <div className="text-[12.5px] font-medium">{b.d.pt}</div>
                  <BoxPlot
                    label={b.d.pt}
                    q1={b.q1}
                    med={b.mediana}
                    q3={b.q3}
                    p90={b.p90}
                    client={b.cliente}
                    min={Math.min(b.q1, b.cliente) * 0.9}
                    max={Math.max(b.p90, b.cliente) * 1.08}
                    fmt={(v) => unitFmt(b.d.unidade, v)}
                  />
                </div>
              ))}
            </div>
          ) : tab === "Barras" ? (
            <ChartBox label="Cliente vs mediana por indicador (% da mediana)" h={300}>
              <BarChart
                data={data.map((b) => ({
                  n: b.d.pt.split(" ")[0],
                  cliente: Math.round((b.cliente / b.mediana) * 100),
                  mediana: 100,
                }))}
              >
                <CartesianGrid stroke={C.line} vertical={false} />
                <XAxis dataKey="n" {...AX} />
                <YAxis {...AX} unit="%" />
                <Tooltip {...TT} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar
                  isAnimationActive={false}
                  dataKey="cliente"
                  name="Cliente (% da mediana)"
                  fill={C.amber}
                />
                <Bar
                  isAnimationActive={false}
                  dataKey="mediana"
                  name="Mediana = 100%"
                  fill={C.blue}
                />
              </BarChart>
            </ChartBox>
          ) : tab === "Radar" ? (
            <ChartBox label="Radar de posição relativa (0 = Q1 pior, 100 = P90 melhor)" h={320}>
              <RadarChart
                data={data.map((b) => ({
                  n: b.d.pt.split(" ").slice(0, 2).join(" "),
                  cliente: norm(b),
                  mediana: 50,
                }))}
              >
                <PolarGrid stroke={C.line} />
                <PolarAngleAxis dataKey="n" tick={{ fill: "#a3b1c6", fontSize: 11 }} />
                <Radar
                  isAnimationActive={false}
                  dataKey="mediana"
                  name="Mediana"
                  stroke={C.blue}
                  fill={C.blue}
                  fillOpacity={0.1}
                />
                <Radar
                  isAnimationActive={false}
                  dataKey="cliente"
                  name="Cliente"
                  stroke={C.amber}
                  fill={C.amber}
                  fillOpacity={0.25}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </RadarChart>
            </ChartBox>
          ) : tab === "Tendência" ? (
            <ChartBox label="DSO do cliente 2023–2025 vs mediana do grupo" h={260}>
              <LineChart
                data={HIST_YEARS.map((y) => ({
                  y,
                  cliente: ratios(rows, y).dso,
                  mediana: [44, 45, 46][y - 2023],
                }))}
              >
                <CartesianGrid stroke={C.line} vertical={false} />
                <XAxis dataKey="y" {...AX} />
                <YAxis {...AX} unit=" d" />
                <Tooltip {...TT} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line
                  isAnimationActive={false}
                  dataKey="cliente"
                  name="Cliente (DSO)"
                  stroke={C.amber}
                  strokeWidth={2}
                />
                <Line
                  isAnimationActive={false}
                  dataKey="mediana"
                  name="Mediana do grupo"
                  stroke={C.blue}
                  strokeDasharray="5 3"
                />
              </LineChart>
            </ChartBox>
          ) : (
            <ChartBox label="Distribuição da margem EBITDA no grupo" h={260}>
              <BarChart
                data={["8–10%", "10–12%", "12–14%", "14–16%"].map((b, i) => ({
                  b,
                  n: s.peers.filter(
                    (p) => p.incluida && p.margem >= 8 + i * 2 && p.margem < 10 + i * 2,
                  ).length,
                  cliente: r25.margemEbitda >= 8 + i * 2 && r25.margemEbitda < 10 + i * 2 ? 1 : 0,
                }))}
              >
                <CartesianGrid stroke={C.line} vertical={false} />
                <XAxis dataKey="b" {...AX} />
                <YAxis {...AX} allowDecimals={false} />
                <Tooltip {...TT} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar isAnimationActive={false} dataKey="n" name="Pares" fill={C.blue} />
                <Bar isAnimationActive={false} dataKey="cliente" name="Cliente" fill={C.amber} />
              </BarChart>
            </ChartBox>
          )}
        </div>
      </Card>
    </Screen>
  );
}

/* ----------------------------------------------------------- 15 MARKET */
const NATURES = [
  "Todos",
  "Facto",
  "Estimativa",
  "Cenário",
  "Hipótese",
  "Não disponível",
  "Dado do cliente",
] as const;
export function S15() {
  const [nat, setNat] = useState<(typeof NATURES)[number]>("Todos");
  const rows = MARKET.filter((m) => nat === "Todos" || m.tipo === nat);
  return (
    <Screen
      n={15}
      confidence="Baixa"
      primary={{ label: "Registar avaliação de mercado", icon: Save, onClick: () => undefined }}
      secondary={{ label: "Pedir fonte autorizada", onClick: () => undefined }}
    >
      <Banner kind="warn">
        Dados macro e setoriais reais são integração futura com fontes autorizadas. Os valores
        abaixo são ilustrativos e estão marcados pela natureza.
      </Banner>
      <Tabs tabs={NATURES} value={nat} onChange={setNat} label="Filtrar por natureza" />
      <DataTable
        caption="Fundamentos externos"
        rowKey={(m) => m.secao}
        rows={rows}
        empty="Sem itens desta natureza."
        cols={[
          { h: "Secção", r: (m) => <strong>{m.secao}</strong> },
          { h: "Descrição", r: (m) => <span className="block min-w-[220px]">{m.texto}</span> },
          { h: "Valor", r: (m) => m.valor },
          { h: "Natureza", r: (m) => <NatureBadge n={m.tipo} /> },
          {
            h: "Fonte",
            r: (m) => <span className="text-[12px] text-[var(--afi-muted)]">{m.fonte}</span>,
          },
          { h: "Período", r: (m) => m.periodo },
          { h: "Geografia", r: (m) => m.geografia },
          {
            h: "Confiança",
            r: (m) => <ConfidenceBadge value={m.confianca as "Alta" | "Média" | "Baixa"} />,
          },
        ]}
      />
    </Screen>
  );
}

/* ------------------------------------------------------ 16 ASSUMPTIONS */
export function S16() {
  const { s, act } = useHub();
  const { ro } = useScreen();
  const [sel, setSel] = useState<Assumption | null>(null);
  const [draft, setDraft] = useState<Assumption | null>(null);
  const missing = s.assumptions.filter((a) => !a.justificacao || !a.invalidacao);
  return (
    <Screen
      n={16}
      confidence="Média"
      primary={{
        label: "Aprovar pressupostos",
        icon: CheckCircle2,
        onClick: () =>
          act(
            {},
            { tipo: "Aprovação", oQue: `${s.assumptions.length} pressupostos aprovados` },
            true,
          ),
        confirm: {
          title: "Aprovar pressupostos?",
          description: "Os pressupostos ficam bloqueados nesta versão.",
        },
      }}
      secondary={{
        label: "Repor valores iniciais",
        onClick: () =>
          act({ assumptions: ASSUMPTIONS }, { tipo: "Edição", oQue: "Pressupostos repostos" }),
      }}
    >
      {missing.length ? (
        <Banner kind="warn">
          {missing.length} driver(s) sem justificação ou condição de invalidação:{" "}
          {missing.map((m) => m.driver).join(", ")}.
        </Banner>
      ) : null}
      <DataTable
        caption="Drivers e pressupostos"
        rowKey={(a) => a.id}
        rows={s.assumptions}
        onRow={(a) => setSel(a)}
        rowClass={(a) =>
          !a.justificacao || !a.invalidacao ? "bg-[rgba(251,191,36,.05)]" : undefined
        }
        cols={[
          { h: "Driver", r: (a) => <strong>{a.driver}</strong> },
          { h: "Valor", r: (a) => n1(a.valor), num: true },
          { h: "Unidade", r: (a) => a.unidade },
          { h: "Período", r: (a) => a.periodo },
          { h: "Fonte", r: (a) => <span className="text-[12px]">{a.fonte}</span> },
          {
            h: "Justificação",
            r: (a) => a.justificacao || <span className="text-[var(--afi-amber)]">Em falta</span>,
          },
          { h: "Confiança", r: (a) => <ConfidenceBadge value={a.confianca} /> },
          { h: "Responsável", r: (a) => a.responsavel },
          {
            h: "Invalida se",
            r: (a) => a.invalidacao || <span className="text-[var(--afi-amber)]">Em falta</span>,
          },
          {
            h: "",
            r: (a) => (
              <Btn
                size="sm"
                disabled={ro}
                onClick={(e) => {
                  e.stopPropagation();
                  setDraft(a);
                }}
              >
                Editar
              </Btn>
            ),
          },
        ]}
      />
      <Drawer
        open={!!sel}
        onOpenChange={(o) => !o && setSel(null)}
        title={sel ? `Driver · ${sel.driver}` : ""}
      >
        {sel ? (
          <>
            {Object.entries({
              Valor: `${n1(sel.valor)} ${sel.unidade}`,
              Período: sel.periodo,
              Fonte: sel.fonte,
              Justificação: sel.justificacao || "—",
              Responsável: sel.responsavel,
              "Condição de invalidação": sel.invalidacao || "—",
            }).map(([a, b]) => (
              <Kv key={a} k={a} v={b} />
            ))}
            <ConfidenceBadge value={sel.confianca} />
            <h4 className="pt-2 font-semibold">Histórico de alterações</h4>
            <ul className="text-[12.5px] text-[var(--afi-muted)]">
              {s.audit
                .filter((e) => e.oQue.includes(sel.driver))
                .map((e) => (
                  <li key={e.id}>
                    {e.quando} · {e.anterior} → {e.novo} · {e.motivo}
                  </li>
                ))}
            </ul>
          </>
        ) : null}
      </Drawer>
      <Modal
        open={!!draft}
        onOpenChange={(o) => !o && setDraft(null)}
        title={draft ? `Editar driver · ${draft.driver}` : ""}
        description="Alterações a pressupostos exigem justificação e ficam auditadas."
        footer={
          <>
            <Btn onClick={() => setDraft(null)}>Cancelar</Btn>
            <Btn
              variant="primary"
              disabled={!draft || draft.justificacao.trim().length < 5}
              onClick={() => {
                if (!draft) return;
                const old = s.assumptions.find((a) => a.id === draft.id)!;
                act(
                  (st) => ({
                    assumptions: st.assumptions.map((a) => (a.id === draft.id ? draft : a)),
                  }),
                  {
                    tipo: "Edição",
                    oQue: `Driver ${draft.driver} alterado`,
                    anterior: n1(old.valor),
                    novo: n1(draft.valor),
                    motivo: draft.justificacao,
                    fonte: draft.fonte,
                  },
                );
                setDraft(null);
              }}
            >
              Guardar
            </Btn>
          </>
        }
      >
        {draft ? (
          <>
            <Field label={`Valor (${draft.unidade})`}>
              {(a) => (
                <Input
                  {...a}
                  type="number"
                  value={draft.valor}
                  onChange={(e) => setDraft({ ...draft, valor: Number(e.target.value) })}
                />
              )}
            </Field>
            <Field label="Fonte">
              {(a) => (
                <Input
                  {...a}
                  value={draft.fonte}
                  onChange={(e) => setDraft({ ...draft, fonte: e.target.value })}
                />
              )}
            </Field>
            <Field
              label="Justificação"
              required
              error={draft.justificacao.trim().length < 5 && "Obrigatória (mín. 5 caracteres)."}
            >
              {(a) => (
                <Textarea
                  {...a}
                  value={draft.justificacao}
                  onChange={(e) => setDraft({ ...draft, justificacao: e.target.value })}
                />
              )}
            </Field>
            <Field label="Condição de invalidação">
              {(a) => (
                <Input
                  {...a}
                  value={draft.invalidacao}
                  onChange={(e) => setDraft({ ...draft, invalidacao: e.target.value })}
                />
              )}
            </Field>
            <Field label="Confiança">
              {(a) => (
                <Select
                  {...a}
                  value={draft.confianca}
                  onChange={(e) =>
                    setDraft({ ...draft, confianca: e.target.value as Assumption["confianca"] })
                  }
                  options={["Alta", "Média", "Baixa"]}
                />
              )}
            </Field>
          </>
        ) : null}
      </Modal>
    </Screen>
  );
}

/* -------------------------------------------------------- 17 SCENARIOS */
const DRV: { k: keyof Scenario["drivers"]; l: string; u: string }[] = [
  { k: "crescimento", l: "Crescimento da receita", u: "% a/a" },
  { k: "margemBruta", l: "Margem bruta", u: "%" },
  { k: "opexPct", l: "OpEx", u: "% receita" },
  { k: "capexPct", l: "Capex", u: "% receita" },
  { k: "dso", l: "DSO", u: "dias" },
  { k: "dio", l: "DIO", u: "dias" },
  { k: "dpo", l: "DPO", u: "dias" },
];
export function S17() {
  const { s, act } = useHub();
  const { ro } = useScreen();
  const [switchTo, setSwitchTo] = useState<ScenarioId | null>(null);
  const total = s.scenarios.reduce((a, x) => a + x.probabilidade, 0);
  const w = wacc(s.waccIn).wacc;
  const results = s.scenarios.map((sc) => {
    const rows = modelFor(s, { scenario: sc.id });
    const last = byYear(rows, 2030);
    return {
      sc,
      receita: last.receita,
      ebitda: last.ebitda,
      caixaMin: Math.min(...rows.filter((r) => r.ano >= 2026).map((r) => r.caixaFinal)),
      divida: last.divida,
      need: fundingNeed(rows),
      equity: dcf(rows, w, s.g).equity,
    };
  });
  const setDrv = (id: ScenarioId, key: keyof Scenario["drivers"], v: number) =>
    act((st) => ({
      scenarios: st.scenarios.map((x) =>
        x.id === id ? { ...x, drivers: { ...x.drivers, [key]: v } } : x,
      ),
    }));
  return (
    <Screen
      n={17}
      primary={{
        label: "Guardar versão",
        icon: Save,
        disabled: total !== 100,
        disabledReason: "Probabilidades devem somar 100%",
        onClick: () =>
          act(
            {},
            {
              tipo: "Edição",
              oQue: "Versão de cenários guardada",
              novo: s.scenarios.map((x) => `${x.nome} ${x.probabilidade}%`).join(" · "),
            },
            true,
          ),
      }}
      secondary={{
        label: "Copiar base para otimista",
        icon: Copy,
        onClick: () =>
          act(
            (st) => ({
              scenarios: st.scenarios.map((x) =>
                x.id === "otimista" && !x.bloqueado
                  ? { ...x, drivers: { ...st.scenarios[1]!.drivers } }
                  : x,
              ),
            }),
            { tipo: "Edição", oQue: "Cenário base copiado para otimista" },
          ),
      }}
    >
      {total !== 100 ? (
        <Banner kind="error">As probabilidades somam {total}%. Devem somar 100%.</Banner>
      ) : null}
      <div className="grid gap-3 lg:grid-cols-3">
        {s.scenarios.map((sc) => (
          <Card
            key={sc.id}
            title={
              <span className="flex items-center gap-2">
                <span className="afi-proj">{sc.nome}</span>
                {s.scenarioSel === sc.id ? <Badge tone="violet">Em uso no modelo</Badge> : null}
              </span>
            }
            actions={
              <Btn
                size="sm"
                icon={sc.bloqueado ? Lock : LockOpen}
                disabled={ro}
                aria-pressed={sc.bloqueado}
                onClick={() =>
                  act(
                    (st) => ({
                      scenarios: st.scenarios.map((x) =>
                        x.id === sc.id ? { ...x, bloqueado: !x.bloqueado } : x,
                      ),
                    }),
                    {
                      tipo: "Bloqueio",
                      oQue: `Cenário ${sc.nome} ${sc.bloqueado ? "desbloqueado" : "bloqueado"}`,
                    },
                  )
                }
              >
                {sc.bloqueado ? "Bloqueado" : "Bloquear"}
              </Btn>
            }
          >
            <div className="space-y-2">
              {DRV.map((d) => (
                <Field key={d.k} label={`${d.l} (${d.u})`}>
                  {(a) => (
                    <Input
                      {...a}
                      type="number"
                      step="0.5"
                      disabled={ro || sc.bloqueado}
                      value={sc.drivers[d.k]}
                      onChange={(e) => setDrv(sc.id, d.k, Number(e.target.value))}
                    />
                  )}
                </Field>
              ))}
              <Field label="Probabilidade (%)" error={total !== 100 && "Σ ≠ 100%"}>
                {(a) => (
                  <Input
                    {...a}
                    type="number"
                    disabled={ro || sc.bloqueado}
                    value={sc.probabilidade}
                    onChange={(e) =>
                      act((st) => ({
                        scenarios: st.scenarios.map((x) =>
                          x.id === sc.id ? { ...x, probabilidade: Number(e.target.value) } : x,
                        ),
                      }))
                    }
                  />
                )}
              </Field>
              {s.scenarioSel !== sc.id ? (
                <Btn size="sm" disabled={ro} onClick={() => setSwitchTo(sc.id)}>
                  Usar no modelo
                </Btn>
              ) : null}
            </div>
          </Card>
        ))}
      </div>
      <Card title="Comparação de impacto (2030 e período 2026–2030)">
        <DataTable
          caption="Comparação de cenários"
          rowKey={(r) => r.sc.id}
          rows={results}
          cols={[
            { h: "Cenário", r: (r) => <span className="afi-proj font-semibold">{r.sc.nome}</span> },
            { h: "Receita 2030", r: (r) => mzn(r.receita), num: true },
            { h: "EBITDA 2030", r: (r) => mzn(r.ebitda), num: true },
            {
              h: "Caixa mínima",
              r: (r) => (
                <span className={r.caixaMin < 0 ? "text-[var(--afi-red)]" : ""}>
                  {mzn(r.caixaMin)}
                </span>
              ),
              num: true,
            },
            { h: "Dívida 2030", r: (r) => mzn(r.divida), num: true },
            { h: "Necessidade de financiamento", r: (r) => mzn(r.need), num: true },
            { h: "Valuation (equity, DCF)", r: (r) => mzn(r.equity), num: true },
            { h: "Prob.", r: (r) => `${r.sc.probabilidade}%`, num: true },
          ]}
        />
        {total === 100 ? (
          <p className="mt-2 text-[12.5px] text-[var(--afi-muted)]">
            Valor ponderado pela probabilidade (equity):{" "}
            {mzn(results.reduce((a, r) => a + (r.equity * r.sc.probabilidade) / 100, 0))}.
          </p>
        ) : null}
      </Card>
      <ConfirmModal
        open={!!switchTo}
        onOpenChange={(o) => !o && setSwitchTo(null)}
        title="Alterar cenário"
        description={`O modelo e todas as abas passam a usar o cenário «${s.scenarios.find((x) => x.id === switchTo)?.nome}».`}
        confirmLabel="Alterar cenário"
        onConfirm={() =>
          switchTo &&
          act(
            { scenarioSel: switchTo },
            {
              tipo: "Edição",
              oQue: "Cenário do modelo alterado",
              anterior: s.scenarioSel,
              novo: switchTo,
            },
          )
        }
      />
    </Screen>
  );
}

/* ---------------------------------------------------------- 18 REVENUE */
export function S18() {
  const { s } = useHub();
  const rows = useMemo(() => modelFor(s), [s]);
  const r25 = byYear(rows, 2025).receita;
  const r26 = byYear(rows, 2026).receita;
  const v = (s.assumptions.find((a) => a.id === "A1")?.valor ?? 0) / 100;
  const p = (s.assumptions.find((a) => a.id === "A2")?.valor ?? 0) / 100;
  const vol = r25 * v;
  const preco = r25 * (1 + v) * p;
  const mix = r26 - r25 - vol - preco;
  const cap = 30_000;
  const segs = SEGMENTS.map((g) => ({
    ...g,
    receita: r25 * g.peso,
    unidades: (r25 * g.peso) / g.preco,
  }));
  const tons = segs.reduce((a, g) => a + g.unidades, 0);
  return (
    <Screen
      n={18}
      confidence="Média"
      primary={{ label: "Guardar receita", icon: Save, onClick: () => undefined }}
      secondary={{ label: "Editar volume e preço (passo 16)", onClick: () => undefined }}
    >
      <Grid cols={4}>
        <MetricCard label="Receita 2025 (histórico)" value={mzn(r25)} />
        <MetricCard
          label="Receita 2026 (estimativa)"
          value={mzn(r26)}
          sub={signed((r26 / r25 - 1) * 100, (n) => pct(n))}
        />
        <MetricCard
          label="Volume 2025"
          value={`${n0(tons)} t`}
          sub="Toneladas (derivado: receita / preço)"
        />
        <MetricCard
          label="Utilização da capacidade"
          value={pct((tons / cap) * 100)}
          sub={`Capacidade instalada ${n0(cap)} t (dado do cliente)`}
          tone={tons / cap > 0.85 ? "warn" : undefined}
        />
      </Grid>
      <Grid cols={2}>
        <Card title="Receita por segmento 2025 (mix)">
          <DataTable
            caption="Segmentos"
            rowKey={(g) => g.nome}
            rows={segs}
            cols={[
              { h: "Segmento", r: (g) => g.nome },
              { h: "Mix", r: (g) => pct(g.peso * 100), num: true },
              { h: "Preço médio (k MZN/t)", r: (g) => n1(g.preco), num: true },
              { h: "Unidades (t)", r: (g) => n0(g.unidades), num: true },
              { h: "Receita (k MZN)", r: (g) => k(g.receita), num: true },
            ]}
          />
        </Card>
        <Card title="Ponte de receita 2025 → 2026 (M MZN)">
          <Waterfall
            label="Ponte de receita: volume, preço, mix, câmbio, aquisições"
            steps={[
              { name: "2025", value: r25, total: true },
              { name: "Volume", value: vol },
              { name: "Preço", value: preco },
              { name: "Mix", value: mix },
              { name: "Câmbio", value: 0 },
              { name: "Aquisições", value: 0 },
              { name: "2026", value: r26, total: true },
            ]}
          />
        </Card>
      </Grid>
      <Card title="Receita histórica e previsão (M MZN)">
        <ChartBox label="Receita 2023–2030 por tipo de período" h={240}>
          <BarChart
            data={rows.map((r) => ({
              ano: r.ano,
              h: periodType(r.ano) === "Histórico" ? r.receita / 1000 : 0,
              e: periodType(r.ano) === "Estimativa" ? r.receita / 1000 : 0,
              p: periodType(r.ano) === "Projeção" ? r.receita / 1000 : 0,
            }))}
          >
            <CartesianGrid stroke={C.line} vertical={false} />
            <XAxis dataKey="ano" {...AX} />
            <YAxis {...AX} />
            <Tooltip {...TT} formatter={(v: number) => `${n1(v)} M MZN`} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar isAnimationActive={false} dataKey="h" stackId="r" name="Histórico" fill={C.blue} />
            <Bar
              isAnimationActive={false}
              dataKey="e"
              stackId="r"
              name="Estimativa"
              fill={C.amber}
            />
            <Bar
              isAnimationActive={false}
              dataKey="p"
              stackId="r"
              name="Projeção"
              fill={C.violet}
            />
          </BarChart>
        </ChartBox>
      </Card>
    </Screen>
  );
}

/* ---------------------------------------------------------- 19 MARGINS */
export function S19() {
  const { s } = useHub();
  const rows = useMemo(() => modelFor(s), [s]);
  const a = byYear(rows, 2025);
  const b = byYear(rows, 2026);
  const segs = SEGMENTS.map((g) => {
    const rec = a.receita * g.peso;
    const cogs = rec * (1 - g.margem);
    return { ...g, rec, cogs, gp: rec - cogs, unit: (cogs / rec) * g.preco };
  });
  const gmA = a.lucroBruto / a.receita;
  const gmB = b.lucroBruto / b.receita;
  const incr = (b.lucroBruto - a.lucroBruto) / (b.receita - a.receita);
  return (
    <Screen
      n={19}
      confidence="Média"
      primary={{ label: "Guardar margens", icon: Save, onClick: () => undefined }}
      secondary={{ label: "Ver COGS por segmento", onClick: () => undefined }}
    >
      <Grid cols={4}>
        <MetricCard label="Lucro bruto 2025" value={mzn(a.lucroBruto)} />
        <MetricCard
          label="Margem bruta 2025 → 2026"
          value={`${pct(gmA * 100)} → ${pct(gmB * 100)}`}
        />
        <MetricCard
          label="Margem incremental 2026"
          value={pct(incr * 100)}
          sub="Δ Lucro bruto / Δ Receita"
        />
        <MetricCard
          label="Custos fixos / variáveis (COGS)"
          value="25% / 75%"
          sub="Divisão ilustrativa (demo)"
        />
      </Grid>
      <Card title="COGS por segmento 2025">
        <DataTable
          caption="COGS por segmento"
          rowKey={(g) => g.nome}
          rows={segs}
          cols={[
            { h: "Segmento", r: (g) => g.nome },
            { h: "Receita (k MZN)", r: (g) => k(g.rec), num: true },
            { h: "COGS (k MZN)", r: (g) => k(g.cogs), num: true },
            { h: "Custo unitário (k MZN/t)", r: (g) => n1(g.unit), num: true },
            { h: "Lucro bruto (k MZN)", r: (g) => k(g.gp), num: true },
            { h: "Margem bruta", r: (g) => pct(g.margem * 100), num: true },
          ]}
        />
        <p className="mt-2 text-[12px] text-[var(--afi-dim)]">
          Margens por segmento são dados do cliente (demo); a soma ponderada difere ligeiramente da
          margem consolidada por custos não alocados.
        </p>
      </Card>
      <Grid cols={2}>
        <Card title="Ponte de margem bruta 2025 → 2026 (pp)">
          <Waterfall
            label="Ponte de margem bruta"
            steps={[
              { name: "2025", value: gmA * 100_000, total: true },
              { name: "Preço", value: 1.2 * 1000 },
              { name: "Custo matérias", value: (gmB - gmA) * 100_000 - 1.2 * 1000 - 0.3 * 1000 },
              { name: "Mix", value: 0.3 * 1000 },
              { name: "2026", value: gmB * 100_000, total: true },
            ]}
          />
          <p className="text-[12px] text-[var(--afi-dim)]">
            Eixo em pontos percentuais. Decomposição ilustrativa.
          </p>
        </Card>
        <Card title="Margem bruta 2023–2030">
          <ChartBox label="Margem bruta por ano" h={240}>
            <LineChart
              data={rows.map((r) => ({ ano: r.ano, m: (r.lucroBruto / r.receita) * 100 }))}
            >
              <CartesianGrid stroke={C.line} vertical={false} />
              <XAxis dataKey="ano" {...AX} />
              <YAxis {...AX} unit="%" domain={[25, 33]} />
              <Tooltip {...TT} formatter={(v: number) => pct(v)} />
              <ReferenceLine x={2025.5} stroke={C.gray} />
              <Line
                isAnimationActive={false}
                dataKey="m"
                name="Margem bruta"
                stroke={C.green}
                strokeWidth={2}
              />
            </LineChart>
          </ChartBox>
        </Card>
      </Grid>
    </Screen>
  );
}

/* ------------------------------------------------------------- 20 OPEX */
const OPEX_SPLIT = [
  { n: "Salários", w: 0.36 },
  { n: "Marketing", w: 0.12 },
  { n: "Tecnologia", w: 0.08 },
  { n: "R&D", w: 0.03 },
  { n: "Despesas administrativas", w: 0.21 },
  { n: "Logística (SG&A)", w: 0.2 },
];
const NONREC = [
  { id: "M6", d: "Indemnização litígio laboral (conta 68.8)", v: 6_200 },
  { id: "M7", d: "Ganho na venda de viatura (conta 78.1)", v: -2_100 },
];
export function S20() {
  const { s, act } = useHub();
  const { ro } = useScreen();
  const rows = useMemo(() => modelFor(s), [s]);
  const r25 = byYear(rows, 2025);
  const adj = NONREC.filter((n) => s.nonRecurring.includes(n.id)).reduce((a, n) => a + n.v, 0);
  return (
    <Screen
      n={20}
      confidence="Média"
      primary={{ label: "Guardar OpEx", icon: Save, onClick: () => undefined }}
      secondary={{
        label: "Limpar não recorrentes",
        onClick: () =>
          act({ nonRecurring: [] }, { tipo: "Edição", oQue: "Itens não recorrentes limpos" }),
      }}
    >
      <Grid cols={4}>
        <MetricCard
          label="OpEx 2025"
          value={mzn(r25.opex)}
          sub={`${pct((r25.opex / r25.receita) * 100)} da receita`}
        />
        <MetricCard label="Benchmark (mediana)" value="17,0%" sub="OpEx / receita · n = 6" />
        <MetricCard label="EBITDA reportado 2025" value={mzn(r25.ebitda)} />
        <MetricCard
          label="EBITDA normalizado 2025"
          value={mzn(r25.ebitda + adj)}
          sub={adj ? `Ajuste ${signed(adj, k)} k MZN` : "Sem ajustes"}
          tone={adj ? "warn" : undefined}
        />
      </Grid>
      <Grid cols={2}>
        <Card title="Decomposição do OpEx 2025">
          <DataTable
            caption="OpEx por natureza"
            rowKey={(o) => o.n}
            rows={OPEX_SPLIT}
            cols={[
              { h: "Rubrica", r: (o) => o.n },
              { h: "k MZN", r: (o) => k(r25.opex * o.w), num: true },
              { h: "% receita", r: (o) => pct(((r25.opex * o.w) / r25.receita) * 100), num: true },
            ]}
          />
          <p className="mt-2 text-[12px] text-[var(--afi-dim)]">Repartição ilustrativa (demo).</p>
        </Card>
        <Card title="OpEx em % da receita: histórico e projeção">
          <ChartBox label="OpEx em percentagem da receita" h={240}>
            <BarChart
              data={rows.map((r) => ({
                ano: r.ano,
                v: (r.opex / r.receita) * 100,
                t: periodType(r.ano),
              }))}
            >
              <CartesianGrid stroke={C.line} vertical={false} />
              <XAxis dataKey="ano" {...AX} />
              <YAxis {...AX} unit="%" domain={[15, 19]} />
              <Tooltip {...TT} formatter={(v: number) => pct(v)} />
              <ReferenceLine
                y={17}
                stroke={C.gray}
                strokeDasharray="4 3"
                label={{ value: "mediana 17%", fill: "#a3b1c6", fontSize: 10 }}
              />
              <Bar isAnimationActive={false} dataKey="v" name="OpEx % receita" fill={C.violet} />
            </BarChart>
          </ChartBox>
        </Card>
      </Grid>
      <Card title="Itens não recorrentes">
        <DataTable
          caption="Itens não recorrentes"
          rowKey={(n) => n.id}
          rows={NONREC}
          cols={[
            { h: "Item", r: (n) => n.d },
            { h: "Efeito no EBITDA (k MZN)", r: (n) => signed(n.v, k), num: true },
            {
              h: "Não recorrente",
              r: (n) => (
                <input
                  type="checkbox"
                  aria-label={`Marcar ${n.d} como não recorrente`}
                  disabled={ro}
                  checked={s.nonRecurring.includes(n.id)}
                  onChange={(e) =>
                    act(
                      (st) => ({
                        nonRecurring: e.target.checked
                          ? [...st.nonRecurring, n.id]
                          : st.nonRecurring.filter((x) => x !== n.id),
                      }),
                      {
                        tipo: "Edição",
                        oQue: `${n.d}: ${e.target.checked ? "marcado" : "desmarcado"} como não recorrente`,
                      },
                    )
                  }
                />
              ),
            },
          ]}
        />
      </Card>
    </Screen>
  );
}

/* ---------------------------------------------------------- 21 PP&E */
export function S21() {
  const { s } = useHub();
  const rows = useMemo(() => modelFor(s), [s]);
  const data = rows.map((r) => {
    const inicial = r.ppe - r.capex + r.da;
    return {
      ano: r.ano,
      inicial,
      capex: r.capex,
      manut: r.capex * 0.6,
      exp: r.capex * 0.4,
      alien: 0,
      dep: r.da,
      imp: 0,
      final: r.ppe,
    };
  });
  const ok = data.every(
    (d) => Math.abs(d.inicial + d.capex - d.alien - d.dep - d.imp - d.final) < 1,
  );
  return (
    <Screen
      n={21}
      primary={{ label: "Guardar PP&E", icon: Save, onClick: () => undefined }}
      secondary={{ label: "Registar imparidade", onClick: () => undefined }}
    >
      <Banner kind={ok ? "ok" : "error"}>
        Check: PP&E inicial + capex − alienações − depreciação − imparidade = PP&E final ·{" "}
        {ok ? "reconciliado em todos os anos" : "diferença detetada"}.
      </Banner>
      <Grid cols={4}>
        <MetricCard
          label="Vida útil média implícita"
          value={`${n1(1 / 0.09)} anos`}
          sub="1 / taxa de depreciação (9%)"
        />
        <MetricCard
          label="Capex 2026–2030"
          value={mzn(rows.filter((r) => r.ano >= 2026).reduce((a, r) => a + r.capex, 0))}
        />
        <MetricCard
          label="Manutenção / expansão"
          value="60% / 40%"
          sub="Plano de negócio D10 (demo)"
        />
        <MetricCard
          label="Capex / D&A 2025"
          value={x(byYear(rows, 2025).capex / byYear(rows, 2025).da)}
        />
      </Grid>
      <DataTable
        caption="Roll-forward de PP&E (k MZN)"
        rowKey={(d) => String(d.ano)}
        rows={data}
        cols={[
          {
            h: "Ano",
            r: (d) => (
              <span
                className={
                  periodType(d.ano) === "Histórico"
                    ? "afi-hist"
                    : periodType(d.ano) === "Estimativa"
                      ? "afi-est"
                      : "afi-proj"
                }
              >
                {d.ano}
              </span>
            ),
          },
          { h: "Tipo", r: (d) => <PeriodBadge tipo={periodType(d.ano)} /> },
          { h: "PP&E inicial", r: (d) => k(d.inicial), num: true },
          { h: "+ Capex", r: (d) => k(d.capex), num: true },
          { h: "  manutenção", r: (d) => k(d.manut), num: true },
          { h: "  expansão", r: (d) => k(d.exp), num: true },
          { h: "− Alienações", r: (d) => k(d.alien), num: true },
          { h: "− Depreciação", r: (d) => k(d.dep), num: true },
          { h: "− Imparidade", r: (d) => k(d.imp), num: true },
          { h: "PP&E final", r: (d) => <strong>{k(d.final)}</strong>, num: true },
        ]}
      />
    </Screen>
  );
}

/* --------------------------------------------------- 22 WORKING CAPITAL */
export function S22() {
  const { s } = useHub();
  const rows = useMemo(() => modelFor(s), [s]);
  const sc = s.scenarios.find((x) => x.id === s.scenarioSel)!;
  const [sim, setSim] = useState({ dso: sc.drivers.dso, dio: sc.drivers.dio, dpo: sc.drivers.dpo });
  const r26 = byYear(rows, 2026);
  const nwc = (dso: number, dio: number, dpo: number) =>
    (r26.receita * dso) / 365 + (r26.cogs * dio) / 365 - (r26.cogs * dpo) / 365;
  const delta = nwc(r26.dso, r26.dio, r26.dpo) - nwc(sim.dso, sim.dio, sim.dpo);
  return (
    <Screen
      n={22}
      primary={{ label: "Guardar fundo de maneio", icon: Save, onClick: () => undefined }}
      secondary={{
        label: "Repor simulador",
        onClick: () => setSim({ dso: sc.drivers.dso, dio: sc.drivers.dio, dpo: sc.drivers.dpo }),
      }}
    >
      <DataTable
        caption="Fundo de maneio (Working Capital), k MZN"
        rowKey={(r) => String(r.ano)}
        rows={rows}
        cols={[
          { h: "Ano", r: (r) => <PeriodBadge tipo={periodType(r.ano)} /> },
          { h: "", r: (r) => r.ano },
          { h: "Clientes (AR)", r: (r) => k(r.clientes), num: true },
          { h: "Inventário", r: (r) => k(r.inventario), num: true },
          { h: "Fornecedores (AP)", r: (r) => k(r.fornecedores), num: true },
          { h: "Outros AC / PC", r: () => "0 / 0", num: true },
          {
            h: "NTC (necessidades de fundo de maneio)",
            r: (r) => k(r.clientes + r.inventario - r.fornecedores),
            num: true,
          },
          {
            h: "Δ fundo de maneio",
            r: (r) => k(r.varClientes + r.varInventario - r.varFornecedores),
            num: true,
          },
          { h: "DSO", r: (r) => days(r.dso), num: true },
          { h: "DIO", r: (r) => days(r.dio), num: true },
          { h: "DPO", r: (r) => days(r.dpo), num: true },
          { h: "Ciclo de conversão", r: (r) => days(r.dso + r.dio - r.dpo), num: true },
        ]}
      />
      <Card title="Simulador: impacto no caixa de 2026">
        <div className="grid gap-4 md:grid-cols-[1fr_280px]">
          <div className="space-y-4">
            {(["dso", "dio", "dpo"] as const).map((key) => (
              <Field
                key={key}
                label={`${key.toUpperCase()} — ${key === "dso" ? "Prazo Médio de Recebimento" : key === "dio" ? "Dias de Inventário" : "Prazo Médio de Pagamento"}: ${sim[key]} dias`}
              >
                {(a) => (
                  <input
                    {...a}
                    type="range"
                    className="afi-range"
                    min={20}
                    max={110}
                    value={sim[key]}
                    onChange={(e) => setSim({ ...sim, [key]: Number(e.target.value) })}
                  />
                )}
              </Field>
            ))}
          </div>
          <div className="afi-card grid place-items-center p-4 text-center">
            <div className="text-[12px] text-[var(--afi-muted)]">Impacto no caixa 2026</div>
            <div
              className={`num !text-center text-[26px] font-semibold ${delta >= 0 ? "text-[var(--afi-green)]" : "text-[var(--afi-red)]"}`}
            >
              {signed(delta / 1000, (v) => `${n1(v)} M MZN`)}
            </div>
            <div className="mt-1 text-[12px] text-[var(--afi-muted)]">
              Ciclo de conversão: {days(sim.dso + sim.dio - sim.dpo)} (base{" "}
              {days(r26.dso + r26.dio - r26.dpo)})
            </div>
            <div className="mt-2 text-[11px] text-[var(--afi-dim)]">
              Simulação; não altera o modelo.
            </div>
          </div>
        </div>
      </Card>
    </Screen>
  );
}

/* ------------------------------------------------------------- 23 DEBT */
export function S23() {
  const { s } = useHub();
  const rows = useMemo(() => modelFor(s), [s]);
  const r = (y: number) => ratios(rows, y);
  const maturities = [2026, 2027, 2028, 2029].map((y) => ({
    y,
    v: DEBT.filter((d) => d.maturidade.startsWith(String(y))).reduce((a, d) => a + d.saldo, 0),
  }));
  return (
    <Screen
      n={23}
      confidence="Alta"
      primary={{ label: "Guardar dívida", icon: Save, onClick: () => undefined }}
      secondary={{
        label: "Adicionar empréstimo",
        onClick: () => undefined,
        disabled: true,
        disabledReason: "Integração futura",
      }}
    >
      <DataTable
        caption="Mapa de dívida (k MZN)"
        rowKey={(d) => d.id}
        rows={DEBT}
        cols={[
          { h: "Instrumento", r: (d) => d.instrumento },
          { h: "Credor", r: (d) => d.credor },
          { h: "Saldo", r: (d) => k(d.saldo), num: true },
          { h: "Moeda", r: (d) => d.moeda },
          { h: "Taxa", r: (d) => pct(d.taxa), num: true },
          { h: "Maturidade", r: (d) => d.maturidade },
          { h: "Prestação mensal", r: (d) => k(d.prestacao), num: true },
          { h: "Garantia", r: (d) => d.garantia },
          { h: "Covenant", r: (d) => d.covenant },
          { h: "Juros/ano (est.)", r: (d) => k((d.saldo * d.taxa) / 100), num: true },
        ]}
      />
      <Card title="Indicadores e covenants">
        <DataTable
          caption="Indicadores de dívida por ano"
          rowKey={(y) => String(y)}
          rows={yrs(2023)}
          cols={[
            { h: "Ano", r: (y) => <PeriodBadge tipo={periodType(y)} /> },
            { h: "", r: (y) => y },
            {
              h: "Dívida líquida",
              r: (y) => mzn(byYear(rows, y).divida - byYear(rows, y).caixa),
              num: true,
            },
            {
              h: "Dívida líq./EBITDA",
              r: (y) => (
                <span className={r(y).dividaLiquidaEbitda > 2.5 ? "text-[var(--afi-red)]" : ""}>
                  {x(r(y).dividaLiquidaEbitda)}
                  {r(y).dividaLiquidaEbitda > 2.5 ? " ✗ covenant" : ""}
                </span>
              ),
              num: true,
            },
            { h: "Cobertura de juros", r: (y) => x(r(y).coberturaJuros), num: true },
            {
              h: "DSCR",
              r: (y) => (
                <span className={r(y).dscr < 1.2 ? "text-[var(--afi-red)]" : ""}>
                  {x(r(y).dscr)}
                  {r(y).dscr < 1.2 ? " ✗ covenant" : ""}
                </span>
              ),
              num: true,
            },
            { h: "Dívida/Capital", r: (y) => x(r(y).dividaCapital), num: true },
            { h: "Amortização", r: (y) => k(byYear(rows, y).amortizacao), num: true },
            { h: "Juros", r: (y) => k(byYear(rows, y).juros), num: true },
          ]}
        />
        <p className="mt-2 text-[12px] text-[var(--afi-dim)]">
          Covenants: Dívida líquida/EBITDA ≤ 2,5x; DSCR ≥ 1,2x. Taxa média do modelo{" "}
          {pct(RATE * 100)}.
        </p>
      </Card>
      <Card title="Perfil de maturidades (saldo a vencer, k MZN)">
        <ChartBox label="Maturidades por ano" h={200}>
          <BarChart data={maturities}>
            <CartesianGrid stroke={C.line} vertical={false} />
            <XAxis dataKey="y" {...AX} />
            <YAxis {...AX} tickFormatter={(v: number) => k(v)} width={60} />
            <Tooltip {...TT} formatter={(v: number) => `${k(v)} k MZN`} />
            <Bar isAnimationActive={false} dataKey="v" name="Saldo a vencer" fill={C.amber} />
          </BarChart>
        </ChartBox>
      </Card>
    </Screen>
  );
}

/* ------------------------------------------------------- 24 STATEMENTS */
const ST = ["Demonstração de resultados", "Balanço", "Cash flow"] as const;
export function S24() {
  const { s } = useHub();
  const rows = useMemo(() => modelFor(s), [s]);
  const [tab, setTab] = useState<(typeof ST)[number]>("Demonstração de resultados");
  const [trace, setTrace] = useState<{ l: LineDef; y: number } | null>(null);
  const bal = Math.max(...rows.map((r) => Math.abs(r.totalAtivo - r.totalPassivoCapital)));
  const adjusted = s.fields.some((f) => f.estado === "Editado") ? ["inventario"] : [];
  return (
    <Screen
      n={24}
      primary={{
        label: "Exportar demonstrações",
        onClick: () => undefined,
        disabled: true,
        disabledReason: "Exportação no passo 34",
      }}
      secondary={{ label: "Ver checks", onClick: () => undefined }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <PeriodLegend />
        <div className="flex flex-wrap gap-2">
          <Badge tone="violet">
            Cenário: {s.scenarios.find((x) => x.id === s.scenarioSel)!.nome}
          </Badge>
          <Badge tone={bal < 1 ? "green" : "red"}>
            Balanço {bal < 1 ? "fecha" : "não fecha"} em todos os anos
          </Badge>
          <Badge tone="green">Caixa CF = caixa balanço</Badge>
        </div>
      </div>
      <Tabs tabs={ST} value={tab} onChange={setTab} label="Demonstrações" />
      <div role="tabpanel" aria-label={tab}>
        <FinancialTable
          rows={rows}
          lines={tab === "Balanço" ? BS_LINES : tab === "Cash flow" ? CF_LINES : IS_LINES}
          caption={tab}
          showOrigin
          adjusted={adjusted}
          onCell={(l, y) => setTrace({ l, y })}
        />
      </div>
      <p className="text-[12px] text-[var(--afi-muted)]">
        Origem: Importado (documentos), Calculado (fórmula), Ajustado (editado com justificação).
        Clique num valor para ver a origem.
      </p>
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

/* --------------------------------------------------------- 25 VALUATION */
export function S25() {
  const { s, act } = useHub();
  const { ro } = useScreen();
  const rows = useMemo(() => modelFor(s), [s]);
  const w = wacc(s.waccIn);
  const d = dcf(rows, w.wacc, s.g);
  const checks = valuationChecks(s, rows);
  const r25 = byYear(rows, 2025);
  const mult = r25.ebitda * s.exitMultiple - d.dividaLiquida;
  const book = r25.capitalProprio;
  const scen = s.scenarios.map((sc) => ({
    n: sc.nome,
    v: dcf(modelFor(s, { scenario: sc.id }), w.wacc, s.g).equity,
  }));
  const ws = [w.wacc - 1, w.wacc, w.wacc + 1];
  const gs = [s.g - 1, s.g, s.g + 1];
  const sens = sensitivity(rows, ws, gs);
  const range = [d.ok ? d.equity : NaN, mult, book, ...scen.map((x) => x.v)].filter(
    Number.isFinite,
  );
  const setW = (key: keyof typeof s.waccIn, v: number) =>
    act((st) => ({ waccIn: { ...st.waccIn, [key]: v } }));
  return (
    <Screen
      n={25}
      confidence="Média"
      primary={{
        label: "Validar valuation",
        icon: CheckCircle2,
        disabled: !checks.every((c) => c.ok),
        disabledReason: "Há checks de valuation por resolver",
        onClick: () =>
          act(
            {},
            {
              tipo: "Aprovação",
              oQue: "Valuation validado",
              novo: `Intervalo ${mzn(Math.min(...range))} – ${mzn(Math.max(...range))}`,
            },
            true,
          ),
        confirm: {
          title: "Validar valuation?",
          description: "Requer validação humana do analista. Fica registada a versão.",
        },
      }}
      secondary={{
        label: "Repor pressupostos de WACC",
        icon: Unlock,
        onClick: () =>
          act({ waccIn: { rf: 12.5, erp: 6.5, beta: 1.1, crp: 4, kd: 18, wd: 40, we: 60 }, g: 6 }),
      }}
      aside={
        <Card title="Checks de valuation">
          <ul className="space-y-1.5 text-[12.5px]">
            {checks.map((c) => (
              <li key={c.nome} className="flex items-start gap-2">
                <span
                  aria-hidden
                  className={c.ok ? "text-[var(--afi-green)]" : "text-[var(--afi-red)]"}
                >
                  {c.ok ? "✓" : "✗"}
                </span>
                <span>
                  {c.nome}
                  <span className="sr-only">: {c.ok ? "aprovado" : "falhou"}</span>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      }
    >
      <Card title="Custo Médio Ponderado de Capital (WACC) e crescimento terminal">
        <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-5">
          {(
            [
              ["rf", "Taxa sem risco (%)"],
              ["erp", "Prémio de risco de mercado (%)"],
              ["beta", "Beta"],
              ["crp", "Prémio de risco país (%)"],
              ["kd", "Custo da dívida antes de imposto (%)"],
              ["wd", "Peso da dívida (%)"],
              ["we", "Peso do capital (%)"],
            ] as const
          ).map(([key, l]) => (
            <Field
              key={key}
              label={l}
              error={(key === "wd" || key === "we") && !w.pesosOk && "Pesos devem somar 100%"}
            >
              {(a) => (
                <Input
                  {...a}
                  type="number"
                  step="0.1"
                  disabled={ro}
                  value={s.waccIn[key]}
                  onChange={(e) => setW(key, Number(e.target.value))}
                />
              )}
            </Field>
          ))}
          <Field
            label="Crescimento terminal g (%)"
            error={!(s.g < w.wacc) && "g ≥ WACC: DCF bloqueado"}
          >
            {(a) => (
              <Input
                {...a}
                type="number"
                step="0.5"
                disabled={ro}
                value={s.g}
                onChange={(e) => act({ g: Number(e.target.value) })}
              />
            )}
          </Field>
          <Field label="Múltiplo EV/EBITDA (pares)">
            {(a) => (
              <Input
                {...a}
                type="number"
                step="0.1"
                disabled={ro}
                value={s.exitMultiple}
                onChange={(e) => act({ exitMultiple: Number(e.target.value) })}
              />
            )}
          </Field>
        </div>
        <p className="mt-2 text-[12.5px] text-[var(--afi-muted)]">
          Ke = {pct(w.ke)} · Kd após imposto = {pct(w.kdNet)} (t = {pct(TAX * 100)}) ·{" "}
          <strong>WACC = {pct(w.wacc)}</strong>
        </p>
      </Card>
      {!d.ok ? <Banner kind="error">{d.erro}</Banner> : null}
      <Grid cols={4}>
        <MetricCard label="Enterprise value (DCF)" value={mzn(d.ev)} />
        <MetricCard label="Dívida líquida 2025" value={mzn(d.dividaLiquida)} />
        <MetricCard label="Equity value (DCF)" value={mzn(d.equity)} />
        <MetricCard
          label="Valor por 1% de participação"
          value={mzn(d.equity / 100)}
          sub="Equity / 100"
        />
      </Grid>
      <Grid cols={2}>
        <Card title="Fluxos de Caixa Descontados (DCF), k MZN">
          {d.ok ? (
            <DataTable
              caption="FCFF descontado"
              rowKey={(f) => String(f.ano)}
              rows={d.fcff}
              cols={[
                {
                  h: "Ano",
                  r: (f) => (
                    <span className={periodType(f.ano) === "Estimativa" ? "afi-est" : "afi-proj"}>
                      {f.ano}
                    </span>
                  ),
                },
                { h: "FCFF", r: (f) => k(f.fcff), num: true },
                {
                  h: "Fator",
                  r: (f) =>
                    f.fator.toLocaleString("pt-PT", {
                      minimumFractionDigits: 3,
                      maximumFractionDigits: 3,
                    }),
                  num: true,
                },
                { h: "Valor presente", r: (f) => k(f.pv), num: true },
              ]}
            />
          ) : (
            <EmptyState
              title="DCF bloqueado"
              text="Corrija o crescimento terminal (deve ser inferior ao WACC)."
            />
          )}
          {d.ok ? (
            <p className="mt-2 text-[12.5px] text-[var(--afi-muted)]">
              Valor terminal {k(d.tv)} k MZN · VP do terminal {k(d.pvTv)} k MZN (
              {pct((d.pvTv / d.ev) * 100)} do EV)
            </p>
          ) : null}
        </Card>
        <Card title="Sensibilidade do equity (M MZN): WACC × g">
          <div className="afi-table-wrap">
            <table className="afi-table">
              <caption className="sr-only">
                Sensibilidade do equity value ao WACC e ao crescimento terminal
              </caption>
              <thead>
                <tr>
                  <th scope="col">WACC \ g</th>
                  {gs.map((g) => (
                    <th key={g} scope="col" className="num">
                      {pct(g)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ws.map((wv, i) => (
                  <tr key={wv}>
                    <th scope="row">{pct(wv)}</th>
                    {sens[i]!.map((v, j) => (
                      <td
                        key={j}
                        className={`num ${i === 1 && j === 1 ? "font-bold text-[var(--afi-blue)]" : ""}`}
                      >
                        {Number.isFinite(v) ? n1(v / 1000) : "bloqueado"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </Grid>
      <Card title="Intervalo de valuation por método (equity, M MZN)">
        <ChartBox label="Intervalo de valuation por método" h={240}>
          <BarChart
            layout="vertical"
            data={[
              { m: "DCF (base)", v: d.ok ? d.equity / 1000 : 0 },
              { m: `Múltiplos (${n1(s.exitMultiple)}x EBITDA)`, v: mult / 1000 },
              { m: "Valor patrimonial ajustado", v: book / 1000 },
              ...scen.map((x) => ({ m: `DCF ${x.n}`, v: x.v / 1000 })),
              { m: "Transações precedentes", v: 0 },
            ]}
            margin={{ left: 40 }}
          >
            <CartesianGrid stroke={C.line} horizontal={false} />
            <XAxis type="number" {...AX} />
            <YAxis type="category" dataKey="m" width={190} {...AX} />
            <Tooltip {...TT} formatter={(v: number) => (v ? `${n1(v)} M MZN` : "Não disponível")} />
            <Bar
              isAnimationActive={false}
              dataKey="v"
              name="Equity value"
              fill={C.blue}
              radius={[0, 4, 4, 0]}
            />
          </BarChart>
        </ChartBox>
        <p className="text-[12.5px] text-[var(--afi-muted)]">
          Intervalo indicativo: {mzn(Math.min(...range))} – {mzn(Math.max(...range))}. Transações
          precedentes: não disponíveis. A grande diferença entre DCF e valor patrimonial deve ser
          discutida pelo comité (hipótese: capital investido com baixo retorno ou WACC elevado).
        </p>
      </Card>
    </Screen>
  );
}
