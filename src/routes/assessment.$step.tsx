import { Suspense, lazy } from "react";
import { createFileRoute } from "@tanstack/react-router";

const AssessmentApp = lazy(() =>
  import("@/assessment/app/AssessmentApp").then((m) => ({ default: m.AssessmentApp })),
);

export const Route = createFileRoute("/assessment/$step")({
  component: AssessmentRoute,
});

function AssessmentRoute() {
  const { step } = Route.useParams();
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", background: "#060a13" }} />}>
      <AssessmentApp step={step} />
    </Suspense>
  );
}
