/** Drawer «Origem do dado / Explicação da fórmula»: document → data → calculation → conclusion. */
import { ArrowDown } from "lucide-react";
import { Drawer, Kv } from "../ui/primitives";
import { OriginBadge, PeriodBadge } from "../workflow/badges";
import type { LineDef } from "./FinancialTable";
import { periodType, type YearRow } from "../../domain/model";
import { k } from "../../lib/format";

export function TraceDrawer({
  open,
  onOpenChange,
  line,
  ano,
  rows,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  line: LineDef | null;
  ano: number;
  rows: YearRow[];
}) {
  if (!line) return null;
  const r = rows.find((x) => x.ano === ano)!;
  const tipo = periodType(ano);
  const doc =
    tipo === "Histórico"
      ? ano === 2023
        ? "D03 · Contas 2023 (digitalizado)"
        : ano === 2024
          ? "D02 · Relatório de contas 2024"
          : "D01 · Relatório de contas 2025"
      : "Modelo · pressupostos do passo 16";
  const chain = [
    { t: "Documento", v: doc },
    { t: "Dado", v: `${line.label} ${ano}: ${k(Number(r[line.key]))} k MZN` },
    {
      t: "Cálculo",
      v:
        line.formula ??
        (line.origem === "Importado"
          ? "Valor importado, sem transformação"
          : "Soma das linhas acima"),
    },
    {
      t: "Conclusão",
      v: "Usado no diagnóstico (passo 11), valuation (passo 25) e relatório (passo 34)",
    },
  ];
  return (
    <Drawer open={open} onOpenChange={onOpenChange} title={`Origem do dado · ${line.label}`}>
      <div className="flex flex-wrap gap-2">
        <PeriodBadge tipo={tipo} />
        <OriginBadge origem={line.origem} />
      </div>
      <div>
        <Kv k="Valor" v={`${k(Number(r[line.key]))} k MZN`} />
        <Kv k="Período" v={`${ano} (${tipo})`} />
        <Kv k="Unidade" v="Milhares de MZN" />
        <Kv k="Fórmula" v={line.formula ?? "—"} />
      </div>
      <section aria-label="Rastreabilidade">
        <h4 className="mb-2 font-semibold">Rastreabilidade</h4>
        <ol className="space-y-1">
          {chain.map((c, i) => (
            <li key={c.t}>
              <div className="afi-card p-2.5 text-[12.5px]">
                <div className="text-[11px] uppercase tracking-wide text-[var(--afi-dim)]">
                  {c.t}
                </div>
                {c.v}
              </div>
              {i < chain.length - 1 ? (
                <ArrowDown size={14} aria-hidden className="mx-auto my-1 text-[var(--afi-dim)]" />
              ) : null}
            </li>
          ))}
        </ol>
      </section>
      <p className="text-[12px] text-[var(--afi-dim)]">
        Dados fictícios para demonstração do wireframe.
      </p>
    </Drawer>
  );
}
