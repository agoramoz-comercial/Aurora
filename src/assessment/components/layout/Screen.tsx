/**
 * Mandatory frame for each of the 34 screens. Renders the 20-point pattern:
 * title, objective, breadcrumb, position, status, primary/secondary action,
 * previous/next, contextual help, required info, validations, error, empty
 * and loading states, confirmation for critical actions, role permissions,
 * data source, confidence and change log.
 */
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  HelpCircle,
  History,
  KeyRound,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { STEPS, access, stepByN, type Access } from "../../domain/steps";
import { firstBlockedBefore, gate } from "../../domain/derived";
import { useHub, type HubState } from "../../hooks/useHub";
import { ROLE_LABEL } from "../../data/demo";
import type { Confidence, UserRole } from "../../types";
import { Banner, Btn, ConfirmModal, Drawer, EmptyState, Skeleton } from "../ui/primitives";
import { ConfidenceBadge, DemoBadge, SourceBadge, StatusBadge, TagBadge } from "../workflow/badges";
import { processStatus, useGo } from "./AppShell";
import { AuditTimeline } from "../reporting/AuditTimeline";

export interface ScreenAction {
  label: string;
  onClick: () => void;
  icon?: LucideIcon;
  disabled?: boolean;
  disabledReason?: string;
  danger?: boolean;
  /** Ask for confirmation (critical action). */
  confirm?: { title: string; description?: string; requireReason?: boolean; confirmLabel?: string };
  /** Runs instead of onClick when confirm requires a reason. */
  onConfirm?: (reason: string) => void;
}

const ScreenCtx = createContext<{ ro: boolean; acc: Access }>({ ro: false, acc: "editar" });
/** ro = read-only for the current role on this step. */
export const useScreen = () => useContext(ScreenCtx);

function ActionButton({
  a,
  variant,
  ro,
}: {
  a: ScreenAction;
  variant: "primary" | "default";
  ro: boolean;
}) {
  const [open, setOpen] = useState(false);
  const disabled = ro || a.disabled;
  const reason = ro
    ? "Sem permissão de edição para este perfil."
    : a.disabled
      ? a.disabledReason
      : undefined;
  return (
    <>
      <Btn
        variant={a.danger ? "danger" : variant}
        icon={a.icon}
        disabled={disabled}
        title={reason}
        aria-describedby={reason ? undefined : undefined}
        onClick={() => (a.confirm ? setOpen(true) : a.onClick())}
      >
        {a.label}
      </Btn>
      {a.confirm ? (
        <ConfirmModal
          open={open}
          onOpenChange={setOpen}
          title={a.confirm.title}
          description={a.confirm.description}
          confirmLabel={a.confirm.confirmLabel ?? a.label}
          danger={a.danger}
          requireReason={a.confirm.requireReason}
          onConfirm={(r) => (a.onConfirm ? a.onConfirm(r) : a.onClick())}
        />
      ) : null}
    </>
  );
}

function PermissionsTable({ n }: { n: number }) {
  const st = stepByN(n)!;
  return (
    <table className="afi-table">
      <caption className="sr-only">Permissões por perfil</caption>
      <thead>
        <tr>
          <th scope="col">Perfil</th>
          <th scope="col">Acesso</th>
        </tr>
      </thead>
      <tbody>
        {(Object.keys(ROLE_LABEL) as UserRole[]).map((r) => {
          const a = access(st, r);
          return (
            <tr key={r}>
              <td>{ROLE_LABEL[r]}</td>
              <td>{a === "editar" ? "Editar" : a === "ver" ? "Só leitura" : "Sem acesso"}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function PreviewState({
  p,
  children,
  retry,
}: {
  p: HubState["preview"];
  children: ReactNode;
  retry: () => void;
}) {
  switch (p) {
    case "carregamento":
      return <Skeleton rows={6} />;
    case "vazio":
      return (
        <EmptyState
          title="Ainda não há dados neste passo"
          text="Quando os passos anteriores forem concluídos, a informação aparece aqui."
        />
      );
    case "erro":
      return (
        <Banner
          kind="error"
          action={
            <Btn size="sm" onClick={retry}>
              Tentar de novo
            </Btn>
          }
        >
          Não foi possível carregar este passo (erro simulado). Nenhum dado foi alterado.
        </Banner>
      );
    case "semPermissao":
      return <NoAccess />;
    default:
      return (
        <>
          {p === "bloqueado" ? (
            <Banner kind="lock">
              Processo bloqueado por Risco e compliance (simulado). Só leitura até ser desbloqueado.
            </Banner>
          ) : null}
          {p === "insuficiente" ? (
            <Banner kind="warn">
              Informação insuficiente: faltam documentos críticos para concluir este passo.
            </Banner>
          ) : null}
          {p === "baixaConfianca" ? (
            <Banner kind="warn">
              Baixa confiança: parte dos dados tem confiança inferior a 75% e requer revisão humana.
            </Banner>
          ) : null}
          {p === "desatualizada" ? (
            <Banner
              kind="warn"
              action={
                <Btn size="sm" onClick={retry}>
                  Carregar versão atual
                </Btn>
              }
            >
              Está a ver uma versão desatualizada. Outro utilizador gravou uma versão mais recente.
            </Banner>
          ) : null}
          {p === "naoGuardada" ? (
            <Banner
              kind="info"
              action={
                <span className="flex gap-2">
                  <Btn size="sm" onClick={retry}>
                    Descartar
                  </Btn>
                  <Btn size="sm" variant="primary" onClick={retry}>
                    Guardar
                  </Btn>
                </span>
              }
            >
              Tem alterações não guardadas neste passo.
            </Banner>
          ) : null}
          <div className={p === "bloqueado" ? "pointer-events-none opacity-60" : undefined}>
            {children}
          </div>
        </>
      );
  }
}

function NoAccess({ edit }: { edit?: UserRole }) {
  const { s, act } = useHub();
  return (
    <div className="afi-card grid place-items-center px-6 py-14 text-center">
      <KeyRound size={28} aria-hidden className="text-[var(--afi-dim)]" />
      <p className="mt-3 font-semibold">Sem permissão</p>
      <p className="mt-1 max-w-md text-[13px] text-[var(--afi-muted)]">
        O perfil «{ROLE_LABEL[s.role]}» não tem acesso a este passo (princípio do menor privilégio).
        Troque de perfil no menu do utilizador para rever a matriz.
      </p>
      {edit ? (
        <Btn className="mt-4" onClick={() => act({ role: edit })}>
          Mudar para «{ROLE_LABEL[edit]}» (demo)
        </Btn>
      ) : null}
    </div>
  );
}

export function Screen({
  n,
  primary,
  secondary,
  extra,
  confidence,
  source,
  aside,
  children,
}: {
  n: number;
  primary?: ScreenAction;
  secondary?: ScreenAction;
  extra?: ReactNode;
  confidence?: number | Confidence;
  source?: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  const { s, act } = useHub();
  const go = useGo();
  const meta = stepByN(n)!;
  const acc = access(meta, s.role);
  const ro = acc !== "editar" || s.preview === "bloqueado";
  const [help, setHelp] = useState(false);
  const [log, setLog] = useState(false);
  const [loading, setLoading] = useState(true);
  const g = gate(n, s);
  const blockedAt = firstBlockedBefore(n, s);
  const events = s.audit.filter((e) => e.passo === n);

  useEffect(() => {
    act((st) => ({
      currentStep: n,
      visited: st.visited.includes(n) ? st.visited : [...st.visited, n],
    }));
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 220);
    window.scrollTo({ top: 0 });
    return () => clearTimeout(t);
  }, [n, act]);

  const nextBtn = (
    <Btn
      variant="primary"
      icon={ArrowRight}
      disabled={!g.ok || n === 34}
      aria-describedby={!g.ok ? "afi-gate" : undefined}
      onClick={() => go(n + 1)}
    >
      Seguinte
    </Btn>
  );

  return (
    <ScreenCtx.Provider value={{ ro, acc }}>
      <div className="afi-fade mx-auto max-w-[1440px]">
        <nav
          aria-label="Breadcrumb"
          className="mb-2 flex flex-wrap items-center gap-1 text-[12px] text-[var(--afi-muted)]"
        >
          <span>Processos</span>
          <ChevronRight size={12} aria-hidden />
          <span>{s.process.id ?? "Novo processo"}</span>
          <ChevronRight size={12} aria-hidden />
          <span>{meta.secao}</span>
          <ChevronRight size={12} aria-hidden />
          <span aria-current="page" className="text-[var(--afi-text)]">
            {String(n).padStart(2, "0")} {meta.titulo}
          </span>
        </nav>

        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="num rounded-md bg-[rgba(37,99,235,.2)] px-2 py-0.5 text-[12px] font-semibold text-[#bfdbfe]">
                Passo {n} de {STEPS.length} · Lote {meta.lote}
              </span>
              <StatusBadge status={processStatus(s)} />
              {meta.tags.map((t) => (
                <TagBadge key={t} tag={t} />
              ))}
            </div>
            <h1 className="mt-2 text-[22px] font-semibold tracking-tight">{meta.titulo}</h1>
            <p className="mt-0.5 text-[13.5px] text-[var(--afi-muted)]">
              <span className="sr-only">Objetivo: </span>
              {meta.objetivo}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <SourceBadge source={source ?? meta.fonte} />
              {confidence !== undefined ? <ConfidenceBadge value={confidence} /> : null}
              <DemoBadge />
              <span className="inline-flex items-center gap-1 text-[12px] text-[var(--afi-muted)]">
                <ShieldCheck size={13} aria-hidden />
                {ROLE_LABEL[s.role]}:{" "}
                {acc === "editar" ? "pode editar" : acc === "ver" ? "só leitura" : "sem acesso"}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Btn icon={HelpCircle} onClick={() => setHelp(true)}>
              Ajuda
            </Btn>
            <Btn icon={History} onClick={() => setLog(true)}>
              Alterações ({events.length})
            </Btn>
          </div>
        </div>

        {blockedAt && n > 1 ? (
          <div className="mt-3">
            <Banner
              kind="warn"
              action={
                <Btn size="sm" onClick={() => go(blockedAt)}>
                  Ir ao passo {blockedAt}
                </Btn>
              }
            >
              Pré-requisito em falta no passo {blockedAt} ({stepByN(blockedAt)!.titulo}):{" "}
              {gate(blockedAt, s).motivo} Está a rever este ecrã em modo wireframe; os resultados
              não estão validados.
            </Banner>
          </div>
        ) : null}
        {acc === "ver" && s.preview === "normal" ? (
          <div className="mt-3">
            <Banner
              kind="lock"
              action={
                <Btn
                  size="sm"
                  onClick={() =>
                    act(
                      { role: meta.editar[0]! },
                      {
                        tipo: "Edição",
                        oQue: `Perfil de demonstração alterado para ${ROLE_LABEL[meta.editar[0]!]}`,
                      },
                    )
                  }
                >
                  Mudar para «{ROLE_LABEL[meta.editar[0]!]}» (demo)
                </Btn>
              }
            >
              Só leitura para o perfil «{ROLE_LABEL[s.role]}». Quem edita este passo:{" "}
              {meta.editar.map((r) => ROLE_LABEL[r]).join(", ")}.
            </Banner>
          </div>
        ) : null}

        <div className={aside ? "mt-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]" : "mt-4"}>
          <div className="min-w-0 space-y-4">
            {acc === "nenhum" ? (
              <NoAccess edit={meta.editar[0]} />
            ) : loading ? (
              <Skeleton rows={5} />
            ) : (
              <PreviewState p={s.preview} retry={() => act({ preview: "normal" })}>
                {children}
              </PreviewState>
            )}
          </div>
          {aside && acc !== "nenhum" ? (
            <aside aria-label="Painel contextual" className="space-y-3">
              {aside}
            </aside>
          ) : null}
        </div>

        <div className="bottom-0 z-10 mt-6 border-t md:sticky border-[var(--afi-line)] bg-[rgba(6,10,19,.9)] py-3 backdrop-blur">
          <div className="flex flex-wrap items-center gap-2">
            <Btn icon={ArrowLeft} disabled={n === 1} onClick={() => go(n - 1)}>
              Anterior
            </Btn>
            <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
              {extra}
              {secondary ? <ActionButton a={secondary} variant="default" ro={ro} /> : null}
              {primary ? <ActionButton a={primary} variant="primary" ro={ro} /> : null}
              {nextBtn}
            </div>
          </div>
          {!g.ok ? (
            <p
              id="afi-gate"
              className="mt-2 text-right text-[12px] text-[var(--afi-amber)]"
              role="status"
            >
              Avanço bloqueado: {g.motivo}
            </p>
          ) : null}
        </div>
      </div>

      <Drawer open={help} onOpenChange={setHelp} title={`Ajuda · Passo ${n}`}>
        <section>
          <h4 className="font-semibold">Objetivo</h4>
          <p className="text-[13px] text-[var(--afi-muted)]">{meta.objetivo}</p>
        </section>
        <section>
          <h4 className="font-semibold">Como usar</h4>
          <p className="text-[13px] text-[var(--afi-muted)]">{meta.ajuda}</p>
        </section>
        <section>
          <h4 className="font-semibold">Informação obrigatória</h4>
          {meta.obrigatorio.length ? (
            <ul className="list-disc pl-5 text-[13px] text-[var(--afi-muted)]">
              {meta.obrigatorio.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          ) : (
            <p className="text-[13px] text-[var(--afi-muted)]">Nenhuma.</p>
          )}
        </section>
        <section>
          <h4 className="font-semibold">Validações</h4>
          <ul className="list-disc pl-5 text-[13px] text-[var(--afi-muted)]">
            {meta.validacoes.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
        </section>
        <section>
          <h4 className="mb-2 font-semibold">Permissões por perfil</h4>
          <PermissionsTable n={n} />
        </section>
        <section>
          <h4 className="font-semibold">Origem dos dados</h4>
          <p className="text-[13px] text-[var(--afi-muted)]">{source ?? meta.fonte}</p>
        </section>
      </Drawer>
      <Drawer open={log} onOpenChange={setLog} title={`Registo de alterações · Passo ${n}`}>
        <AuditTimeline events={events} empty="Ainda não há alterações neste passo." />
      </Drawer>
    </ScreenCtx.Provider>
  );
}
