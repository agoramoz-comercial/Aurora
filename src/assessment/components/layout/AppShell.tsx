/** Global shell: sidebar (main nav + 34-step stepper), global header, main + contextual panel. */
import { useNavigate } from "@tanstack/react-router";
import * as Tooltip from "@radix-ui/react-tooltip";
import {
  BarChart3,
  Bell,
  Building2,
  Calculator,
  Check,
  ChevronDown,
  FileStack,
  FileText,
  FolderKanban,
  Globe2,
  History,
  Landmark,
  LayoutDashboard,
  Library,
  Map as MapIcon,
  Lock,
  Menu,
  Settings,
  ShieldAlert,
  Users,
  X as XIcon,
  type LucideIcon,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { NAV, STEPS, stepByN } from "../../domain/steps";
import { gate } from "../../domain/derived";
import { useHub, type Preview } from "../../hooks/useHub";
import { COMPANY, OTHER_COMPANIES, ROLE_LABEL } from "../../data/demo";
import type { ProcessStatus, UserRole } from "../../types";
import { Badge, Drawer, Select, cx } from "../ui/primitives";
import { DemoBadge, StatusBadge } from "../workflow/badges";

const ICONS: Record<string, LucideIcon> = {
  LayoutDashboard,
  Building2,
  FolderKanban,
  FileStack,
  Calculator,
  BarChart3,
  Globe2,
  ShieldAlert,
  Users,
  Landmark,
  FileText,
  History,
  Library,
  Settings,
  Map: MapIcon,
};

export const slugPath = (slug: string) => `/assessment/${slug}`;

export function useGo() {
  const nav = useNavigate();
  return (target: number | string) => {
    const slug = typeof target === "number" ? stepByN(target)!.slug : target;
    void nav({ to: "/assessment/$step", params: { step: slug } });
  };
}

export function processStatus(s: ReturnType<typeof useHub>["s"]): ProcessStatus {
  if (s.monitoring) return "Em monitorização";
  if (s.decision) {
    const r = s.decision.resultado;
    if (r === "Aprovado" || r === "Aprovado com condições" || r === "Rejeitado") return r;
    if (r === "Informação solicitada" || r === "Parecer externo solicitado")
      return "Diligência adicional";
    return "Em comité";
  }
  if (!s.process.id) return "Rascunho";
  const max = Math.max(...s.visited);
  return stepByN(max)!.status;
}

const PREVIEWS: { v: Preview; l: string }[] = [
  { v: "normal", l: "Normal" },
  { v: "carregamento", l: "Carregamento" },
  { v: "vazio", l: "Vazio" },
  { v: "erro", l: "Erro" },
  { v: "bloqueado", l: "Bloqueado" },
  { v: "semPermissao", l: "Sem permissão" },
  { v: "insuficiente", l: "Informação insuficiente" },
  { v: "baixaConfianca", l: "Baixa confiança" },
  { v: "desatualizada", l: "Versão desatualizada" },
  { v: "naoGuardada", l: "Alteração não guardada" },
];

function Stepper({ current, onPick }: { current: number; onPick: (n: number) => void }) {
  const { s } = useHub();
  const [open, setOpen] = useState<Record<number, boolean>>({ 1: true, 2: true, 3: true });
  let blockedFrom: number | null = null;
  for (const st of STEPS)
    if (!gate(st.n, s).ok) {
      blockedFrom = st.n;
      break;
    }
  return (
    <nav aria-label="Passos do processo (34)">
      {([1, 2, 3] as const).map((lote) => (
        <div key={lote} className="mb-1">
          <button
            type="button"
            className="flex w-full items-center justify-between px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--afi-dim)]"
            aria-expanded={open[lote]}
            onClick={() => setOpen((o) => ({ ...o, [lote]: !o[lote] }))}
          >
            Lote {lote} ·{" "}
            {lote === 1 ? "Fluxo documental" : lote === 2 ? "Análise financeira" : "Decisão"}
            <ChevronDown
              size={13}
              className={cx("transition-transform duration-200", !open[lote] && "-rotate-90")}
            />
          </button>
          {open[lote] ? (
            <ol className="space-y-0.5">
              {STEPS.filter((x) => x.lote === lote).map((st) => {
                const done = s.visited.includes(st.n) && gate(st.n, s).ok && st.n !== current;
                const locked = blockedFrom !== null && st.n > blockedFrom;
                return (
                  <li key={st.n}>
                    <button
                      type="button"
                      className="afi-step"
                      aria-current={st.n === current ? "step" : undefined}
                      onClick={() => onPick(st.n)}
                      title={locked ? `Pré-requisito em falta no passo ${blockedFrom}` : st.titulo}
                    >
                      <span
                        className={cx(
                          "afi-dot",
                          done && "border-[var(--afi-green)] text-[var(--afi-green)]",
                          st.n === current &&
                            "border-[var(--afi-blue)] bg-[var(--afi-blue-strong)] text-white",
                        )}
                      >
                        {done ? (
                          <Check size={12} aria-label="concluído" />
                        ) : (
                          String(st.n).padStart(2, "0")
                        )}
                      </span>
                      <span className="min-w-0 flex-1 truncate">{st.curto}</span>
                      {locked ? (
                        <Lock
                          size={11}
                          aria-label="bloqueado por pré-requisito"
                          className="text-[var(--afi-dim)]"
                        />
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ol>
          ) : null}
        </div>
      ))}
    </nav>
  );
}

function SidebarBody({ current, onDone }: { current: number | string; onDone?: () => void }) {
  const go = useGo();
  const pick = (t: number | string) => {
    go(t);
    onDone?.();
  };
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 px-4 py-4">
        <div className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--afi-blue-strong)] text-[13px] font-bold">
          AF
        </div>
        <div className="leading-tight">
          <div className="text-[13px] font-semibold">Financial Intelligence</div>
          <div className="text-[11px] text-[var(--afi-muted)]">& Crowdfunding Assessment Hub</div>
        </div>
      </div>
      <nav aria-label="Navegação principal" className="px-2">
        <ul className="space-y-0.5">
          {NAV.map((item) => {
            const Icon = ICONS[item.icon]!;
            const target = "step" in item ? item.step : item.page;
            const active = "page" in item ? current === item.page : false;
            return (
              <li key={item.label}>
                <button
                  type="button"
                  className="afi-step"
                  aria-current={active ? "page" : undefined}
                  onClick={() => pick(target)}
                >
                  <Icon size={15} aria-hidden />
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="mx-4 my-3 border-t border-[var(--afi-line)]" />
      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-4">
        <Stepper current={typeof current === "number" ? current : 0} onPick={pick} />
      </div>
    </div>
  );
}

export function AppShell({ current, children }: { current: number | string; children: ReactNode }) {
  const { s, act, reset } = useHub();
  const [menu, setMenu] = useState(false);
  const [notif, setNotif] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const status = processStatus(s);
  const notifications = [
    s.fields.some((f) => f.estado === "Por rever" && f.confianca < 0.75) &&
      "Campos de baixa confiança por rever (passo 06)",
    s.mappings.some((m) => m.estado === "Por esclarecer") && "Conta 68.8 por esclarecer (passo 07)",
    !s.histConfirmed && "Dados históricos por confirmar (passo 09)",
    s.info.some((i) => i.decisao === "Pendente") &&
      "Informação complementar sem decisão (passo 27)",
    !s.decision && "Decisão final pendente (passo 33)",
  ].filter(Boolean) as string[];

  return (
    <Tooltip.Provider>
      <div className="afi">
        <a
          href="#afi-main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 afi-btn"
        >
          Saltar para o conteúdo
        </a>
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-[260px] border-r border-[var(--afi-line)] bg-[rgba(6,10,19,.92)] backdrop-blur lg:block">
          <SidebarBody current={current} />
        </aside>
        <Drawer open={menu} onOpenChange={setMenu} title="Menu">
          <div className="-mx-5 -my-4 h-[calc(100vh-64px)]">
            <SidebarBody current={current} onDone={() => setMenu(false)} />
          </div>
        </Drawer>

        <div className="lg:pl-[260px]">
          <header className="sticky top-0 z-20 border-b border-[var(--afi-line)] bg-[rgba(6,10,19,.85)] backdrop-blur">
            <div className="flex flex-wrap items-center gap-2 px-4 py-2.5 md:px-6">
              <button
                type="button"
                className="afi-btn afi-btn-sm lg:hidden"
                aria-label="Abrir menu"
                onClick={() => setMenu(true)}
              >
                <Menu size={15} />
              </button>
              <label className="sr-only" htmlFor="afi-company">
                Empresa
              </label>
              <Select
                id="afi-company"
                className="!w-auto max-w-[220px]"
                value={COMPANY.id}
                onChange={() => undefined}
                options={[
                  { v: COMPANY.id, l: COMPANY.nomeLegal },
                  ...OTHER_COMPANIES.map((c) => ({ v: c.id, l: `${c.nome} — sem acesso no demo` })),
                ]}
              />
              <label className="sr-only" htmlFor="afi-process">
                Processo
              </label>
              <Select
                id="afi-process"
                className="!w-auto max-w-[180px]"
                value={s.process.id ?? "novo"}
                onChange={() => undefined}
                options={[
                  { v: s.process.id ?? "novo", l: s.process.id ?? "Sem processo (rascunho)" },
                ]}
              />
              <StatusBadge status={status} />
              <Badge tone="gray">Versão v0.{s.process.versao}</Badge>
              <span className="hidden md:inline-flex">
                <DemoBadge />
              </span>
              <div className="ml-auto flex items-center gap-2">
                <label className="sr-only" htmlFor="afi-preview">
                  Estado de interface a pré-visualizar
                </label>
                <Select
                  id="afi-preview"
                  className="!w-auto hidden md:block"
                  title="Pré-visualizar estados de interface"
                  value={s.preview}
                  onChange={(e) => act({ preview: e.target.value as Preview })}
                  options={PREVIEWS.map((p) => ({ v: p.v, l: `Estado: ${p.l}` }))}
                />
                <button
                  type="button"
                  className="afi-btn afi-btn-sm relative"
                  aria-label={`Notificações (${notifications.length})`}
                  onClick={() => setNotif(true)}
                >
                  <Bell size={15} />
                  {notifications.length ? (
                    <span className="num absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-[var(--afi-red)] px-1 text-[10px] font-bold text-white">
                      {notifications.length}
                    </span>
                  ) : null}
                </button>
                <button
                  type="button"
                  className="afi-btn afi-btn-sm"
                  aria-haspopup="dialog"
                  onClick={() => setUserMenu(true)}
                >
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-[var(--afi-panel2)] text-[10px] font-bold">
                    {ROLE_LABEL[s.role][0]}
                  </span>
                  <span className="hidden sm:inline">{ROLE_LABEL[s.role]}</span>
                </button>
              </div>
            </div>
          </header>

          <Drawer open={notif} onOpenChange={setNotif} title="Centro de notificações">
            {notifications.length ? (
              <ul className="space-y-2">
                {notifications.map((n) => (
                  <li key={n} className="afi-card p-3 text-[13px]">
                    {n}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[var(--afi-muted)]">Sem notificações.</p>
            )}
          </Drawer>
          <Drawer open={userMenu} onOpenChange={setUserMenu} title="Utilizador e perfil">
            <p className="text-[13px] text-[var(--afi-muted)]">
              Troque de perfil para ver as permissões de cada papel (segregação de funções).
              Utilizadores fictícios.
            </p>
            <div className="grid gap-1.5">
              {(Object.keys(ROLE_LABEL) as UserRole[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  className={cx(
                    "afi-btn justify-between",
                    r === s.role && "border-[var(--afi-blue)]",
                  )}
                  aria-pressed={r === s.role}
                  onClick={() => {
                    act({ role: r });
                    setUserMenu(false);
                  }}
                >
                  {ROLE_LABEL[r]}
                  {r === s.role ? <Check size={14} /> : null}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 border-t border-[var(--afi-line)] pt-3">
              <button
                type="button"
                className="afi-btn"
                onClick={() => {
                  act({ auth: { ...s.auth, loggedIn: false, mfa: false } });
                  setUserMenu(false);
                }}
              >
                Terminar sessão
              </button>
              <button
                type="button"
                className="afi-btn afi-btn-danger"
                onClick={() => {
                  reset();
                  setUserMenu(false);
                }}
              >
                Repor dados de demonstração
              </button>
            </div>
          </Drawer>

          <main id="afi-main" className="px-4 py-5 md:px-6">
            {children}
          </main>
          <footer className="px-6 pb-6 text-[11.5px] text-[var(--afi-dim)]">
            Protótipo de wireframe. Dados fictícios para demonstração do wireframe. Nenhuma firma de
            auditoria, consultora, universidade ou especialista real participou nesta análise.
          </footer>
        </div>
        {menu ? (
          <button type="button" className="sr-only" onClick={() => setMenu(false)}>
            <XIcon />
          </button>
        ) : null}
      </div>
    </Tooltip.Provider>
  );
}
