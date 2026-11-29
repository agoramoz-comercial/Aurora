const nf0 = new Intl.NumberFormat("pt-PT", { maximumFractionDigits: 0 });
const nf1 = new Intl.NumberFormat("pt-PT", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const nf2 = new Intl.NumberFormat("pt-PT", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const bad = (n: number) => !Number.isFinite(n);

/** Thousands of MZN as integer «868 000». */
export const k = (n: number) => (bad(n) ? "—" : nf0.format(Math.round(n)));
/** Thousands of MZN shown in millions with unit: «868,0 M MZN». */
export const mzn = (n: number) => (bad(n) ? "—" : `${nf1.format(n / 1000)} M MZN`);
export const pct = (n: number, d = 1) =>
  bad(n) ? "—" : `${d === 2 ? nf2.format(n) : nf1.format(n)}%`;
export const x = (n: number) => (bad(n) ? "—" : `${nf2.format(n)}x`);
export const days = (n: number) => (bad(n) ? "—" : `${nf0.format(Math.round(n))} dias`);
export const n0 = (n: number) => (bad(n) ? "—" : nf0.format(n));
export const n1 = (n: number) => (bad(n) ? "—" : nf1.format(n));
export const conf = (c: number) => `${Math.round(c * 100)}%`;
export const signed = (n: number, f: (v: number) => string) => (n > 0 ? `+${f(n)}` : f(n));

export function unitFmt(u: "%" | "x" | "dias", v: number) {
  return u === "%" ? pct(v) : u === "x" ? x(v) : days(v);
}

export const nowStamp = () => {
  const d = new Date();
  const p = (v: number) => String(v).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
};
