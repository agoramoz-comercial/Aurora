import {
  AlertOctagon,
  CheckCircle2,
  FlaskConical,
  Gauge,
  Link2,
  Plug,
  UserCheck,
  XCircle,
} from "lucide-react";
import type { ReactNode } from "react";
import type { Confidence, ModelCheck, PeriodType, ProcessStatus, ValueOrigin } from "../../types";
import type { Tag } from "../../domain/steps";
import { Badge, type Tone } from "../ui/primitives";
import { k } from "../../lib/format";

const STATUS_TONE: Partial<Record<ProcessStatus, Tone>> = {
  Rascunho: "gray",
  "Modelo pronto": "green",
  "Diligência adicional": "amber",
  "Aprovação final": "amber",
  Aprovado: "green",
  "Aprovado com condições": "amber",
  Rejeitado: "red",
  "Em monitorização": "violet",
  Encerrado: "gray",
};
export const StatusBadge = ({ status }: { status: ProcessStatus }) => (
  <Badge tone={STATUS_TONE[status] ?? "blue"}>{status}</Badge>
);

export function ConfidenceBadge({ value }: { value: number | Confidence }) {
  const level: Confidence =
    typeof value === "number" ? (value >= 0.9 ? "Alta" : value >= 0.75 ? "Média" : "Baixa") : value;
  const tone: Tone = level === "Alta" ? "green" : level === "Média" ? "amber" : "red";
  const txt = typeof value === "number" ? `${level} · ${Math.round(value * 100)}%` : level;
  return (
    <Badge tone={tone} icon={Gauge} title="Indicação de confiança">
      <span className="sr-only">Confiança </span>
      {txt}
    </Badge>
  );
}

export const SourceBadge = ({ source }: { source: string }) => (
  <Badge tone="gray" icon={Link2} title="Fonte ou origem dos dados">
    <span className="sr-only">Fonte: </span>
    {source}
  </Badge>
);

export function PeriodBadge({ tipo }: { tipo: PeriodType }) {
  const tone: Tone = tipo === "Histórico" ? "blue" : tipo === "Estimativa" ? "amber" : "violet";
  return <Badge tone={tone}>{tipo}</Badge>;
}

export function OriginBadge({ origem }: { origem: ValueOrigin }) {
  const tone: Tone =
    origem === "Importado"
      ? "blue"
      : origem === "Calculado"
        ? "gray"
        : origem === "Ajustado"
          ? "amber"
          : origem === "Manual"
            ? "violet"
            : "amber";
  return <Badge tone={tone}>{origem}</Badge>;
}

const TAG: Record<Tag, { tone: Tone; icon: typeof Plug }> = {
  Funcional: { tone: "green", icon: CheckCircle2 },
  Demonstração: { tone: "amber", icon: FlaskConical },
  "Integração futura": { tone: "gray", icon: Plug },
  "Requer validação humana": { tone: "violet", icon: UserCheck },
};
export const TagBadge = ({ tag }: { tag: Tag }) => (
  <Badge tone={TAG[tag].tone} icon={TAG[tag].icon}>
    {tag}
  </Badge>
);

export const DemoBadge = () => (
  <Badge tone="amber" icon={FlaskConical} title="Dados fictícios para demonstração do wireframe.">
    Dados de demonstração
  </Badge>
);

export type Nature =
  | "Facto"
  | "Estimativa"
  | "Hipótese"
  | "Cenário"
  | "Recomendação"
  | "Não disponível"
  | "Dado do cliente";
export function NatureBadge({ n }: { n: Nature | string }) {
  const tone: Tone =
    n === "Facto"
      ? "blue"
      : n === "Estimativa"
        ? "amber"
        : n === "Hipótese"
          ? "violet"
          : n === "Cenário"
            ? "violet"
            : n === "Recomendação"
              ? "green"
              : "gray";
  return <Badge tone={tone}>{n}</Badge>;
}

export function MetricCard({
  label,
  value,
  sub,
  tone,
  onClick,
  footer,
}: {
  label: ReactNode;
  value: ReactNode;
  sub?: ReactNode;
  tone?: "good" | "warn" | "bad";
  onClick?: () => void;
  footer?: ReactNode;
}) {
  const color =
    tone === "good"
      ? "text-[var(--afi-green)]"
      : tone === "warn"
        ? "text-[var(--afi-amber)]"
        : tone === "bad"
          ? "text-[var(--afi-red)]"
          : "";
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className="afi-card block w-full p-4 text-left transition-colors duration-200 hover:border-[var(--afi-line2)]"
    >
      <div className="text-[12px] text-[var(--afi-muted)]">{label}</div>
      <div className={`num mt-1 !text-left text-[22px] font-semibold tracking-tight ${color}`}>
        {value}
      </div>
      {sub ? <div className="mt-1 text-[12px] text-[var(--afi-muted)]">{sub}</div> : null}
      {footer ? <div className="mt-2">{footer}</div> : null}
    </Tag>
  );
}

export function ModelCheckCard({ c, actions }: { c: ModelCheck; actions?: ReactNode }) {
  const st = c.ok ? "ok" : c.justificado ? "just" : "fail";
  return (
    <div className="afi-card flex flex-col gap-2 p-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="font-semibold">{c.nome}</div>
          <div className="text-[12px] text-[var(--afi-muted)]">{c.formula}</div>
        </div>
        {st === "ok" ? (
          <Badge tone="green" icon={CheckCircle2}>
            Aprovado
          </Badge>
        ) : st === "just" ? (
          <Badge tone="amber" icon={AlertOctagon}>
            Justificado
          </Badge>
        ) : (
          <Badge tone="red" icon={XCircle}>
            Falhou
          </Badge>
        )}
      </div>
      <div className="grid grid-cols-3 gap-2 text-[12px]">
        <div>
          <div className="text-[var(--afi-dim)]">Diferença</div>
          <div className="num !text-left">{k(c.diferenca)} k MZN</div>
        </div>
        <div>
          <div className="text-[var(--afi-dim)]">Tolerância</div>
          <div className="num !text-left">{k(c.tolerancia)} k MZN</div>
        </div>
        <div>
          <div className="text-[var(--afi-dim)]">Severidade</div>
          <div>{c.severidade}</div>
        </div>
      </div>
      <div className="text-[11.5px] text-[var(--afi-dim)]">Origem: {c.origem}</div>
      {c.justificado ? (
        <div className="text-[12px] text-[var(--afi-amber)]">Justificação: {c.justificado}</div>
      ) : null}
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}
