/** «Em foco» extras for a news card: company logo + intelligence summary. */
import type { PrimaryNewsItem } from "@/data/newsData";
import { AssetLogo } from "../../analytics/TickerCell";
import { probText, Reliability, VerdictBadge, type IntelSummary } from "./intel";

export function NewsLogo({ news }: { news: PrimaryNewsItem }) {
  return (
    <div className="flex items-center gap-3">
      <AssetLogo symbol={news.ticker} size={44} />
      <div className="min-w-0">
        <p className="truncate text-[14px] font-semibold">{news.assetName}</p>
        <p className="text-[12px] text-[var(--c4-ink-3)]">
          {news.ticker} · {news.sector}
        </p>
      </div>
    </div>
  );
}

export function NewsIntelBlock({ s }: { s: IntelSummary }) {
  const cat = [...s.intel.catalysts].sort((a, b) => Math.abs(b.tone) - Math.abs(a.tone))[0];
  return (
    <div className="mt-4 space-y-2 rounded-2xl border border-white/10 bg-white/[.05] p-3 text-[13px]">
      <div className="flex flex-wrap items-center gap-2">
        <VerdictBadge dir={s.v.dir} />
        <span className="text-[var(--c4-ink-2)]">Probabilidade · {probText(s)}</span>
      </div>
      <div className="flex items-center justify-between text-[var(--c4-ink-2)]">
        <span>Fiabilidade</span>
        <Reliability value={s.rel} />
      </div>
      {cat ? (
        <p className="text-[var(--c4-ink-2)]">
          <b className="text-white/85">Catalisador</b> · {cat.t}
        </p>
      ) : null}
      {s.intel.drivers[0] ? (
        <p className="text-[var(--c4-ink-2)]">
          <b className="text-white/85">Driver</b> · {s.intel.drivers[0]}
        </p>
      ) : null}
    </div>
  );
}
