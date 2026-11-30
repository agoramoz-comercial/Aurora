/**
 * ConsoleLab (?lab=console) — preview of Aurora v4 «Console» with illustrative data.
 * Home: area tiles rail; the focused tile relights the stage.
 * Area: N1 stage hero (+3D ring for the portfolio), N2 rail, N3 detail panel
 * (bottom sheet on phones), N4 technical drawer.
 * Keyboard: ← → move, Enter open, Esc back, Alt + ← → change area.
 */
import { Suspense, lazy, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { LayoutGrid } from "lucide-react";
import "./console.css";
import { AmbientField, type Renderer } from "./ambient/AmbientField";
import { AREAS, areaById } from "./areas";
import { hasWebGL } from "./webgl";
import { rgbCss } from "./palette";
import {
  AreaTiles,
  BottomAreaBar,
  DetailPanel,
  DetailSheet,
  HeroMetric,
  HintsBar,
  TechDrawer,
  spring,
  toneLabel,
  useNarrow,
} from "./parts";
import { Rail, Chip, type RailItem } from "../cockpit/Rail";
import { AreaRail } from "../cockpit/AreaRail";
import { SECTIONS, type SectionId } from "../navigation";

const Hero3D = lazy(() => import("./Hero3D"));

export function ConsoleLab() {
  const [view, setView] = useState<"inicio" | SectionId>("inicio");
  const [hover, setHover] = useState<SectionId>(SECTIONS[0].id);
  const [focusId, setFocusId] = useState<string>();
  const [tech, setTech] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [renderer, setRenderer] = useState<Renderer>("css");
  const [clock, setClock] = useState(() => new Date());
  const narrow = useNarrow();
  const area = view === "inicio" ? areaById(hover) : areaById(view);
  const idx = Math.max(
    0,
    area.items.findIndex((i) => i.id === focusId),
  );
  const item = view === "inicio" ? undefined : area.items[idx];
  const webgl = useMemo(() => hasWebGL(), []);

  useEffect(() => {
    document.documentElement.dataset.design = "v3";
    document.documentElement.dataset.console = "v4";
    const t = setInterval(() => setClock(new Date()), 30_000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    setFocusId(undefined);
    setSheet(false);
  }, [view]);
  useEffect(() => {
    const ids = AREAS.map((a) => a.id);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (tech) setTech(false);
        else if (sheet) setSheet(false);
        else if (view !== "inicio") setView("inicio");
      } else if (e.altKey && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
        e.preventDefault();
        const cur = view === "inicio" ? hover : view;
        const i = ids.indexOf(cur);
        setView(ids[(i + (e.key === "ArrowRight" ? 1 : ids.length - 1)) % ids.length]!);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tech, sheet, view, hover]);

  const items: RailItem[] = area.items.map((i) => ({
    id: i.id,
    title: i.title,
    detail: i.detail,
    meta: i.meta,
    eyebrow: i.tone ? <Chip tone={i.tone}>{toneLabel(i.tone)}</Chip> : undefined,
  }));
  const stats = Object.fromEntries(AREAS.map((a) => [a.id, a.tileStat]));
  const details = Object.fromEntries(AREAS.map((a) => [a.id, `${a.hero.label} · ${a.hero.value}`]));

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="c4 relative min-h-screen overflow-hidden"
        style={{ ["--ambient-rgb" as string]: rgbCss(area.c1) }}
      >
        <AmbientField
          color={area.c1}
          color2={area.c2}
          focus={view === "inicio" ? [0.55, 0.3] : [0.28, 0.2]}
          onRenderer={setRenderer}
        />
        <div
          className="relative z-10 flex min-h-screen flex-col pt-5 pb-28 lg:pt-6"
          style={{
            paddingLeft: "max(16px, env(safe-area-inset-left, 0px))",
            paddingRight: "max(16px, env(safe-area-inset-right, 0px))",
          }}
        >
          <header className="flex items-center gap-3 lg:gap-4 lg:px-6">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-[#5b8cff] to-[#8b6cff] text-[13px] font-bold">
                A
              </span>
              <span className="text-[15px] font-semibold tracking-tight">Aurora</span>
            </div>
            <button
              type="button"
              onClick={() => setView("inicio")}
              aria-current={view === "inicio" ? "page" : undefined}
              className={`c4-pill max-lg:hidden ${view === "inicio" ? "c4-pill-on" : ""}`}
            >
              <LayoutGrid size={16} aria-hidden /> Início
            </button>
            <div className="max-lg:hidden">
              <AreaRail active={view === "inicio" ? hover : view} onSelect={(id) => setView(id)} />
            </div>
            <div className="ml-auto flex items-center gap-3 text-[13px] text-[var(--c4-ink-2)]">
              <span className="c4-badge">
                <span className="max-sm:hidden">Pré-visualização · </span>dados ilustrativos
              </span>
              <time className="tabular-nums max-sm:hidden">
                {clock.toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" })}
              </time>
            </div>
          </header>

          <AnimatePresence mode="wait">
            {view === "inicio" ? (
              <motion.main
                key="inicio"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="mt-auto pt-10 lg:px-6"
              >
                <p className="c4-eyebrow">
                  {clock.getHours() < 12
                    ? "Bom dia"
                    : clock.getHours() < 20
                      ? "Boa tarde"
                      : "Boa noite"}{" "}
                  · 4 alertas · 2 decisões pendentes
                </p>
                <h1 className="c4-display mt-2 max-w-[880px]">
                  {SECTIONS.find((s) => s.id === hover)!.label}
                </h1>
                <p className="mt-2 max-w-[640px] text-[16px] text-[var(--c4-ink-2)]">
                  {area.hero.label}:{" "}
                  <strong className="text-[var(--c4-ink-1)]">{area.hero.value}</strong> ·{" "}
                  {area.hero.delta}
                </p>
                <p className="c4-eyebrow mt-6">
                  Áreas · {SECTIONS.findIndex((s) => s.id === hover) + 1} de {SECTIONS.length}
                </p>
                <AreaTiles
                  narrow={narrow}
                  stats={stats}
                  details={details}
                  onFocus={setHover}
                  onOpen={(id) => setView(id)}
                />
              </motion.main>
            ) : (
              <motion.main
                key={view}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={spring}
                className="mt-8 grid flex-1 gap-8 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:px-6"
              >
                <div className="flex min-w-0 flex-col">
                  <div className="flex items-start justify-between gap-6">
                    <HeroMetric area={area} />
                    {area.ring && webgl && !narrow ? (
                      <div className="-mt-6 h-[300px] w-[380px] shrink-0">
                        <Suspense fallback={null}>
                          <Hero3D
                            slices={area.ring}
                            focus={item?.id}
                            accent={`rgb(${rgbCss(area.c1)})`}
                          />
                        </Suspense>
                      </div>
                    ) : null}
                  </div>
                  <div className="mt-8 lg:mt-auto">
                    <p className="c4-eyebrow mb-1">
                      {area.railLabel} · {idx + 1} de {area.items.length}
                    </p>
                    <Rail
                      key={area.id}
                      label={area.railLabel}
                      items={items}
                      width={narrow ? 220 : 250}
                      snap={narrow}
                      onFocusItem={setFocusId}
                      onOpen={(id) => {
                        setFocusId(id);
                        if (narrow) setSheet(true);
                        else setTech(true);
                      }}
                    />
                  </div>
                </div>
                {!narrow ? (
                  <div className="pt-2">
                    <DetailPanel
                      item={item}
                      index={idx}
                      total={area.items.length}
                      onOpen={() => setTech(true)}
                    />
                  </div>
                ) : null}
              </motion.main>
            )}
          </AnimatePresence>
        </div>

        <DetailSheet
          item={item}
          index={idx}
          total={area.items.length}
          open={narrow && sheet}
          onClose={() => setSheet(false)}
          onOpen={() => setTech(true)}
        />
        <AnimatePresence>
          {tech && item ? <TechDrawer item={item} onClose={() => setTech(false)} /> : null}
        </AnimatePresence>
        <HintsBar
          hints={
            view === "inicio"
              ? [
                  ["← →", "Mover"],
                  ["Enter", "Abrir área"],
                  ["Alt ← →", "Mudar de área"],
                ]
              : [
                  ["← →", "Mover"],
                  ["Enter", "Detalhe técnico"],
                  ["Esc", "Voltar"],
                  ["Alt ← →", "Mudar de área"],
                ]
          }
        />
        <BottomAreaBar
          active={view === "inicio" ? hover : view}
          home={view === "inicio"}
          onHome={() => setView("inicio")}
          onSelect={(id) => setView(id)}
        />
        <span className="sr-only" data-testid="renderer">
          {renderer}
        </span>
      </div>
    </MotionConfig>
  );
}
