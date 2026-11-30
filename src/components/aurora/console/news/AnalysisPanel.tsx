/**
 * AnalysisPanel — full news analysis on glass: verdict (with its rule), probability with
 * a 90% Wilson interval, backtest of real historical analogs, catalysts, sector drivers,
 * sources grouped by type, technical data, collection date. Esc / × closes.
 */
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

function Section({
  title,
  children,
  aside,
}: {
  title: string;
  children: React.ReactNode;
  aside?: React.ReactNode;
}) {
  return (
    <section className="rounded-[24px] border border-white/12 bg-white/[.05] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,.12)]">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="text-[13px] font-bold uppercase tracking-[0.12em] text-[var(--c4-ink-2)]">
          {title}
        </h3>
        {aside}
      </div>
      {children}
    </section>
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

        <div className="mt-6 grid gap-4 lg:grid-cols-[1.1fr_.9fr]">
          <Section title="Resumo e veredicto">
            <p className="text-[15px] leading-relaxed text-white/90">{news.summary}</p>
            <p className="mt-3 rounded-xl bg-white/[.06] p-3 text-[12.5px] leading-relaxed text-[var(--c4-ink-2)]">
              <b style={{ color: DIR[v.dir].color }}>
                {DIR[v.dir].arrow} {DIR[v.dir].label}.
              </b>{" "}
              {v.rule}
            </p>
          </Section>
          <Section title="Probabilidade">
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
                  <p className="mt-1">
                    Intervalo de confiança a 90% (Wilson): {pc(up.lo)} – {pc(up.hi)}.
                  </p>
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
                <div className="grid grid-cols-2 gap-3 text-[13px] lg:col-span-2 lg:grid-cols-4">
                  {[
                    ["Taxa de subida", `${bt.up2} de ${bt.n}`],
                    ["Média", spc(bt.mean2)],
                    ["Pior caso", bt.worst ? `${spc(bt.worst.h2)} · ${bt.worst.label}` : "—"],
                    ["Melhor caso", bt.best ? `${spc(bt.best.h2)} · ${bt.best.label}` : "—"],
                  ].map(([k, val]) => (
                    <div key={k} className="rounded-2xl bg-white/[.06] p-3">
                      <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--c4-ink-3)]">
                        {k}
                      </p>
                      <p className="mt-1 font-semibold text-white">{val}</p>
                    </div>
                  ))}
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
          <Section title="Catalisadores">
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
          <Section title="Drivers do setor">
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
              {[
                ["Impacto", String(news.impactScore)],
                ["Variação na notícia", `${news.priceChange > 0 ? "+" : ""}${news.priceChange}%`],
                ["Horizonte", HORIZON[news.horizon] ?? news.horizon],
                ["Evidências · fontes", `${news.evidenceCount} · ${news.sourceCount}`],
                ["Dados recolhidos", fmtDate(COLLECTED_AT)],
              ].map(([k, val]) => (
                <div key={k} className="flex justify-between gap-3 border-b border-white/10 pb-2">
                  <dt className="text-[var(--c4-ink-3)]">{k}</dt>
                  <dd className="text-right font-semibold">{val}</dd>
                </div>
              ))}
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
