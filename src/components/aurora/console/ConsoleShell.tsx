/**
 * ConsoleShell — Aurora v4 «Console» shell (default; ?design=v3 for the Cockpit shell).
 * Stage: AmbientField (WGSL/WebGPU → WebGL2 → CSS) lit by the area in focus.
 * «Início»: greeting + rail of the 12 areas (focus relights the stage).
 * Area: N1 strip; L2 SummaryDeck (real data) for 4 areas; then the real workspace (N4).
 * Phones: compact header + bottom area bar; keyboard hints only on desktop.
 * Keys: ← → move, Enter open, Esc back to Início, Alt + ← → change area, ⌘K search.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search } from "lucide-react";
import "./console.css";
import { AmbientField } from "./ambient/AmbientField";
import { PALETTE, rgbCss, spotUv } from "./palette";
import { AreaTiles, BottomAreaBar, HintsBar, spring, useNarrow } from "./parts";
import { SummaryDeck } from "./SummaryDeck";
import { NewsStage } from "./news/NewsStage";
import { summaryFor } from "./summaries";
import { TopBar } from "../cockpit/TopBar";
import type { AmbientMode } from "../cockpit/ambient";
import { SECTIONS, type SectionId } from "../navigation";
import { cn } from "@/lib/utils";

const isTyping = () => {
  const el = document.activeElement as HTMLElement | null;
  return !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
};
const dialogOpen = () => !!document.querySelector('[role="dialog"], [role="alertdialog"]');

// Home tiles: the hero number of each area that has a real-data summary.
const tileDetails: Record<string, string> = {};
for (const s of SECTIONS) {
  const a = summaryFor(s.id);
  if (a) {
    tileDetails[s.id] = `${a.hero.label} · ${a.hero.value}`;
  }
}

export default function ConsoleShell({
  active,
  onSelect,
  content,
  mode,
  onMode,
  onCommand,
  overlay,
}: {
  active: SectionId;
  onSelect: (id: SectionId) => void;
  content: ReactNode;
  mode: AmbientMode;
  onMode: (m: AmbientMode) => void;
  onCommand: () => void;
  overlay?: ReactNode;
}) {
  const [home, setHome] = useState(true);
  // Notícias: cinematic stage by default; «Ver todas as notícias» shows the classic workspace.
  const [classic, setClassic] = useState(false);
  useEffect(() => setClassic(false), [active]);
  const [hover, setHover] = useState<SectionId>(SECTIONS[0].id);
  const narrow = useNarrow();
  const prev = useRef(active);
  const [hour] = useState(() => new Date().getHours());

  // Any change of area (rail, top bar, ⌘K, Alt + ← →) leaves «Início».
  useEffect(() => {
    if (prev.current !== active) {
      prev.current = active;
      setHome(false);
    }
  }, [active]);
  const open = (id: SectionId) => {
    if (id === active) setHome(false);
    else onSelect(id);
  };
  // Capture phase: runs before Radix closes an open dialog on the same Esc,
  // so Esc only closes the dialog and never also leaves the area.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !home && !isTyping() && !dialogOpen()) setHome(true);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [home]);

  const lit = home ? hover : active;
  const pal = PALETTE[lit];
  const idx = SECTIONS.findIndex((s) => s.id === lit);
  const section = SECTIONS[idx]!;
  const focusSummary = home ? summaryFor(section.id) : null;
  const glassed = active !== "proofmarket" && active !== "home";

  return (
    <div
      className="c4 relative min-h-screen w-full lg:h-screen lg:overflow-hidden"
      style={{ ["--ambient-rgb" as string]: rgbCss(pal.c1), fontFamily: "var(--font-display)" }}
      data-console-view={home ? "inicio" : active}
    >
      <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
        <AmbientField
          color={pal.c1}
          color2={pal.c2}
          focus={home ? [0.55, 0.3] : spotUv(active)}
          intensity={home ? 1 : 0.7}
        />
      </div>

      <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1560px] flex-col gap-4 px-3 py-4 max-lg:pb-28 sm:px-5 lg:h-full lg:min-h-0 lg:px-8 lg:py-5 lg:pb-20">
        {narrow ? (
          <header className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setHome(true)}
              className="flex h-10 items-center gap-2.5 text-[15px] font-bold tracking-[0.02em]"
              aria-label="Aurora — Início"
            >
              <span
                aria-hidden
                className="h-[22px] w-[22px] rounded-[7px]"
                style={{
                  background:
                    "conic-gradient(from 200deg, var(--ambient), #6cb8ff, #b48cff, var(--ambient))",
                  boxShadow: "0 0 18px rgba(var(--ambient-rgb), .5)",
                }}
              />
              AURORA
            </button>
            <button
              type="button"
              onClick={onCommand}
              aria-label="Pesquisar"
              className="c4-icon-btn ml-auto"
            >
              <Search size={16} aria-hidden />
            </button>
          </header>
        ) : (
          <TopBar
            active={home ? hover : active}
            onSelect={open}
            onCommand={onCommand}
            mode={mode}
            onMode={onMode}
            lead={
              <button
                type="button"
                onClick={() => setHome(true)}
                aria-current={home ? "page" : undefined}
                aria-label="Aurora — Início"
                className={cn("c4-pill shrink-0", home && "c4-pill-on")}
              >
                <span
                  aria-hidden
                  className="h-[18px] w-[18px] rounded-[6px]"
                  style={{
                    background:
                      "conic-gradient(from 200deg, var(--ambient), #6cb8ff, #b48cff, var(--ambient))",
                  }}
                />
                Início
              </button>
            }
          />
        )}

        <AnimatePresence mode="wait">
          {home ? (
            <motion.section
              key="inicio"
              aria-label="Início"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-auto flex flex-col pt-8"
            >
              <p className="c4-eyebrow">
                {hour < 12 ? "Bom dia" : hour < 20 ? "Boa tarde" : "Boa noite"} · escolha uma área
              </p>
              <h1 className="c4-display mt-2 max-w-[880px]">{section.label}</h1>
              <p className="mt-2 max-w-[640px] text-[16px] text-[var(--c4-ink-2)]">
                {focusSummary ? (
                  <>
                    {focusSummary.hero.label}:{" "}
                    <strong className="text-[var(--c4-ink-1)]">{focusSummary.hero.value}</strong> ·{" "}
                    {focusSummary.hero.delta}
                  </>
                ) : (
                  section.hint
                )}
              </p>
              <p className="c4-eyebrow mt-6">
                Áreas · {idx + 1} de {SECTIONS.length}
              </p>
              <AreaTiles narrow={narrow} details={tileDetails} onFocus={setHover} onOpen={open} />
            </motion.section>
          ) : (
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={spring}
              className="flex min-w-0 flex-1 flex-col gap-3 lg:min-h-0"
            >
              <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
                <div className="min-w-0">
                  <p className="c4-eyebrow">
                    Área {idx + 1} de {SECTIONS.length}
                  </p>
                  <h1 className="mt-1 text-[26px] font-bold leading-tight tracking-[-0.02em] lg:text-[32px]">
                    {section.label}
                  </h1>
                </div>
                <p className="max-w-[560px] text-[14px] text-[var(--c4-ink-2)]">{section.hint}</p>
              </div>
              {active === "home" && !classic ? (
                <NewsStage onSelect={onSelect} onClassic={() => setClassic(true)} />
              ) : (
                <>
                  <SummaryDeck id={active} narrow={narrow} />
                  <section
                    aria-label={section.label}
                    className={cn(
                      "flex min-w-0 flex-1 flex-col lg:min-h-0",
                      glassed && "cx-glass p-4 md:p-5",
                    )}
                    style={glassed ? { borderRadius: "var(--cx-r4)" } : undefined}
                  >
                    {content}
                  </section>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <HintsBar
        hints={
          home
            ? [
                ["← →", "Mover"],
                ["Enter", "Abrir área"],
                ["Alt ← →", "Mudar de área"],
                ["⌘K", "Pesquisar"],
              ]
            : [
                ["Esc", "Início"],
                ["Alt ← →", "Mudar de área"],
                ["⌘K", "Pesquisar"],
              ]
        }
      />
      <BottomAreaBar active={active} home={home} onHome={() => setHome(true)} onSelect={open} />
      {overlay}
    </div>
  );
}
