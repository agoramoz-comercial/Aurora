/**
 * Predictable demo state for the wireframe. One reducer, persisted in
 * sessionStorage so going back never loses the demo state. Every mutating
 * action can append an AuditEvent (who, when, what, before, after, why).
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import type {
  AccountMapping,
  ApprovalDecision,
  Assumption,
  AuditEvent,
  CommitteeChair,
  CommitteeOpinion,
  Company,
  ExtractedField,
  FundingStructure,
  InfoItem,
  PeerCompany,
  ProcessStatus,
  Recommendation,
  Report,
  Risk,
  Scenario,
  ScenarioId,
  SourceDocument,
  UserRole,
} from "../types";
import {
  ASSUMPTIONS,
  CHAIRS,
  COMPANY,
  DOCUMENTS,
  EXTRACTED,
  INFO_SEED,
  MAPPINGS,
  OPINIONS_SEED,
  PEERS,
  RISKS,
  ROLE_LABEL,
  STRESS,
} from "../data/demo";
import { SCENARIOS, WACC_BASE, type WaccInput } from "../domain/model";
import { nowStamp } from "../lib/format";

export type Preview =
  | "normal"
  | "carregamento"
  | "vazio"
  | "erro"
  | "bloqueado"
  | "semPermissao"
  | "insuficiente"
  | "baixaConfianca"
  | "desatualizada"
  | "naoGuardada";

export interface HubState {
  role: UserRole;
  auth: { loggedIn: boolean; mfa: boolean; attempts: number; locked: boolean; expired: boolean };
  preview: Preview;
  process: { id: string | null; status: ProcessStatus; versao: number; objetivos: string[] };
  company: Company;
  docs: SourceDocument[];
  processed: boolean;
  fields: ExtractedField[];
  extractionConfirmed: boolean;
  mappings: AccountMapping[];
  checkJustif: Record<string, string>;
  segmentFixed: boolean;
  histConfirmed: boolean;
  histProvisional: boolean;
  modelIntegrated: boolean;
  classConfirmed: boolean;
  dimensaoOverride: string | null;
  peers: PeerCompany[];
  peerConfirmed: boolean;
  assumptions: Assumption[];
  scenarios: Scenario[];
  scenarioSel: ScenarioId;
  nonRecurring: string[];
  waccIn: WaccInput;
  g: number;
  exitMultiple: number;
  info: InfoItem[];
  risks: Risk[];
  stressActive: string[];
  stressRun: boolean;
  chairs: CommitteeChair[];
  conflictsDeclared: boolean;
  committeeConfig: {
    metodologia: string;
    materialidade: number;
    criterios: string;
    fontes: string;
  };
  opinions: CommitteeOpinion[];
  votes: Record<string, Recommendation>;
  funding: FundingStructure;
  checklist: Record<string, boolean>;
  decision: ApprovalDecision | null;
  report: Report;
  monitoring: boolean;
  audit: AuditEvent[];
  visited: number[];
  currentStep: number;
}

export const INITIAL: HubState = {
  role: "analista",
  auth: { loggedIn: false, mfa: false, attempts: 0, locked: false, expired: false },
  preview: "normal",
  process: { id: null, status: "Rascunho", versao: 1, objetivos: [] },
  company: COMPANY,
  docs: [],
  processed: false,
  fields: EXTRACTED,
  extractionConfirmed: false,
  mappings: MAPPINGS,
  checkJustif: {},
  segmentFixed: false,
  histConfirmed: false,
  histProvisional: false,
  modelIntegrated: false,
  classConfirmed: false,
  dimensaoOverride: null,
  peers: PEERS,
  peerConfirmed: false,
  assumptions: ASSUMPTIONS,
  scenarios: SCENARIOS,
  scenarioSel: "base",
  nonRecurring: [],
  waccIn: WACC_BASE,
  g: 6,
  exitMultiple: 5.5,
  info: INFO_SEED,
  risks: RISKS,
  stressActive: STRESS.filter((s) => s.ativo).map((s) => s.id),
  stressRun: false,
  chairs: CHAIRS,
  conflictsDeclared: false,
  committeeConfig: {
    metodologia: "Análise fundamental + DCF + múltiplos",
    materialidade: 2,
    criterios: "Capacidade de pagamento, qualidade das contas, governação",
    fontes: "Dossier + Biblioteca autorizada",
  },
  opinions: OPINIONS_SEED,
  votes: {},
  funding: {
    modalidade: "Dívida",
    minimo: 100_000,
    maximo: 150_000,
    valuation: 0,
    participacao: 0,
    taxa: 16,
    prazoMeses: 48,
    carenciaMeses: 6,
    garantias: "Penhor de equipamento novo",
    covenants: "DSCR ≥ 1,2x; Dívida líquida/EBITDA ≤ 2,5x",
    milestones: "Linha de massas operacional até 2026-T4",
    tranches: 2,
    reporting: "Trimestral",
    default: "Aceleração após 2 prestações em falta",
    contingencia: "Redução de capex de expansão",
  },
  checklist: {},
  decision: null,
  report: {
    id: "REL-001",
    tipo: "Crowdfunding",
    versao: "v1",
    cenario: "base",
    idioma: "Português",
    anexos: ["Demonstrações"],
    estado: "Rascunho",
  },
  monitoring: false,
  audit: [],
  visited: [1],
  currentStep: 1,
};

type AuditIn = Omit<AuditEvent, "id" | "quem" | "role" | "quando" | "passo" | "versao"> & {
  passo?: number;
};
type Action =
  | {
      type: "patch";
      patch: Partial<HubState> | ((s: HubState) => Partial<HubState>);
      audit?: AuditIn;
      bump?: boolean;
    }
  | { type: "reset" };

const KEY = "afi.hub.v1";

function reducer(s: HubState, a: Action): HubState {
  if (a.type === "reset") return { ...INITIAL, auth: s.auth, role: s.role };
  const patch = typeof a.patch === "function" ? a.patch(s) : a.patch;
  let next: HubState = { ...s, ...patch };
  if (a.bump) next = { ...next, process: { ...next.process, versao: next.process.versao + 1 } };
  if (a.audit) {
    const ev: AuditEvent = {
      id: `E${s.audit.length + 1}`,
      quem: `${ROLE_LABEL[s.role]} (demo)`,
      role: s.role,
      quando: nowStamp(),
      passo: a.audit.passo ?? s.currentStep,
      versao: `v0.${next.process.versao}`,
      ...a.audit,
    };
    next = { ...next, audit: [ev, ...s.audit] };
  }
  return next;
}

function load(): HubState {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (raw) return { ...INITIAL, ...(JSON.parse(raw) as Partial<HubState>) };
  } catch {
    /* storage unavailable: start clean */
  }
  return INITIAL;
}

interface Ctx {
  s: HubState;
  act: (
    patch: Partial<HubState> | ((s: HubState) => Partial<HubState>),
    audit?: AuditIn,
    bump?: boolean,
  ) => void;
  reset: () => void;
}
const HubCtx = createContext<Ctx | null>(null);

export function HubProvider({ children }: { children: ReactNode }) {
  const [s, dispatch] = useReducer(reducer, undefined, load);
  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(s));
    } catch {
      /* ignore */
    }
  }, [s]);
  const act = useCallback<Ctx["act"]>(
    (patch, audit, bump) => dispatch({ type: "patch", patch, audit, bump }),
    [],
  );
  const reset = useCallback(() => dispatch({ type: "reset" }), []);
  const value = useMemo(() => ({ s, act, reset }), [s, act, reset]);
  return <HubCtx.Provider value={value}>{children}</HubCtx.Provider>;
}

export function useHub() {
  const c = useContext(HubCtx);
  if (!c) throw new Error("useHub outside HubProvider");
  return c;
}
