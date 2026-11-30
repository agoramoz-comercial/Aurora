/**
 * AnalysisPanel — full news analysis on glass: verdict (with its rule), probability with
 * a 90% Wilson interval, backtest of real historical analogs, catalysts, sector drivers,
 * sources grouped by type, technical data, collection date. Esc / × closes.
 */
import { useState } from "react";
import { motion } from "framer-motion";
import { ExternalLink, X } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PrimaryNewsItem } from "@/data/newsData";
import { COLLECTED_AT, MIN_SAMPLE, type SourceType } from "@/lib/newsIntel";
import { explain, thesis, type ClaimKey, type Explanation } from "@/lib/newsExplain";
import { AssetLogo } from "../../analytics/TickerCell";
import { spring } from "../parts";
import { DIR, HORIZON, pc, Reliability, spc, VerdictBadge, type IntelSummary } from "./intel";

const SRC_ORDER: SourceType[] = ["SEC", "Oficial", "Mercado", "Imprensa", "Social"];
const SRC_LABEL: Record<SourceType, string> = {
  SEC: "SEC EDGAR",
  Oficial: "Fontes oficiais",
  Mercado: "Mercado · S&P 500 · Yahoo Finance",
  Imprensa: "Imprensa financeira",
  Social: "Redes sociais",
};
const fmtDate = (d: string) =>
  new Date(`${d}T12:00:00Z`).toLocaleDateString("pt-PT", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

function WhyButton({
  ex,
  open,
  onToggle,
}: {
  ex: Explanation;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-label={`O que significa «${ex.title}»?`}
      title={`O que significa «${ex.title}»?`}
      className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[12px] font-bold transition-colors ${open ? "border-white bg-white text-[#0b1120]" : "border-white/30 text-white/80 hover:bg-white/10"}`}
    >
      ?
    </button>
  );
}

function WhyBox({ ex }: { ex: Explanation }) {
  return (
    <div className="mb-3 space-y-1.5 rounded-2xl border border-[#8fb8ff]/30 bg-[#8fb8ff]/[.08] p-3 text-[13px] leading-relaxed">
      <p>
        <b className="text-white">O que é.</b>{" "}
        <span className="text-[var(--c4-ink-2)]">{ex.definicao}</span>
      </p>
      <p>
        <b className="text-white">Como se calcula.</b>{" "}
        <span className="text-[var(--c4-ink-2)]">{ex.metodo}</span>
      </p>
      <p>
        <b className="text-white">Aqui significa.</b>{" "}
        <span className="text-white/90">{ex.leitura}</span>
      </p>
    </div>
  );
}

function Section({
  title,
  children,
  aside,
  ex,
}: {
  title: string;
  children: React.ReactNode;
  aside?: React.ReactNode;
  ex?: Explanation;
}) {
  const [open, setOpen] = useState(false);
  return (
    <section className="rounded-[24px] border border-white/12 bg-white/[.05] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,.12)]">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.12em] text-[var(--c4-ink-2)]">
          {title}
          {ex ? <WhyButton ex={ex} open={open} onToggle={() => setOpen((o) => !o)} /> : null}
        </h3>
        {aside}
      </div>
      {ex && open ? <WhyBox ex={ex} /> : null}
      {children}
    </section>
  );
}

function InlineWhy({ ex, children }: { ex: Explanation; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-1">
      <p className="flex items-center gap-2">
        {children}
        <WhyButton ex={ex} open={open} onToggle={() => setOpen((o) => !o)} />
      </p>
      {open ? (
        <div className="mt-2">
          <WhyBox ex={ex} />
        </div>
      ) : null}
    </div>
  );
}

/** A labelled value with its own «?» explanation. */
function Fact({
  k,
  val,
  ex,
  row,
}: {
  k: string;
  val: React.ReactNode;
  ex?: Explanation;
  row?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return row ? (
    <div className="border-b border-white/10 pb-2">
      <div className="flex items-center justify-between gap-3">
        <dt className="flex items-center gap-2 text-[var(--c4-ink-3)]">
          {k}
          {ex ? <WhyButton ex={ex} open={open} onToggle={() => setOpen((o) => !o)} /> : null}
        </dt>
        <dd className="text-right font-semibold">{val}</dd>
      </div>
      {ex && open ? (
        <div className="mt-2">
          <WhyBox ex={ex} />
        </div>
      ) : null}
    </div>
  ) : (
    <div className="rounded-2xl bg-white/[.06] p-3">
      <p className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--c4-ink-3)]">
        {k}
        {ex ? <WhyButton ex={ex} open={open} onToggle={() => setOpen((o) => !o)} /> : null}
      </p>
      <p className="mt-1 font-semibold text-white">{val}</p>
      {ex && open ? (
        <div className="mt-2">
          <WhyBox ex={ex} />
        </div>
      ) : null}
    </div>
  );
}

function Gauge({ p, lo, hi }: { p: number; lo: number; hi: number }) {
  const R = 70;
  const arc = (a: number) => {
    const t = Math.PI * (1 - a);
    return [90 + R * Math.cos(t), 86 - R * Math.sin(t)] as const;
  };
  const path = (a: number, b: number) => {
    const [x1, y1] = arc(a);
    const [x2, y2] = arc(b);
    return `M${x1} ${y1} A${R} ${R} 0 0 1 ${x2} ${y2}`;
  };
  const c = p >= 0.5 ? "var(--c4-good)" : "var(--c4-bad)";
  return (
    <svg
      viewBox="0 0 180 100"
      className="w-[200px]"
      role="img"
      aria-label={`Probabilidade de subida ${pc(p)}`}
    >
      <path
        d={path(0, 1)}
        stroke="rgba(255,255,255,.12)"
        strokeWidth="12"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d={path(lo, Math.max(hi, lo + 0.001))}
        stroke={c}
        strokeOpacity=".28"
        strokeWidth="12"
        fill="none"
      />
      <path
        d={path(0, Math.max(p, 0.001))}
        stroke={c}
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
      <text x="90" y="80" textAnchor="middle" fill="#fff" fontSize="26" fontWeight="800">
        {pc(p)}
      </text>
    </svg>
  );
}

export function AnalysisPanel({
  news,
  s,
  onClose,
}: {
  news: PrimaryNewsItem;
  s: IntelSummary;
  onClose: () => void;
}) {
  const { intel, v, up, bt } = s;
  const steps = intel.steps ?? bt.avgPath.map((_, i) => String(i));
  const series = steps.map((label, i) => {
    const row: Record<string, number | string> = {
      label,
      média: +(bt.avgPath[i]! * 100).toFixed(2),
    };
    intel.analogs.forEach((a, k) => (row[`a${k}`] = +((a.path[i] ?? 0) * 100).toFixed(2)));
    return row;
  });
  const bars = [...intel.analogs]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((a) => ({
      name: a.date.slice(2, 7).replace("-", "/"),
      label: a.label,
      v: +(a.h2 * 100).toFixed(2),
    }));
  const enough = bt.n >= MIN_SAMPLE;
  const why = (k: ClaimKey) => explain(k, news, s);
  const th = thesis(news, s);
  const groups = SRC_ORDER.map((t) => [t, intel.sources.filter((x) => x.type === t)] as const);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-stretch justify-center bg-[rgba(2,4,10,.6)] p-0 backdrop-blur-sm lg:items-center lg:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.section
        role="dialog"
        aria-modal="true"
        aria-label={`Análise: ${news.headline}`}
        initial={{ y: 30, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 30, opacity: 0 }}
        transition={spring}
        onClick={(e) => e.stopPropagation()}
        className="c4-glass-thick relative w-full max-w-[1180px] overflow-y-auto rounded-none p-5 lg:max-h-[90vh] lg:rounded-[34px] lg:p-8"
        style={{ backdropFilter: "blur(40px) saturate(1.6)" }}
      >
        <header className="flex items-start gap-4">
          <AssetLogo symbol={news.ticker} size={52} />
          <div className="min-w-0 flex-1">
            <p className="c4-eyebrow">
              {news.assetName} · {news.ticker} · {news.sector}
            </p>
            <h2 className="mt-1 text-[clamp(20px,2.4vw,30px)] font-extrabold leading-tight tracking-[-0.02em]">
              {news.headline}
            </h2>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-[13px] text-[var(--c4-ink-2)]">
              <VerdictBadge dir={v.dir} />
              <span>
                Probabilidade de subida ({intel.horizons?.[1] ?? "horizonte 2"}):{" "}
                <b className="text-white">
                  {up ? `${pc(up.p)} (n=${up.n})` : "amostra insuficiente"}
                </b>
              </span>
              <span className="inline-flex items-center gap-2">
                Fiabilidade <Reliability value={s.rel} />
              </span>
            </div>
          </div>
          <button
            type="button"
            className="c4-icon-btn shrink-0"
            aria-label="Fechar"
            onClick={onClose}
            autoFocus
          >
            <X size={16} />
          </button>
        </header>

        <section
          aria-label="Tese em 30 segundos"
          className="mt-6 rounded-[24px] border p-5"
          style={{
            borderColor: `color-mix(in srgb, ${DIR[v.dir].color} 45%, transparent)`,
            background: `color-mix(in srgb, ${DIR[v.dir].color} 9%, transparent)`,
          }}
        >
          <h3 className="text-[13px] font-bold uppercase tracking-[0.12em] text-[var(--c4-ink-2)]">
            Tese em 30 segundos
          </h3>
          <p className="mt-2 text-[17px] font-semibold leading-snug text-white">{th.tese}</p>
          <div className="mt-3 grid gap-3 text-[14px] leading-relaxed sm:grid-cols-3">
            <p>
              <b className="text-[var(--c4-good)]">Confirma se</b>
              <br />
              <span className="text-[var(--c4-ink-2)]">{th.confirma}</span>
            </p>
            <p>
              <b className="text-[var(--c4-bad)]">Invalida se</b>
              <br />
              <span className="text-[var(--c4-ink-2)]">{th.invalida}</span>
            </p>
            <p>
              <b className="text-white">Prazo</b>
              <br />
              <span className="text-[var(--c4-ink-2)]">{th.prazo}</span>
            </p>
          </div>
          {th.atencao ? (
            <p className="mt-3 rounded-xl bg-[var(--c4-warn)]/10 p-3 text-[13.5px] text-[var(--c4-warn)]">
              ⚠ {th.atencao}
            </p>
          ) : null}
          <p className="mt-3 text-[12px] text-[var(--c4-ink-3)]">
            Leitura informativa gerada pelas regras abaixo a partir dos dados com fonte; não é
            recomendação de compra ou venda.
          </p>
        </section>

        <div className="mt-4 grid gap-4 lg:grid-cols-[1.1fr_.9fr]">
          <Section title="Resumo e veredicto" ex={why("veredicto")}>
            <p className="text-[15px] leading-relaxed text-white/90">{news.summary}</p>
            <p className="mt-3 rounded-xl bg-white/[.06] p-3 text-[12.5px] leading-relaxed text-[var(--c4-ink-2)]">
              <b style={{ color: DIR[v.dir].color }}>
                {DIR[v.dir].arrow} {DIR[v.dir].label}.
              </b>{" "}
              {v.rule}
            </p>
          </Section>
          <Section title="Probabilidade" ex={why("probabilidade")}>
            {up ? (
              <div className="flex flex-wrap items-center gap-4">
                <Gauge p={up.p} lo={up.lo} hi={up.hi} />
                <div className="text-[13px] leading-relaxed text-[var(--c4-ink-2)]">
                  <p>
                    Em{" "}
                    <b className="text-white">
                      {up.hits} de {up.n}
                    </b>{" "}
                    casos análogos o ativo terminou{" "}
                    <b className="text-white">{intel.horizons?.[1]}</b> a subir.
                  </p>
                  <InlineWhy ex={why("intervalo")}>
                    <span>
                      Intervalo de confiança a 90% (Wilson): {pc(up.lo)} – {pc(up.hi)}.
                    </span>
                  </InlineWhy>
                  <p className="mt-1 text-[12px]">{intel.analogLabel}</p>
                </div>
              </div>
            ) : (
              <p className="text-[14px] text-[var(--c4-ink-2)]">
                Amostra insuficiente: não há pelo menos {MIN_SAMPLE} eventos históricos comparáveis
                com dados verificáveis, por isso não é apresentada probabilidade.
                {intel.observed ? (
                  <>
                    {" "}
                    Reação observada desde a notícia ({fmtDate(intel.observed.from)} →{" "}
                    {fmtDate(intel.observed.to)}):{" "}
                    <b className="text-white">{spc(intel.observed.change)}</b>.{" "}
                    {intel.observed.note}
                  </>
                ) : null}
              </p>
            )}
          </Section>
        </div>

        <div className="mt-4">
          <Section
            title="Backtesting · eventos históricos reais"
            ex={why("backtesting")}
            aside={
              enough ? (
                <span className="text-[12px] text-[var(--c4-ink-3)]">
                  {bt.n} eventos · {intel.horizons?.[0]}: média {spc(bt.mean1)} ·{" "}
                  {intel.horizons?.[1]}: média {spc(bt.mean2)} · mediana {spc(bt.median2)}
                </span>
              ) : null
            }
          >
            {enough ? (
              <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
                <div>
                  <p className="mb-2 text-[12px] text-[var(--c4-ink-3)]">
                    Trajetória acumulada (%) · linha branca = média; linhas finas = cada evento
                  </p>
                  <div className="h-[240px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={series} margin={{ top: 6, right: 12, bottom: 0, left: -12 }}>
                        <CartesianGrid stroke="rgba(255,255,255,.08)" vertical={false} />
                        <XAxis
                          dataKey="label"
                          tick={{ fill: "#95a3b9", fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fill: "#95a3b9", fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                          unit="%"
                        />
                        <ReferenceLine y={0} stroke="rgba(255,255,255,.35)" strokeDasharray="4 4" />
                        {intel.analogs.map((a, k) => (
                          <Line
                            key={a.date + k}
                            dataKey={`a${k}`}
                            stroke={a.h2 >= 0 ? "#5ee3a1" : "#ff8a8a"}
                            strokeOpacity={0.35}
                            strokeWidth={1.2}
                            dot={false}
                            isAnimationActive={false}
                          />
                        ))}
                        <Line
                          dataKey="média"
                          stroke="#fff"
                          strokeWidth={3}
                          dot={{ r: 3, fill: "#fff" }}
                        />
                        <Tooltip
                          contentStyle={{
                            background: "rgba(15,21,36,.95)",
                            border: "1px solid rgba(255,255,255,.15)",
                            borderRadius: 12,
                          }}
                          formatter={(val: number, key: string) =>
                            key === "média" ? [`${val}%`, "média"] : [null, null]
                          }
                          labelStyle={{ color: "#fff" }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-[12px] text-[var(--c4-ink-3)]">
                    {intel.horizons?.[1]} por evento (%)
                  </p>
                  <div className="h-[240px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={bars} margin={{ top: 6, right: 6, bottom: 0, left: -14 }}>
                        <CartesianGrid stroke="rgba(255,255,255,.08)" vertical={false} />
                        <XAxis
                          dataKey="name"
                          tick={{ fill: "#95a3b9", fontSize: 10 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fill: "#95a3b9", fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                          unit="%"
                        />
                        <ReferenceLine y={0} stroke="rgba(255,255,255,.35)" />
                        <Tooltip
                          cursor={{ fill: "rgba(255,255,255,.05)" }}
                          contentStyle={{
                            background: "rgba(15,21,36,.95)",
                            border: "1px solid rgba(255,255,255,.15)",
                            borderRadius: 12,
                          }}
                          formatter={(val: number) => [`${val}%`, "retorno"]}
                          labelFormatter={(_, p) => p?.[0]?.payload?.label ?? ""}
                        />
                        <Bar dataKey="v" radius={[4, 4, 0, 0]}>
                          {bars.map((b) => (
                            <Cell key={b.label} fill={b.v >= 0 ? "#5ee3a1" : "#ff8a8a"} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="grid grid-cols-2 items-start gap-3 text-[13px] lg:col-span-2 lg:grid-cols-4">
                  <Fact k="Taxa de subida" val={`${bt.up2} de ${bt.n}`} ex={why("taxa")} />
                  <Fact k="Média" val={spc(bt.mean2)} ex={why("media")} />
                  <Fact k="Mediana" val={spc(bt.median2)} ex={why("mediana")} />
                  <Fact
                    k="Pior · melhor caso"
                    val={bt.worst && bt.best ? `${spc(bt.worst.h2)} · ${spc(bt.best.h2)}` : "—"}
                    ex={why("extremos")}
                  />
                </div>
              </div>
            ) : (
              <p className="text-[14px] text-[var(--c4-ink-2)]">
                Sem backtesting: não existem eventos análogos suficientes com dados verificáveis.
              </p>
            )}
          </Section>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <Section title="Catalisadores" ex={why("catalisadores")}>
            <ul className="space-y-2">
              {intel.catalysts.map((c) => (
                <li key={c.t} className="flex items-start gap-2 text-[14px]">
                  <span
                    className="mt-0.5 font-bold"
                    style={{
                      color:
                        c.tone > 0
                          ? "var(--c4-good)"
                          : c.tone < 0
                            ? "var(--c4-bad)"
                            : "var(--c4-warn)",
                    }}
                  >
                    {c.tone > 0 ? "▲" : c.tone < 0 ? "▼" : "◆"}
                  </span>
                  {c.t}
                </li>
              ))}
            </ul>
          </Section>
          <Section title="Drivers do setor" ex={why("drivers")}>
            <ul className="flex flex-wrap gap-2">
              {intel.drivers.map((d) => (
                <li
                  key={d}
                  className="rounded-full border border-white/15 bg-white/[.06] px-3 py-1 text-[13px]"
                >
                  {d}
                </li>
              ))}
            </ul>
          </Section>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[1.3fr_.7fr]">
          <Section title="Fontes">
            <div className="space-y-3">
              {groups.map(([t, list]) => (
                <div key={t}>
                  <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--c4-ink-3)]">
                    {SRC_LABEL[t]}
                  </p>
                  {list.length ? (
                    <ul className="mt-1 space-y-1">
                      {list.map((x) => (
                        <li key={x.url}>
                          <a
                            href={x.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-[13.5px] text-[#8fb8ff] hover:underline"
                          >
                            {x.name}{" "}
                            <span className="text-[var(--c4-ink-3)]">· {fmtDate(x.date)}</span>
                            <ExternalLink size={12} aria-hidden />
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1 text-[13px] text-[var(--c4-ink-3)]">
                      {t === "Social" ? "Sem dados sociais com fonte verificável." : "—"}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </Section>
          <Section title="Dados técnicos">
            <dl className="space-y-2 text-[13px]">
              <Fact row k="Impacto" val={String(news.impactScore)} ex={why("impacto")} />
              <Fact
                row
                k="Variação na notícia"
                val={`${news.priceChange > 0 ? "+" : ""}${news.priceChange}%`}
              />
              <Fact
                row
                k="Horizonte"
                val={HORIZON[news.horizon] ?? news.horizon}
                ex={why("horizonte")}
              />
              <Fact
                row
                k="Evidências · fontes"
                val={`${news.evidenceCount} · ${news.sourceCount}`}
                ex={why("evidencias")}
              />
              <Fact row k="Fiabilidade" val={`${s.rel}/100`} ex={why("fiabilidade")} />
              <Fact row k="Dados recolhidos" val={fmtDate(COLLECTED_AT)} />
            </dl>
            {news.image ? (
              <p className="mt-3 text-[11.5px] text-[var(--c4-ink-3)]">
                Foto: {news.image.credit} · {news.image.license}
              </p>
            ) : null}
          </Section>
        </div>
      </motion.section>
    </motion.div>
  );
}
