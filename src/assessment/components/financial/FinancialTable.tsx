import type { ValueOrigin } from "../../types";
import { periodType, type YearRow } from "../../domain/model";
import { k } from "../../lib/format";
import { cx } from "../ui/primitives";

export interface LineDef {
  key: keyof YearRow;
  label: string;
  total?: boolean;
  neg?: boolean;
  origem: ValueOrigin;
  formula?: string;
}

export const IS_LINES: LineDef[] = [
  { key: "receita", label: "Receita", origem: "Importado" },
  { key: "cogs", label: "COGS (custo das vendas)", neg: true, origem: "Importado" },
  {
    key: "lucroBruto",
    label: "Lucro bruto (Gross profit)",
    total: true,
    origem: "Calculado",
    formula: "Receita − COGS",
  },
  { key: "opex", label: "OpEx (FSE + pessoal)", neg: true, origem: "Importado" },
  {
    key: "ebitda",
    label: "EBITDA",
    total: true,
    origem: "Calculado",
    formula: "Lucro bruto − OpEx",
  },
  {
    key: "da",
    label: "Depreciações e amortizações",
    neg: true,
    origem: "Calculado",
    formula: "9% × PP&E inicial",
  },
  { key: "ebit", label: "EBIT", total: true, origem: "Calculado", formula: "EBITDA − D&A" },
  { key: "juros", label: "Juros", neg: true, origem: "Calculado", formula: "18% × dívida inicial" },
  {
    key: "impostos",
    label: "Impostos (IRPC)",
    neg: true,
    origem: "Calculado",
    formula: "32% × max(0, EBT)",
  },
  {
    key: "resultadoLiquido",
    label: "Resultado líquido",
    total: true,
    origem: "Calculado",
    formula: "EBT − impostos",
  },
];

export const BS_LINES: LineDef[] = [
  {
    key: "caixa",
    label: "Caixa e equivalentes",
    origem: "Calculado",
    formula: "Caixa final do cash flow",
  },
  { key: "clientes", label: "Clientes", origem: "Calculado", formula: "Receita × DSO / 365" },
  { key: "inventario", label: "Inventário", origem: "Calculado", formula: "COGS × DIO / 365" },
  {
    key: "ppe",
    label: "PP&E (ativo fixo tangível)",
    origem: "Calculado",
    formula: "Inicial + capex − D&A",
  },
  { key: "totalAtivo", label: "Total do ativo", total: true, origem: "Calculado" },
  { key: "fornecedores", label: "Fornecedores", origem: "Calculado", formula: "COGS × DPO / 365" },
  { key: "divida", label: "Dívida financeira", origem: "Importado" },
  {
    key: "capitalProprio",
    label: "Capital próprio",
    origem: "Calculado",
    formula: "Inicial + resultado líquido",
  },
  {
    key: "totalPassivoCapital",
    label: "Total passivo + capital",
    total: true,
    origem: "Calculado",
  },
];

export const CF_LINES: LineDef[] = [
  { key: "resultadoLiquido", label: "Resultado líquido", origem: "Calculado" },
  { key: "da", label: "+ D&A", origem: "Calculado" },
  { key: "varClientes", label: "− Δ Clientes", neg: true, origem: "Calculado" },
  { key: "varInventario", label: "− Δ Inventário", neg: true, origem: "Calculado" },
  { key: "varFornecedores", label: "+ Δ Fornecedores", origem: "Calculado" },
  { key: "cfo", label: "Cash flow operacional", total: true, origem: "Calculado" },
  { key: "capex", label: "Capex", neg: true, origem: "Calculado" },
  { key: "cfi", label: "Cash flow de investimento", total: true, origem: "Calculado" },
  { key: "novaDivida", label: "Nova dívida / financiamento", origem: "Importado" },
  { key: "amortizacao", label: "Amortização de dívida", neg: true, origem: "Importado" },
  { key: "cff", label: "Cash flow de financiamento", total: true, origem: "Calculado" },
  { key: "caixaInicial", label: "Caixa inicial", origem: "Calculado" },
  { key: "caixaFinal", label: "Caixa final", total: true, origem: "Calculado" },
];

const colClass = (ano: number) => {
  const t = periodType(ano);
  return t === "Histórico" ? "afi-col-hist" : t === "Estimativa" ? "afi-col-est" : "afi-col-proj";
};
const headClass = (ano: number) => {
  const t = periodType(ano);
  return t === "Histórico" ? "afi-hist" : t === "Estimativa" ? "afi-est" : "afi-proj";
};

export function FinancialTable({
  rows,
  lines,
  caption,
  years,
  onCell,
  showOrigin,
  adjusted = [],
}: {
  rows: YearRow[];
  lines: LineDef[];
  caption: string;
  years?: number[];
  onCell?: (line: LineDef, ano: number) => void;
  showOrigin?: boolean;
  adjusted?: string[];
}) {
  const ys = years ?? rows.map((r) => r.ano);
  return (
    <div className="afi-table-wrap">
      <table className="afi-table">
        <caption className="sr-only">{caption} — valores em milhares de MZN</caption>
        <thead>
          <tr>
            <th scope="col">k MZN (milhares de MZN)</th>
            {showOrigin ? <th scope="col">Origem</th> : null}
            {ys.map((y) => (
              <th key={y} scope="col" className={cx("num", colClass(y))}>
                <span className={headClass(y)}>{y}</span>
                <span className="block text-[10px] font-normal text-[var(--afi-dim)]">
                  {periodType(y)}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {lines.map((l) => (
            <tr key={l.label} className={l.total ? "total" : undefined}>
              <th
                scope="row"
                className="!static !bg-transparent font-normal text-[var(--afi-text)]"
                style={{ fontWeight: l.total ? 600 : 400 }}
              >
                {l.label}
                {adjusted.includes(l.key) ? (
                  <span className="ml-1 text-[11px] text-[var(--afi-amber)]">(ajustado)</span>
                ) : null}
              </th>
              {showOrigin ? (
                <td className="text-[11.5px] text-[var(--afi-muted)]">
                  {adjusted.includes(l.key) ? "Ajustado" : l.origem}
                </td>
              ) : null}
              {ys.map((y) => {
                const r = rows.find((x) => x.ano === y)!;
                const v = Number(r[l.key]);
                const shown = l.neg ? -Math.abs(v) : v;
                return (
                  <td key={y} className={cx("num", colClass(y))}>
                    {onCell ? (
                      <button
                        type="button"
                        className="hover:underline"
                        onClick={() => onCell(l, y)}
                        aria-label={`${l.label} ${y}: ${k(shown)} milhares de MZN — ver origem`}
                      >
                        {k(shown)}
                      </button>
                    ) : (
                      k(shown)
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PeriodLegend() {
  return (
    <div className="flex flex-wrap items-center gap-3 text-[12px] text-[var(--afi-muted)]">
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden className="h-2.5 w-2.5 rounded-sm bg-[#60a5fa]" /> Histórico (2023–2025)
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden className="h-2.5 w-2.5 rounded-sm bg-[#fbbf24]" /> Estimativa (2026)
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden className="h-2.5 w-2.5 rounded-sm bg-[#a78bfa]" /> Projeção (2027–2030)
      </span>
      <span>Valores em milhares de MZN.</span>
    </div>
  );
}
