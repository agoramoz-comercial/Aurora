/**
 * L2 SummaryDeck — N1 hero (real number) · N2 rail · N3 «Em foco» panel / sheet · N4 drawer.
 * Rendered by ConsoleShell above the real workspace for Notícias, Portfolio, Operadores, Finanças.
 */
import { Suspense, lazy, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence } from "framer-motion";
import { Rail, Chip, type RailItem } from "../cockpit/Rail";
import type { SectionId } from "../navigation";
import { DetailPanel, DetailSheet, HeroMetric, TechDrawer, toneLabel } from "./parts";
import { summaryFor } from "./summaries";
import { hasWebGL } from "./webgl";
import { rgbCss } from "./palette";

const Hero3D = lazy(() => import("./Hero3D"));

export function SummaryDeck({ id, narrow }: { id: SectionId; narrow: boolean }) {
  const area = summaryFor(id);
  const [focusId, setFocusId] = useState<string>();
  const [tech, setTech] = useState(false);
  const [sheet, setSheet] = useState(false);
  const webgl = useMemo(() => hasWebGL(), []);
  useEffect(() => {
    if (!tech && !sheet) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      if (tech) setTech(false);
      else setSheet(false);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [tech, sheet]);
  if (!area) return null;
  const idx = Math.max(
    0,
    area.items.findIndex((i) => i.id === focusId),
  );
  const item = area.items[idx];
  const items: RailItem[] = area.items.map((i) => ({
    id: i.id,
    title: i.title,
    detail: i.detail,
    meta: i.meta,
    eyebrow: i.tone ? <Chip tone={i.tone}>{toneLabel(i.tone)}</Chip> : undefined,
  }));
  return (
    <section
      aria-label="Resumo"
      data-summary={id}
      className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]"
    >
      <div className="flex min-w-0 flex-col gap-5">
        <div className="flex items-start justify-between gap-6">
          <HeroMetric area={area} />
          {area.ring && webgl && !narrow ? (
            <div className="-my-4 h-[220px] w-[300px] shrink-0" aria-hidden>
              <Suspense fallback={null}>
                <Hero3D slices={area.ring} focus={item?.id} accent={`rgb(${rgbCss(area.c1)})`} />
              </Suspense>
            </div>
          ) : null}
        </div>
        <div>
          <p className="c4-eyebrow mb-1">
            {area.railLabel} · {idx + 1} de {area.items.length}
          </p>
          <Rail
            key={id}
            label={area.railLabel}
            items={items}
            width={narrow ? 220 : 250}
            snap={narrow}
            onFocusItem={setFocusId}
            onOpen={(k) => {
              setFocusId(k);
              if (narrow) setSheet(true);
              else setTech(true);
            }}
          />
        </div>
      </div>
      {!narrow ? (
        <DetailPanel
          item={item}
          index={idx}
          total={area.items.length}
          onOpen={() => setTech(true)}
        />
      ) : null}
      {/* Overlays leave the animated (transformed) stage so they sit above the bottom bar. */}
      {createPortal(
        <>
          <DetailSheet
            item={item}
            index={idx}
            total={area.items.length}
            open={narrow && sheet}
            onClose={() => setSheet(false)}
            onOpen={() => setTech(true)}
          />
          <AnimatePresence>
            {tech && item ? (
              <TechDrawer
                item={item}
                onClose={() => setTech(false)}
                note="Dados da própria área (as mesmas fontes do espaço de trabalho abaixo)."
              />
            ) : null}
          </AnimatePresence>
        </>,
        document.querySelector(".c4") ?? document.body,
      )}
    </section>
  );
}
