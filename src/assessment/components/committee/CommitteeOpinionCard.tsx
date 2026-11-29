import type { CommitteeChair, CommitteeOpinion, Recommendation } from "../../types";
import { Badge, Btn, type Tone } from "../ui/primitives";
import { ConfidenceBadge } from "../workflow/badges";

export const REC_TONE: Record<Recommendation, Tone> = {
  Recomendado: "green",
  "Recomendado com condições": "amber",
  "Diligência adicional": "blue",
  "Não recomendado": "red",
  "Não elegível": "red",
};

export function CommitteeOpinionCard({
  chair,
  op,
  vote,
  onOpinion,
  onVote,
  ro,
}: {
  chair: CommitteeChair;
  op?: CommitteeOpinion;
  vote?: Recommendation;
  onOpinion: () => void;
  onVote: () => void;
  ro: boolean;
}) {
  return (
    <article className="afi-card flex flex-col gap-2 p-3" aria-label={`Cadeira ${chair.cadeira}`}>
      <header className="flex items-start justify-between gap-2">
        <div>
          <h4 className="font-semibold">{chair.cadeira}</h4>
          <p className="text-[11.5px] text-[var(--afi-muted)]">{chair.papel} · papel analítico</p>
        </div>
        {vote ? (
          <Badge tone={REC_TONE[vote]}>Voto: {vote}</Badge>
        ) : (
          <Badge tone="gray">Sem voto</Badge>
        )}
      </header>
      {op ? (
        <dl className="grid gap-1 text-[12.5px]">
          {(
            [
              ["Conclusão", op.conclusao],
              ["Evidência", op.evidencia],
              ["Limitações", op.limitacoes],
              ["Maior risco", op.maiorRisco],
              ["Condição", op.condicao],
            ] as const
          ).map(([k, v]) => (
            <div key={k} className="grid grid-cols-[92px_1fr] gap-2">
              <dt className="text-[var(--afi-dim)]">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Badge tone={REC_TONE[op.recomendacao]}>{op.recomendacao}</Badge>
            <ConfidenceBadge value={op.confianca} />
            {op.data === "demo" ? <Badge tone="amber">Rascunho demo</Badge> : null}
          </div>
        </dl>
      ) : (
        <p className="text-[12.5px] text-[var(--afi-amber)]">Parecer em falta.</p>
      )}
      <div className="mt-auto flex gap-2 pt-1">
        <Btn size="sm" disabled={ro} onClick={onOpinion}>
          {op ? "Rever parecer" : "Emitir parecer"}
        </Btn>
        <Btn
          size="sm"
          disabled={ro || !op}
          title={!op ? "Emita o parecer antes de votar" : undefined}
          onClick={onVote}
        >
          Registar voto
        </Btn>
      </div>
    </article>
  );
}
