/**
 * «Em foco» extras for a news card: company logo + intelligence at three reading levels,
 * chosen by the reader (retail → investor → senior). The choice is remembered locally.
 */
import { useState } from "react";
import type { PrimaryNewsItem } from "@/data/newsData";
import { AssetLogo } from "../../analytics/TickerCell";
import { DIR, pc, Reliability, spc, VerdictBadge, type IntelSummary } from "./intel";

export function NewsLogo({ news }: { news: PrimaryNewsItem }) {
  return (
    <div className="flex items-center gap-3">
      <AssetLogo symbol={news.ticker} size={48} />
      <div className="min-w-0">
        <p className="truncate text-[15px] font-semibold">{news.assetName}</p>
        <p className="text-[12.5px] text-[var(--c4-ink-2)]">
          {news.ticker} · {news.sector}
        </p>
      </div>
    </div>
  );
}

type Level = "essencial" | "investidor" | "senior";
const LEVELS: [Level, string][] = [
  ["essencial", "Essencial"],
  ["investidor", "Investidor"],
  ["senior", "Sénior"],
];
const KEY = "aurora.news.level";
const read = (): Level => {
  try {
    const v = localStorage.getItem(KEY);
    return v === "essencial" || v === "senior" ? v : "investidor";
  } catch {
    return "investidor";
  }
};
const relWord = (r: number) => (r >= 70 ? "alta" : r >= 45 ? "média" : "baixa");

function Row({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-1.5">
      <span className="text-[13px] text-[var(--c4-ink-2)]">{k}</span>
      <span className="text-right text-[14px] font-semibold tabular-nums text-white">
        {children}
      </span>
    </div>
  );
}

export function NewsIntelBlock({ s, news }: { s: IntelSummary; news?: PrimaryNewsItem }) {
  const [level, setLevel] = useState<Level>(read);
  const choose = (l: Level) => {
    setLevel(l);
    try {
      localStorage.setItem(KEY, l);
    } catch {
      /* private mode: keep in memory only */
    }
  };
  const cat = [...s.intel.catalysts].sort((a, b) => Math.abs(b.tone) - Math.abs(a.tone))[0];
  const d = DIR[s.v.dir];
  const up = s.up;
  const counts = s.intel.sources.reduce<Record<string, number>>(
    (m, x) => ((m[x.type] = (m[x.type] ?? 0) + 1), m),
    {},
  );

  return (
    <div className="mt-4 rounded-2xl border border-white/12 bg-white/[.06] p-3.5">
      <div
        role="tablist"
        aria-label="Nível de detalhe"
        className="mb-3 grid grid-cols-3 gap-1 rounded-full bg-black/30 p-1"
      >
        {LEVELS.map(([l, label]) => (
          <button
            key={l}
            role="tab"
            type="button"
            aria-selected={level === l}
            onClick={() => choose(l)}
            className={`rounded-full px-2 py-1.5 text-[12.5px] font-semibold transition-colors ${level === l ? "bg-white text-[#0b1120]" : "text-[var(--c4-ink-2)] hover:text-white"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {level === "essencial" ? (
        <div className="space-y-2 text-[15px] leading-relaxed">
          <p>
            <b style={{ color: d.color }}>
              {d.arrow} Impacto {d.label.toLowerCase()}
            </b>{" "}
            para {(news?.assetName ?? "o ativo").replace(/\.$/, "")}.
          </p>
          <p className="text-[var(--c4-ink-2)]">
            {up
              ? `Em ${up.n} situações parecidas no passado, subiu ${up.hits} vezes.`
              : "Ainda não há casos parecidos suficientes para comparar."}
          </p>
          <p className="text-[var(--c4-ink-2)]">Confiança nos dados: {relWord(s.rel)}.</p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <VerdictBadge dir={s.v.dir} />
            <span className="text-[13px] text-[var(--c4-ink-2)]">
              {s.intel.horizons?.[1] ?? ""}
            </span>
          </div>
          <div className="mt-2 divide-y divide-white/10">
            <Row k="Probabilidade de subida">
              {up ? `${pc(up.p)} · n=${up.n}` : "amostra insuficiente"}
            </Row>
            <Row k="Fiabilidade">
              <Reliability value={s.rel} />
            </Row>
            {level === "senior" && up ? (
              <>
                <Row k="Intervalo 90% (Wilson)">
                  {pc(up.lo)} – {pc(up.hi)}
                </Row>
                <Row k={`Média · ${s.intel.horizons?.[0] ?? "h1"}`}>{spc(s.bt.mean1)}</Row>
                <Row k={`Média · ${s.intel.horizons?.[1] ?? "h2"}`}>{spc(s.bt.mean2)}</Row>
                <Row k="Pior · melhor caso">
                  {s.bt.worst ? spc(s.bt.worst.h2) : "—"} · {s.bt.best ? spc(s.bt.best.h2) : "—"}
                </Row>
              </>
            ) : null}
            {level === "senior" ? (
              <Row k="Fontes">
                {Object.entries(counts)
                  .map(([t, n]) => `${t} ${n}`)
                  .join(" · ")}
              </Row>
            ) : null}
          </div>
          {cat ? (
            <p className="mt-2 text-[13.5px] leading-snug text-[var(--c4-ink-2)]">
              <b className="text-white">Catalisador</b> · {cat.t}
            </p>
          ) : null}
          {s.intel.drivers[0] ? (
            <p className="mt-1.5 text-[13.5px] leading-snug text-[var(--c4-ink-2)]">
              <b className="text-white">Driver</b> · {s.intel.drivers[0]}
            </p>
          ) : null}
          {level === "senior" ? (
            <p className="mt-2 text-[12px] leading-snug text-[var(--c4-ink-3)]">{s.v.rule}</p>
          ) : null}
        </>
      )}
    </div>
  );
}
