import type { Risk } from "../../types";

export const RESIDUAL_FACTOR: Record<Risk["eficacia"], number> = {
  Forte: 0.4,
  Moderada: 0.7,
  Fraca: 0.9,
};
export const inherent = (r: Risk) => r.probabilidade * r.impacto;
export const residual = (r: Risk) => Math.round(inherent(r) * RESIDUAL_FACTOR[r.eficacia]);
export const level = (score: number) =>
  score >= 15 ? "Crítico" : score >= 10 ? "Alto" : score >= 5 ? "Médio" : "Baixo";
export const levelTone = (score: number) =>
  (score >= 15 ? "red" : score >= 10 ? "amber" : score >= 5 ? "blue" : "green") as
    | "red"
    | "amber"
    | "blue"
    | "green";

const cellColor = (p: number, i: number) => {
  const s = p * i;
  return s >= 15
    ? "rgba(248,113,113,.35)"
    : s >= 10
      ? "rgba(251,191,36,.3)"
      : s >= 5
        ? "rgba(96,165,250,.22)"
        : "rgba(52,211,153,.18)";
};

/** 5×5 probability × impact matrix. Each cell lists risk ids (not colour-only). */
export function RiskHeatmap({
  risks,
  mode = "inerente",
}: {
  risks: Risk[];
  mode?: "inerente" | "residual";
}) {
  const place = (r: Risk) => {
    if (mode === "inerente") return [r.probabilidade, r.impacto] as const;
    const f = RESIDUAL_FACTOR[r.eficacia];
    return [
      Math.max(1, Math.round(r.probabilidade * Math.sqrt(f))),
      Math.max(1, Math.round(r.impacto * Math.sqrt(f))),
    ] as const;
  };
  return (
    <div>
      <table
        className="w-full border-separate border-spacing-1 text-[11.5px]"
        aria-label={`Matriz de risco ${mode}: probabilidade × impacto`}
      >
        <caption className="sr-only">Matriz de risco {mode}</caption>
        <thead>
          <tr>
            <th scope="col" className="text-left font-normal text-[var(--afi-dim)]">
              Prob. \ Impacto
            </th>
            {[1, 2, 3, 4, 5].map((i) => (
              <th key={i} scope="col" className="font-normal text-[var(--afi-dim)]">
                {i}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[5, 4, 3, 2, 1].map((p) => (
            <tr key={p}>
              <th scope="row" className="font-normal text-[var(--afi-dim)]">
                {p}
              </th>
              {[1, 2, 3, 4, 5].map((i) => {
                const ids = risks.filter((r) => {
                  const [pp, ii] = place(r);
                  return pp === p && ii === i;
                });
                return (
                  <td
                    key={i}
                    className="h-10 rounded-md text-center align-middle font-semibold"
                    style={{ background: cellColor(p, i) }}
                  >
                    {ids.map((r) => r.id).join(" ")}
                    <span className="sr-only">{ids.length ? "" : "vazio"}</span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-1 text-[11px] text-[var(--afi-dim)]">
        Verde baixo (&lt;5) · azul médio · âmbar alto (≥10) · vermelho crítico (≥15). Os IDs estão
        escritos em cada célula.
      </p>
    </div>
  );
}
