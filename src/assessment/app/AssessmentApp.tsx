/** Entry for /assessment/$step: provider + shell + page registry (lazy by lote). */
import { lazy, Suspense, type ComponentType } from "react";
import "./hub.css";
import { HubProvider } from "../hooks/useHub";
import { AppShell } from "../components/layout/AppShell";
import { STEPS, stepBySlug } from "../domain/steps";
import { Skeleton } from "../components/ui/primitives";

type Mod = Record<string, ComponentType>;
const lote1 = lazy(() =>
  import("../pages/lote1").then((m) => ({ default: wrap(m as unknown as Mod) })),
);
const lote2 = lazy(() =>
  import("../pages/lote2").then((m) => ({ default: wrap(m as unknown as Mod) })),
);
const lote3 = lazy(() =>
  import("../pages/lote3").then((m) => ({ default: wrap(m as unknown as Mod) })),
);
const extra = lazy(() =>
  import("../pages/extra").then((m) => ({ default: wrap(m as unknown as Mod) })),
);

/** Each pages module exports S01…S34 / Audit, Library, Admin; pick by name prop. */
function wrap(mod: Mod) {
  return function Picked({ name }: { name?: string }) {
    const C = mod[name ?? ""];
    return C ? <C /> : <p>Ecrã não encontrado.</p>;
  } as ComponentType;
}

const EXTRA: Record<string, string> = {
  audit: "Audit",
  library: "Library",
  admin: "Admin",
  mapa: "Mapa",
};

export function AssessmentApp({ step }: { step: string }) {
  const meta = stepBySlug(step);
  const extraName = EXTRA[step];
  const current = meta ? meta.n : extraName ? step : 1;
  const name = meta ? `S${String(meta.n).padStart(2, "0")}` : (extraName ?? "S01");
  const lote = meta?.lote;
  const Page = (lote === 1
    ? lote1
    : lote === 2
      ? lote2
      : lote === 3
        ? lote3
        : extraName
          ? extra
          : lote1) as unknown as ComponentType<{ name: string }>;
  return (
    <HubProvider>
      <AppShell current={current}>
        <Suspense fallback={<Skeleton rows={6} />}>
          <Page name={name} />
        </Suspense>
      </AppShell>
    </HubProvider>
  );
}

export const ALL_SLUGS = [...STEPS.map((s) => s.slug), ...Object.keys(EXTRA)];
