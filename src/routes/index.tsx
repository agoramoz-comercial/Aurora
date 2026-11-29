import { Suspense, lazy } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { DashboardShell } from "@/components/aurora/DashboardShell";

const ConsoleLab = lazy(() =>
  import("@/components/aurora/console/ConsoleLab").then((m) => ({ default: m.ConsoleLab })),
);
const DesignLab = lazy(() =>
  import("@/components/aurora/cockpit/DesignLab").then((m) => ({ default: m.DesignLab })),
);

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  // Aurora v4 «Console» preview (gate G0): ?lab=console
  if (
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("lab") === "console"
  )
    return (
      <Suspense fallback={<div style={{ minHeight: "100vh", background: "#05070d" }} />}>
        <ConsoleLab />
      </Suspense>
    );
  // Reference screen for the Cockpit Aurora design system (gate G2): ?lab=cockpit
  if (
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("lab") === "cockpit"
  )
    return (
      <Suspense fallback={null}>
        <DesignLab />
      </Suspense>
    );
  return <DashboardShell />;
}
