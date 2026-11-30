import { useState } from "react";
import { cn } from "@/lib/utils";
import { getAssetMeta, inferAssetClass } from "@/lib/assets/registry";
import { getForexFlags, getLogoCandidates } from "@/lib/assets/logoSources";
import type { AssetClass, AssetMeta, ForexMeta } from "@/lib/assets/types";

/** Pick white or ink text for a brand fill, whichever reads better (WCAG luminance). */
function readableOn(bg: string | undefined, preferred?: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec((bg ?? "").trim());
  if (!m) return preferred ?? "#fff";
  const n = parseInt(m[1]!, 16);
  const lin = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const L = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  const onWhite = 1.05 / (L + 0.05);
  const onInk = (L + 0.05) / (0.0072 + 0.05); // #0b0f17
  return onWhite >= 4.5 || onWhite >= onInk ? "#fff" : "#0b0f17";
}

function Monogram({ meta, size = 22 }: { meta: AssetMeta; size?: number }) {
  const letter =
    meta.assetClass === "forex"
      ? `${meta.baseCurrency[0]}${meta.quoteCurrency[0]}`
      : meta.symbol.replace(".", "").slice(0, meta.symbol.length > 3 ? 2 : 1);
  return (
    <span
      aria-label={`${meta.name} logo`}
      className="flex h-full w-full items-center justify-center rounded-[5px] font-semibold"
      style={{
        background: meta.brandColor,
        color: readableOn(meta.brandColor, meta.textColor),
        fontSize: Math.max(11, Math.round(size * 0.42)),
        lineHeight: 1,
      }}
    >
      {letter}
    </span>
  );
}

function LogoBox({ meta, size = 22 }: { meta: AssetMeta; size?: number }) {
  const [sourceIndex, setSourceIndex] = useState(0);

  if (meta.assetClass === "forex") {
    return <ForexBox meta={meta} />;
  }

  const candidates = getLogoCandidates(meta);
  const url = candidates[sourceIndex];

  if (!url) {
    return <Monogram meta={meta} size={size} />;
  }

  return (
    <img
      src={url}
      alt={`${meta.name} logo`}
      width={36}
      height={36}
      loading="lazy"
      decoding="async"
      onError={() => setSourceIndex((i) => i + 1)}
      className="object-contain"
      style={{ width: Math.round(size * 0.82), height: Math.round(size * 0.82) }}
    />
  );
}

function ForexBox({ meta }: { meta: ForexMeta }) {
  const [baseErr, setBaseErr] = useState(false);
  const [quoteErr, setQuoteErr] = useState(false);
  const flags = getForexFlags(meta);
  if (baseErr && quoteErr) return <Monogram meta={meta} size={22} />;
  return (
    <span className="relative block h-[20px] w-[24px]">
      {!baseErr && (
        <img
          src={flags.base}
          alt={`${meta.baseCurrency} flag`}
          width={28}
          height={28}
          loading="lazy"
          decoding="async"
          onError={() => setBaseErr(true)}
          className="absolute left-0 top-0 h-[14px] w-[14px] rounded-full object-cover ring-1 ring-black/30"
        />
      )}
      {!quoteErr && (
        <img
          src={flags.quote}
          alt={`${meta.quoteCurrency} flag`}
          width={28}
          height={28}
          loading="lazy"
          decoding="async"
          onError={() => setQuoteErr(true)}
          className="absolute bottom-0 right-0 h-[14px] w-[14px] rounded-full object-cover ring-1 ring-black/30"
        />
      )}
    </span>
  );
}

export interface TickerCellProps {
  symbol: string;
  assetClass?: AssetClass;
  className?: string;
}

export function TickerCell({ symbol, assetClass, className }: TickerCellProps) {
  const base = getAssetMeta(symbol);
  const cls = assetClass ?? inferAssetClass(symbol);
  const meta: AssetMeta =
    base.assetClass === cls ? base : ({ ...base, assetClass: cls } as AssetMeta);

  return (
    <span className={cn("inline-flex min-w-0 items-center gap-1.5", className)}>
      <span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center overflow-hidden rounded-md bg-white/5 backdrop-blur-sm ring-1 ring-white/10">
        <LogoBox meta={meta} />
      </span>
      <span className="truncate text-[11px] font-semibold tabular-nums text-white">{symbol}</span>
    </span>
  );
}

/** Larger asset logo (falls back to a brand-colour monogram). */
export function AssetLogo({ symbol, size = 44 }: { symbol: string; size?: number }) {
  const base = getAssetMeta(symbol);
  const cls = inferAssetClass(symbol);
  const meta: AssetMeta =
    base.assetClass === cls ? base : ({ ...base, assetClass: cls } as AssetMeta);
  return (
    <span
      className="flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white/90 ring-1 ring-white/20"
      style={{ width: size, height: size }}
    >
      <LogoBox meta={meta} size={size} />
    </span>
  );
}
