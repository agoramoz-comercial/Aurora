/** Chart helpers (Recharts + small SVGs). Animations off: short, calm UI. */
import type { ReactNode } from "react";
import {
  Bar,
  BarChart,
  Cell,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { k } from "../../lib/format";

export const C = {
  blue: "#60a5fa",
  green: "#34d399",
  amber: "#fbbf24",
  red: "#f87171",
  violet: "#a78bfa",
  gray: "#94a3b8",
  line: "rgba(148,163,184,.12)",
};
export const AX = { stroke: "#7d8ba1", fontSize: 11, tickLine: false };
export const TT = {
  contentStyle: {
    background: "#0d1526",
    border: "1px solid rgba(148,163,184,.3)",
    borderRadius: 8,
    fontSize: 12,
    color: "#e7edf7",
  },
};

export function ChartBox({
  label,
  h = 240,
  children,
}: {
  label: string;
  h?: number;
  children: ReactNode;
}) {
  return (
    <div style={{ height: h }} role="img" aria-label={label}>
      <ResponsiveContainer>{children as React.ReactElement}</ResponsiveContainer>
    </div>
  );
}

/** Horizontal box plot: Q1–Q3 box, median line, P90 whisker, client marker. */
export function BoxPlot({
  q1,
  med,
  q3,
  p90,
  client,
  min,
  max,
  fmt,
  label,
}: {
  q1: number;
  med: number;
  q3: number;
  p90: number;
  client: number;
  min: number;
  max: number;
  fmt: (v: number) => string;
  label: string;
}) {
  const W = 300;
  const sx = (v: number) => 8 + ((v - min) / (max - min || 1)) * (W - 16);
  return (
    <svg
      viewBox={`0 0 ${W} 44`}
      width="100%"
      height={44}
      role="img"
      aria-label={`${label}: Q1 ${fmt(q1)}, mediana ${fmt(med)}, Q3 ${fmt(q3)}, P90 ${fmt(p90)}, cliente ${fmt(client)}`}
    >
      <line x1={sx(q1)} x2={sx(p90)} y1={20} y2={20} stroke={C.gray} />
      <rect
        x={sx(q1)}
        y={10}
        width={Math.max(2, sx(q3) - sx(q1))}
        height={20}
        fill="rgba(96,165,250,.2)"
        stroke={C.blue}
        rx={3}
      />
      <line x1={sx(med)} x2={sx(med)} y1={8} y2={32} stroke={C.blue} strokeWidth={2} />
      <line x1={sx(p90)} x2={sx(p90)} y1={14} y2={26} stroke={C.gray} />
      <circle cx={sx(client)} cy={20} r={5} fill={C.amber} stroke="#060a13" strokeWidth={1.5} />
      <text x={sx(client)} y={42} fontSize={9} fill={C.amber} textAnchor="middle">
        cliente
      </text>
    </svg>
  );
}

export interface WaterStep {
  name: string;
  value: number;
  total?: boolean;
}
/** Waterfall built as stacked bars (invisible base + delta). */
export function Waterfall({
  steps,
  label,
  h = 260,
}: {
  steps: WaterStep[];
  label: string;
  h?: number;
}) {
  let run = 0;
  const data = steps.map((s) => {
    if (s.total) {
      run = s.value;
      return { name: s.name, base: 0, delta: s.value, kind: "total", raw: s.value };
    }
    const base = s.value >= 0 ? run : run + s.value;
    run += s.value;
    return {
      name: s.name,
      base,
      delta: Math.abs(s.value),
      kind: s.value >= 0 ? "up" : "down",
      raw: s.value,
    };
  });
  return (
    <ChartBox label={label} h={h}>
      <BarChart data={data} margin={{ left: 10, right: 10 }}>
        <CartesianGrid stroke={C.line} vertical={false} />
        <XAxis dataKey="name" {...AX} interval={0} />
        <YAxis {...AX} tickFormatter={(v: number) => k(v / 1000)} width={52} />
        <Tooltip
          {...TT}
          formatter={(_v: number, n: string, p: { payload?: { raw?: number } }) =>
            n === "delta" ? [`${k(p.payload?.raw ?? 0)} k MZN`, "Valor"] : ["", ""]
          }
        />
        <Bar isAnimationActive={false} dataKey="base" stackId="a" fill="transparent" />
        <Bar isAnimationActive={false} dataKey="delta" stackId="a" radius={[3, 3, 0, 0]}>
          {data.map((d, i) => (
            <Cell key={i} fill={d.kind === "total" ? C.blue : d.kind === "up" ? C.green : C.red} />
          ))}
        </Bar>
      </BarChart>
    </ChartBox>
  );
}
