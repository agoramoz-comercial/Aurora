/** Shared news-intelligence UI bits: verdict badge, card summary, hero line. */
import type { PrimaryNewsItem } from "@/data/newsData";
import {
  backtest,
  intelFor,
  reliability,
  upProbability,
  verdict,
  type Direction,
} from "@/lib/newsIntel";

export function summarize(n: PrimaryNewsItem) {
  const intel = intelFor(n.id);
  if (!intel) return null;
  const v = verdict(n.priceChange, intel);
  return {
    intel,
    v,
    up: upProbability(intel),
    bt: backtest(intel.analogs),
    rel: reliability(intel, v),
  };
}
export type IntelSummary = NonNullable<ReturnType<typeof summarize>>;

export const DIR: Record<Direction, { label: string; arrow: string; color: string }> = {
  1: { label: "Positivo", arrow: "▲", color: "var(--c4-good)" },
  [-1]: { label: "Negativo", arrow: "▼", color: "var(--c4-bad)" },
  0: { label: "Misto", arrow: "◆", color: "var(--c4-warn)" },
};
export const pc = (x: number, d = 0) =>
  `${(x * 100).toLocaleString("pt-PT", { maximumFractionDigits: d, minimumFractionDigits: d })}%`;
export const spc = (x: number, d = 1) => `${x > 0 ? "+" : ""}${pc(x, d)}`;

export function VerdictBadge({ dir, small }: { dir: Direction; small?: boolean }) {
  const d = DIR[dir];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border font-bold ${small ? "px-1.5 py-px text-[10px]" : "px-2.5 py-0.5 text-[12px]"}`}
      style={{
        color: d.color,
        borderColor: `color-mix(in srgb, ${d.color} 55%, transparent)`,
        background: `color-mix(in srgb, ${d.color} 14%, transparent)`,
      }}
    >
      {d.arrow} {d.label}
    </span>
  );
}

/** «Subida 57% · n=14» or «amostra insuficiente». */
export const probText = (s: IntelSummary) =>
  s.up ? `subida ${pc(s.up.p)} · n=${s.up.n}` : "amostra insuficiente";

export function Reliability({ value }: { value: number }) {
  const c = value >= 70 ? "var(--c4-good)" : value >= 45 ? "var(--c4-warn)" : "var(--c4-bad)";
  return (
    <span className="inline-flex items-center gap-1.5" title={`Fiabilidade ${value}/100`}>
      <span className="h-1 w-10 overflow-hidden rounded-full bg-white/15">
        <span className="block h-full rounded-full" style={{ width: `${value}%`, background: c }} />
      </span>
      <span className="tabular-nums">{value}</span>
    </span>
  );
}

/** Compact block shown on each card: verdict, probability, 1 catalyst + 1 driver, reliability. */
export function CardIntel({ s }: { s: IntelSummary }) {
  const cat = [...s.intel.catalysts].sort((a, b) => Math.abs(b.tone) - Math.abs(a.tone))[0];
  return (
    <span className="mt-2 block space-y-1.5">
      <span className="flex items-center justify-between gap-2 text-[11px] text-[var(--c4-ink-2)]">
        <VerdictBadge dir={s.v.dir} small />
        <span className="tabular-nums">{probText(s)}</span>
        <Reliability value={s.rel} />
      </span>
      {cat ? (
        <span className="block truncate rounded-md bg-white/[.06] px-2 py-0.5 text-[10.5px] text-[var(--c4-ink-2)]">
          <b className="font-semibold text-white/80">Catalisador</b> · {cat.t}
        </span>
      ) : null}
      {s.intel.drivers[0] ? (
        <span className="block truncate rounded-md bg-white/[.06] px-2 py-0.5 text-[10.5px] text-[var(--c4-ink-2)]">
          <b className="font-semibold text-white/80">Driver</b> · {s.intel.drivers[0]}
        </span>
      ) : null}
    </span>
  );
}

export const HORIZON: Record<string, string> = {
  intraday: "intradiário",
  "1-5d": "1 a 5 dias",
  "1-4w": "1 a 4 semanas",
  structural: "estrutural",
};
