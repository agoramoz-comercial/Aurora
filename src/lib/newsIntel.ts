/**
 * News intelligence — pure functions over real, sourced data (src/data/newsIntel.json,
 * built by scripts/news-intel/build.mjs from Yahoo Finance and SEC EDGAR).
 * Verdict, probability (Wilson 90%), backtest stats and a reliability score.
 */
import data from "@/data/newsIntel.json";

export type SourceType = "SEC" | "Oficial" | "Mercado" | "Imprensa" | "Social";
export interface IntelSource {
  type: SourceType;
  name: string;
  date: string;
  url: string;
}
export interface Analog {
  date: string;
  label: string;
  h1: number;
  h2: number;
  path: number[];
  ref?: string;
}
export interface Catalyst {
  t: string;
  tone: number;
}
export interface NewsIntel {
  horizons?: string[];
  steps?: string[];
  analogLabel?: string;
  analogs: Analog[];
  catalysts: Catalyst[];
  drivers: string[];
  sources: IntelSource[];
  observed?: { from: string; to: string; change: number; path: [string, number][]; note: string };
}
export type Direction = 1 | -1 | 0;

export const COLLECTED_AT: string = data.collectedAt;
export const intelFor = (id: string): NewsIntel | undefined =>
  (data.items as unknown as Record<string, NewsIntel>)[id];

export const MIN_SAMPLE = 5;
const sgn = (x: number): Direction => (x > 0 ? 1 : x < 0 ? -1 : 0);
const mean = (a: number[]) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);
const median = (a: number[]) => {
  if (!a.length) return 0;
  const s = [...a].sort((x, y) => x - y);
  const m = s.length >> 1;
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};

/** Wilson score interval at 90% (z = 1.645). Returns null when n < MIN_SAMPLE. */
export function probability(hits: number, n: number) {
  if (n < MIN_SAMPLE) return null;
  const z = 1.645;
  const p = hits / n;
  const d = 1 + (z * z) / n;
  const c = (p + (z * z) / (2 * n)) / d;
  const h = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
  return { p, lo: Math.max(0, c - h), hi: Math.min(1, c + h), hits, n };
}

export function backtest(analogs: Analog[]) {
  const h1 = analogs.map((a) => a.h1);
  const h2 = analogs.map((a) => a.h2);
  const len = Math.max(0, ...analogs.map((a) => a.path.length));
  const avgPath = Array.from({ length: len }, (_, i) => mean(analogs.map((a) => a.path[i] ?? 0)));
  return {
    n: analogs.length,
    mean1: mean(h1),
    median1: median(h1),
    mean2: mean(h2),
    median2: median(h2),
    up2: h2.filter((x) => x > 0).length,
    worst: analogs.length ? analogs.reduce((a, b) => (b.h2 < a.h2 ? b : a)) : undefined,
    best: analogs.length ? analogs.reduce((a, b) => (b.h2 > a.h2 ? b : a)) : undefined,
    avgPath,
  };
}

/**
 * Verdict: weighted sum of three signals, each −1…+1.
 * price move of the news (0.4) · average 2nd-horizon move of the analogs (0.35) ·
 * net tone of the catalysts (0.25). > +0.2 positive, < −0.2 negative, otherwise mixed.
 */
export function verdict(priceChange: number, intel: NewsIntel) {
  const bt = backtest(intel.analogs);
  const tones = intel.catalysts.map((c) => c.tone);
  const tone = tones.length ? mean(tones) : 0;
  const s1 = sgn(priceChange);
  const s2 = bt.n >= MIN_SAMPLE ? sgn(bt.mean2) : 0;
  const score = 0.4 * s1 + 0.35 * s2 + 0.25 * tone;
  const dir: Direction = score > 0.2 ? 1 : score < -0.2 ? -1 : 0;
  const parts = [
    `preço ${s1 > 0 ? "a subir" : s1 < 0 ? "a cair" : "estável"}`,
    bt.n >= MIN_SAMPLE
      ? `análogos em média ${bt.mean2 >= 0 ? "positivos" : "negativos"}`
      : "sem análogos suficientes",
    `catalisadores ${tone > 0.1 ? "favoráveis" : tone < -0.1 ? "desfavoráveis" : "equilibrados"}`,
  ];
  return {
    dir,
    score,
    rule: `Regra: 0,4 × preço + 0,35 × análogos + 0,25 × catalisadores = ${score.toFixed(2)} (${parts.join("; ")}).`,
  };
}

/** Probability that the move goes in `dir` over the 2nd horizon, from the analogs. */
export function directionalProbability(intel: NewsIntel, dir: Direction) {
  if (dir === 0) return null;
  const n = intel.analogs.length;
  const hits = intel.analogs.filter((a) => sgn(a.h2) === dir).length;
  return probability(hits, n);
}

/** 0–100: source quality and count, sample size and agreement of the signals. */
export function reliability(intel: NewsIntel, v: { dir: Direction; score: number }) {
  const w: Record<SourceType, number> = {
    SEC: 30,
    Oficial: 22,
    Mercado: 18,
    Imprensa: 10,
    Social: 5,
  };
  const src = Math.min(55, intel.sources.reduce((s, x) => s + w[x.type], 0) * 0.7);
  const sample = (Math.min(intel.analogs.length, 12) / 12) * 30;
  const agree = Math.min(15, Math.abs(v.score) * 15);
  return Math.round(src + sample + agree);
}

/** Share of analogs that ended the 2nd horizon higher (null if n < MIN_SAMPLE). */
export const upProbability = (intel: NewsIntel) =>
  probability(intel.analogs.filter((a) => a.h2 > 0).length, intel.analogs.length);
