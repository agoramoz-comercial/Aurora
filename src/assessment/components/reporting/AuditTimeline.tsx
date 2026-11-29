import type { AuditEvent } from "../../types";
import { Badge } from "../ui/primitives";

export function AuditTimeline({
  events,
  empty = "Sem eventos.",
}: {
  events: AuditEvent[];
  empty?: string;
}) {
  if (!events.length) return <p className="text-[13px] text-[var(--afi-muted)]">{empty}</p>;
  return (
    <ol className="relative space-y-3 border-l border-[var(--afi-line2)] pl-4">
      {events.map((e) => (
        <li key={e.id} className="relative">
          <span
            aria-hidden
            className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-[var(--afi-blue)]"
          />
          <div className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--afi-muted)]">
            <time className="num">{e.quando}</time>
            <Badge tone="gray">{e.tipo}</Badge>
            <span>Passo {e.passo}</span>
            <span>{e.versao}</span>
          </div>
          <div className="mt-0.5 text-[13px] font-medium">{e.oQue}</div>
          <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-[12px] text-[var(--afi-muted)]">
            <dt>Quem</dt>
            <dd>{e.quem}</dd>
            {e.anterior !== undefined ? (
              <>
                <dt>Anterior</dt>
                <dd>{e.anterior}</dd>
              </>
            ) : null}
            {e.novo !== undefined ? (
              <>
                <dt>Novo</dt>
                <dd>{e.novo}</dd>
              </>
            ) : null}
            {e.motivo ? (
              <>
                <dt>Motivo</dt>
                <dd>{e.motivo}</dd>
              </>
            ) : null}
            {e.fonte ? (
              <>
                <dt>Fonte</dt>
                <dd>{e.fonte}</dd>
              </>
            ) : null}
            {e.aprovacao ? (
              <>
                <dt>Aprovação</dt>
                <dd>{e.aprovacao}</dd>
              </>
            ) : null}
          </dl>
        </li>
      ))}
    </ol>
  );
}
