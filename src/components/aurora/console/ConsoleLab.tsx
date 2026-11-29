/**
 * ConsoleLab (?lab=console) — G0 preview of Aurora v4 «Console».
 * Home: area tiles rail; the focused tile relights the whole stage.
 * Area: N1 stage hero (+3D ring for the portfolio), N2 rail, N3 detail panel,
 * N4 technical drawer. Keyboard: ← → move, Enter open, Esc back, Ctrl+← → area.
 * Illustrative data; nothing here touches the live areas.
 */
import { Suspense, lazy, useEffect, useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { LayoutGrid, X } from "lucide-react";
import "./console.css";
import { AmbientField, type Renderer } from "./ambient/AmbientField";
import { AREAS, areaById, type ConsoleArea, type ConsoleItem, type Tone } from "./areas";
import { hasWebGL } from "./webgl";
import { Rail, Chip, type RailItem } from "../cockpit/Rail";
import { AreaRail } from "../cockpit/AreaRail";
import { SECTIONS, type SectionId } from "../navigation";

const Hero3D = lazy(() => import("./Hero3D"));
const spring = { type: "spring" as const, stiffness: 300, damping: 28 };
const toneColor = (t?: Tone) =>
  t === "good"
    ? "var(--c4-good)"
    : t === "warn"
      ? "var(--c4-warn)"
      : t === "bad"
        ? "var(--c4-bad)"
        : "var(--c4-ink-2)";
const toneLabel = (t?: Tone) =>
  t === "good" ? "Favorável" : t === "warn" ? "Atenção" : t === "bad" ? "Risco" : "Neutro";
const css = (c: [number, number, number]) => c.map((v) => Math.round(v * 255)).join(",");

function HintsBar({ hints }: { hints: [string, string][] }) {
  return (
    <div
      className="c4-glass-thin fixed bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-5 rounded-full px-5 py-2.5 text-[12.5px] text-[var(--c4-ink-2)]"
      role="note"
      aria-label="Atalhos de teclado"
    >
      {hints.map(([k, l]) => (
        <span key={l} className="flex items-center gap-2">
          <kbd className="c4-key">{k}</kbd>
          {l}
        </span>
      ))}
    </div>
  );
}

function HeroMetric({ area }: { area: ConsoleArea }) {
  return (
    <div className="max-w-[640px]">
      <p className="c4-eyebrow">{area.eyebrow}</p>
      <p className="mt-6 text-[13px] font-semibold uppercase tracking-[0.12em] text-[var(--c4-ink-3)]">
        {area.hero.label}
      </p>
      <motion.p
        key={area.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={spring}
        className="c4-display mt-1"
      >
        {area.hero.value}
      </motion.p>
      <p
        className="mt-2 flex items-center gap-2 text-[15px] font-medium"
        style={{ color: toneColor(area.hero.tone) }}
      >
        {area.hero.tone ? (
          <span
            aria-hidden
            className="h-2 w-2 rounded-full"
            style={{ background: "currentColor", boxShadow: "0 0 10px currentColor" }}
          />
        ) : null}
        {area.hero.delta}
      </p>
      <p className="mt-3 max-w-[520px] text-[15px] leading-relaxed text-[var(--c4-ink-2)]">
        {area.sub}
      </p>
    </div>
  );
}

function DetailPanel({ item, onOpen }: { item?: ConsoleItem; onOpen: () => void }) {
  if (!item) return null;
  return (
    <motion.aside
      key={item.id}
      initial={{ opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={spring}
      className="c4-glass-thick w-full rounded-[28px] p-6"
      aria-label="Detalhe do item em foco"
      aria-live="polite"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="c4-eyebrow">Em foco</span>
        <Chip tone={item.tone}>{toneLabel(item.tone)}</Chip>
      </div>
      <h2 className="mt-3 text-[22px] font-semibold leading-tight tracking-tight">{item.title}</h2>
      <p className="mt-1 text-[14px] text-[var(--c4-ink-2)]">{item.detail}</p>
      <dl className="mt-5 space-y-1">
        {item.fields.map(([k, v]) => (
          <div
            key={k}
            className="flex items-baseline justify-between gap-3 border-b border-[var(--c4-line)] py-2.5 text-[14px]"
          >
            <dt className="text-[var(--c4-ink-2)]">{k}</dt>
            <dd className="font-semibold tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
      <button type="button" onClick={onOpen} className="c4-btn mt-5 w-full">
        Abrir detalhe técnico
        <kbd className="c4-key">Enter</kbd>
      </button>
    </motion.aside>
  );
}

function TechDrawer({ item, onClose }: { item: ConsoleItem; onClose: () => void }) {
  return (
    <motion.div
      className="fixed inset-0 z-40 flex justify-end bg-[rgba(2,4,10,.55)]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.section
        role="dialog"
        aria-modal="true"
        aria-label={`Detalhe técnico: ${item.title}`}
        initial={{ x: 40 }}
        animate={{ x: 0 }}
        exit={{ x: 40 }}
        transition={spring}
        className="c4-glass-thick h-full w-[min(480px,100vw)] p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <span className="c4-eyebrow">Nível 4 · detalhe técnico</span>
          <button
            type="button"
            className="c4-icon-btn"
            aria-label="Fechar"
            onClick={onClose}
            autoFocus
          >
            <X size={16} />
          </button>
        </div>
        <h2 className="mt-4 text-[22px] font-semibold">{item.title}</h2>
        <table className="mt-5 w-full text-[13px]">
          <caption className="sr-only">Valores de {item.title}</caption>
          <tbody>
            {item.fields.map(([k, v]) => (
              <tr key={k} className="border-b border-[var(--c4-line)]">
                <th scope="row" className="py-2.5 text-left font-normal text-[var(--c4-ink-2)]">
                  {k}
                </th>
                <td className="py-2.5 text-right font-semibold tabular-nums">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-5 text-[13px] leading-relaxed text-[var(--c4-ink-2)]">{item.tech}</p>
        <p className="mt-2 text-[12px] text-[var(--c4-ink-3)]">
          Dados ilustrativos da pré-visualização.
        </p>
      </motion.section>
    </motion.div>
  );
}

function TileArt({ area }: { area: ConsoleArea }) {
  const s = SECTIONS.find((x) => x.id === area.id)!;
  const Icon = s.icon;
  return (
    <div
      className="absolute inset-0"
      style={{
        background: `radial-gradient(120% 90% at 80% 0%, rgba(${css(area.c1)},.55), transparent 60%), radial-gradient(90% 80% at 0% 100%, rgba(${css(area.c2)},.35), transparent 70%), #0b1120`,
      }}
    >
      <Icon
        size={72}
        strokeWidth={1.2}
        className="absolute right-5 top-5 text-white/85"
        style={{ filter: `drop-shadow(0 0 18px rgba(${css(area.c1)},.8))` }}
      />
    </div>
  );
}

export function ConsoleLab() {
  const [view, setView] = useState<"inicio" | SectionId>("inicio");
  const [hover, setHover] = useState<SectionId>("grid");
  const [focusId, setFocusId] = useState<string>();
  const [tech, setTech] = useState(false);
  const [renderer, setRenderer] = useState<Renderer>("css");
  const [clock, setClock] = useState(() => new Date());
  const area = view === "inicio" ? areaById(hover) : areaById(view);
  const item =
    view === "inicio" ? undefined : (area.items.find((i) => i.id === focusId) ?? area.items[0]);
  const webgl = useMemo(() => hasWebGL(), []);

  useEffect(() => {
    document.documentElement.dataset.design = "v3";
    const t = setInterval(() => setClock(new Date()), 30_000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => setFocusId(undefined), [view]);
  useEffect(() => {
    const ids = AREAS.map((a) => a.id);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (tech) setTech(false);
        else if (view !== "inicio") setView("inicio");
      } else if (
        e.ctrlKey &&
        (e.key === "ArrowRight" || e.key === "ArrowLeft") &&
        view !== "inicio"
      ) {
        const i = ids.indexOf(view);
        setView(ids[(i + (e.key === "ArrowRight" ? 1 : ids.length - 1)) % ids.length]!);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tech, view]);

  const tiles: RailItem[] = AREAS.map((a) => ({
    id: a.id,
    title: SECTIONS.find((s) => s.id === a.id)!.label,
    detail: a.hero.label + " · " + a.hero.value,
    meta: a.tileStat,
    art: <TileArt area={a} />,
  }));
  const items: RailItem[] = area.items.map((i) => ({
    id: i.id,
    title: i.title,
    detail: i.detail,
    meta: i.meta,
    eyebrow: i.tone ? <Chip tone={i.tone}>{toneLabel(i.tone)}</Chip> : undefined,
  }));

  const shell = (children: ReactNode) => (
    <div
      className="c4 relative min-h-screen overflow-hidden"
      style={{ ["--ambient-rgb" as string]: css(area.c1) }}
    >
      <AmbientField
        color={area.c1}
        color2={area.c2}
        focus={view === "inicio" ? [0.55, 0.3] : [0.28, 0.2]}
        onRenderer={setRenderer}
      />
      <div className="relative z-10 flex min-h-screen flex-col px-10 pb-28 pt-6">{children}</div>
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
      {shell(
        <>
          <header className="flex items-center gap-4">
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
              className={`c4-pill ${view === "inicio" ? "c4-pill-on" : ""}`}
            >
              <LayoutGrid size={16} aria-hidden /> Início
            </button>
            <AreaRail active={view === "inicio" ? hover : view} onSelect={(id) => setView(id)} />
            <div className="ml-auto flex items-center gap-3 text-[13px] text-[var(--c4-ink-2)]">
              <span className="c4-badge">Pré-visualização · dados ilustrativos</span>
              <time className="tabular-nums">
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
                className="mt-auto"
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
                <div className="mt-6">
                  <Rail
                    label="Áreas da Aurora"
                    items={tiles}
                    width={220}
                    onFocusItem={(id) => setHover(id as SectionId)}
                    onOpen={(id) => setView(id as SectionId)}
                  />
                </div>
              </motion.main>
            ) : (
              <motion.main
                key={view}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={spring}
                className="mt-10 grid flex-1 grid-cols-[minmax(0,1fr)_380px] gap-8"
              >
                <div className="flex min-w-0 flex-col">
                  <div className="flex items-start justify-between gap-6">
                    <HeroMetric area={area} />
                    {area.ring && webgl ? (
                      <div className="-mt-6 h-[300px] w-[380px] shrink-0">
                        <Suspense fallback={null}>
                          <Hero3D
                            slices={area.ring}
                            focus={item?.id}
                            accent={`rgb(${css(area.c1)})`}
                          />
                        </Suspense>
                      </div>
                    ) : null}
                  </div>
                  <div className="mt-auto">
                    <p className="c4-eyebrow mb-1">{area.railLabel}</p>
                    <Rail
                      key={area.id}
                      label={area.railLabel}
                      items={items}
                      width={250}
                      onFocusItem={setFocusId}
                      onOpen={(id) => (setFocusId(id), setTech(true))}
                    />
                  </div>
                </div>
                <div className="pt-2">
                  <DetailPanel item={item} onOpen={() => setTech(true)} />
                </div>
              </motion.main>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {tech && item ? <TechDrawer item={item} onClose={() => setTech(false)} /> : null}
          </AnimatePresence>
          <HintsBar
            hints={
              view === "inicio"
                ? [
                    ["← →", "Mover"],
                    ["Enter", "Abrir área"],
                    ["Tab", "Barra de áreas"],
                  ]
                : [
                    ["← →", "Mover"],
                    ["Enter", "Detalhe técnico"],
                    ["Esc", "Voltar"],
                    ["Ctrl ← →", "Mudar de área"],
                  ]
            }
          />
          <span className="sr-only" data-testid="renderer">
            {renderer}
          </span>
        </>,
      )}
    </MotionConfig>
  );
}
