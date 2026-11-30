/**
 * Shared Aurora v4 «Console» parts: used by the live v4 shell (ConsoleShell)
 * and by the ?lab=console preview (ConsoleLab).
 */
import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LayoutGrid, X } from "lucide-react";
import { Chip, Rail, type RailItem } from "../cockpit/Rail";
import { SECTIONS, type SectionId } from "../navigation";
import { PALETTE, rgbCss } from "./palette";
import type { ConsoleArea, ConsoleItem, Tone } from "./areas";

export const spring = { type: "spring" as const, stiffness: 300, damping: 28 };
export const toneColor = (t?: Tone) =>
  t === "good"
    ? "var(--c4-good)"
    : t === "warn"
      ? "var(--c4-warn)"
      : t === "bad"
        ? "var(--c4-bad)"
        : "var(--c4-ink-2)";
export const toneLabel = (t?: Tone) =>
  t === "good" ? "Favorável" : t === "warn" ? "Atenção" : t === "bad" ? "Risco" : "Neutro";

/** < 1024px: touch-first layout (bottom area bar, sheets instead of side panels). */
export function useNarrow() {
  const q = "(max-width: 1023px)";
  const [narrow, setNarrow] = useState(
    () => typeof window !== "undefined" && window.matchMedia(q).matches,
  );
  useEffect(() => {
    const m = window.matchMedia(q);
    const on = () => setNarrow(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return narrow;
}

/** Keyboard hints; hidden on phones and on touch-only devices (see .c4-hints in console.css). */
export function HintsBar({ hints }: { hints: [string, string][] }) {
  return (
    <div
      className="c4-hints c4-glass-thin fixed bottom-5 left-1/2 z-30 items-center gap-5 rounded-full px-5 py-2.5 text-[12.5px] text-[var(--c4-ink-2)]"
      role="note"
      aria-label="Atalhos de teclado"
    >
      {hints.map(([k, l]) => (
        <span key={l} className="flex items-center gap-2 whitespace-nowrap">
          <kbd className="c4-key">{k}</kbd>
          {l}
        </span>
      ))}
    </div>
  );
}

export function HeroMetric({ area }: { area: ConsoleArea }) {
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

/** N3 — detail of the focused card. Its border uses the same light as the focused card's ring. */
export function DetailPanel({
  item,
  index,
  total,
  onOpen,
  logo,
  extra,
}: {
  item?: ConsoleItem;
  index: number;
  total: number;
  onOpen: () => void;
  logo?: ReactNode;
  extra?: ReactNode;
}) {
  if (!item) return null;
  return (
    <motion.aside
      key={item.id}
      initial={{ opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={spring}
      className="c4-glass-thick c4-linked w-full overflow-y-auto rounded-[28px] p-6 [scrollbar-width:thin] lg:max-h-[calc(100vh-190px)]"
      aria-label="Detalhe do item em foco"
      aria-live="polite"
    >
      <DetailBody
        item={item}
        index={index}
        total={total}
        onOpen={onOpen}
        logo={logo}
        extra={extra}
      />
    </motion.aside>
  );
}

function DetailBody({
  item,
  index,
  total,
  onOpen,
  logo,
  extra,
}: {
  item: ConsoleItem;
  index: number;
  total: number;
  onOpen: () => void;
  logo?: ReactNode;
  extra?: ReactNode;
}) {
  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <span className="c4-eyebrow">
          Cartão {index + 1} de {total} · em foco
        </span>
        <Chip tone={item.tone}>{toneLabel(item.tone)}</Chip>
      </div>
      {logo ? <div className="mt-4">{logo}</div> : null}
      <h2 className="mt-3 text-[22px] font-semibold leading-tight tracking-tight">{item.title}</h2>
      <p className="mt-1 text-[14px] text-[var(--c4-ink-2)]">{item.detail}</p>
      {extra}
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
        <kbd className="c4-key max-lg:hidden">Enter</kbd>
      </button>
    </>
  );
}

/** Phones: N3 rises as a bottom sheet when a card is chosen. */
export function DetailSheet({
  item,
  index,
  total,
  open,
  onClose,
  onOpen,
  logo,
  extra,
}: {
  item?: ConsoleItem;
  index: number;
  total: number;
  open: boolean;
  onClose: () => void;
  onOpen: () => void;
  logo?: ReactNode;
  extra?: ReactNode;
}) {
  return (
    <Sheet open={open && !!item} onClose={onClose} label={item ? `Detalhe: ${item.title}` : ""}>
      {item ? (
        <DetailBody
          item={item}
          index={index}
          total={total}
          onOpen={onOpen}
          logo={logo}
          extra={extra}
        />
      ) : null}
    </Sheet>
  );
}

export function Sheet({
  open,
  onClose,
  label,
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
}) {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-40 flex items-end bg-[rgba(2,4,10,.55)]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-label={label}
            initial={{ y: 60 }}
            animate={{ y: 0 }}
            exit={{ y: 60 }}
            transition={spring}
            className="c4-glass-thick c4-linked max-h-[78vh] w-full overflow-y-auto rounded-t-[28px] px-5 pt-3"
            style={{ paddingBottom: "max(20px, env(safe-area-inset-bottom, 0px))" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative mb-3 flex h-10 items-center justify-center">
              <span aria-hidden className="h-1.5 w-10 rounded-full bg-white/25" />
              <button
                type="button"
                className="c4-icon-btn absolute right-0 top-0"
                aria-label="Fechar"
                onClick={onClose}
                autoFocus
              >
                <X size={16} />
              </button>
            </div>
            {children}
          </motion.section>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/** N4 — technical detail drawer (side on desktop). */
export function TechDrawer({
  item,
  onClose,
  note = "Dados ilustrativos da pré-visualização.",
  logo,
}: {
  item: ConsoleItem;
  onClose: () => void;
  note?: string;
  logo?: ReactNode;
}) {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex justify-end bg-[rgba(2,4,10,.55)]"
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
        {logo ? <div className="mt-5">{logo}</div> : null}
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
        <p className="mt-2 text-[12px] text-[var(--c4-ink-3)]">{note}</p>
      </motion.section>
    </motion.div>
  );
}

export function TileArt({ id }: { id: SectionId }) {
  const s = SECTIONS.find((x) => x.id === id)!;
  const p = PALETTE[id];
  const Icon = s.icon;
  return (
    <div
      className="absolute inset-0"
      style={{
        background: `radial-gradient(120% 90% at 80% 0%, rgba(${rgbCss(p.c1)},.55), transparent 60%), radial-gradient(90% 80% at 0% 100%, rgba(${rgbCss(p.c2)},.35), transparent 70%), #0b1120`,
      }}
    >
      <Icon
        size={72}
        strokeWidth={1.2}
        className="absolute right-5 top-5 text-white/85"
        style={{ filter: `drop-shadow(0 0 18px rgba(${rgbCss(p.c1)},.8))` }}
      />
    </div>
  );
}

/** Home rail of the 12 areas. `stats` adds a line per area (hero number of each area). */
export function AreaTiles({
  onFocus,
  onOpen,
  stats,
  details,
  narrow,
}: {
  onFocus: (id: SectionId) => void;
  onOpen: (id: SectionId) => void;
  stats?: Partial<Record<SectionId, string>>;
  details?: Partial<Record<SectionId, string>>;
  narrow?: boolean;
}) {
  const items: RailItem[] = SECTIONS.map((s) => ({
    id: s.id,
    title: s.label,
    detail: details?.[s.id] ?? s.hint,
    meta: stats?.[s.id],
    art: <TileArt id={s.id} />,
  }));
  return (
    <Rail
      label="Áreas da Aurora"
      items={items}
      width={narrow ? 200 : 220}
      snap={narrow}
      autoFocus={!narrow}
      onFocusItem={(id) => onFocus(id as SectionId)}
      onOpen={(id) => onOpen(id as SectionId)}
    />
  );
}

/** Phones: fixed bottom bar with «Início» and every area; scrolls sideways. */
export function BottomAreaBar({
  active,
  home,
  onHome,
  onSelect,
}: {
  active: SectionId;
  home: boolean;
  onHome: () => void;
  onSelect: (id: SectionId) => void;
}) {
  return (
    <nav
      aria-label="Áreas"
      className="c4-glass-thick fixed inset-x-0 bottom-0 z-30 flex gap-1 overflow-x-auto border-t px-2 pt-2 [scrollbar-width:none] lg:hidden"
      style={{
        paddingBottom: "max(8px, env(safe-area-inset-bottom, 0px))",
        paddingLeft: "max(8px, env(safe-area-inset-left, 0px))",
        paddingRight: "max(8px, env(safe-area-inset-right, 0px))",
      }}
    >
      {[{ id: "__home" as const, label: "Início", icon: LayoutGrid }, ...SECTIONS].map((s) => {
        const on = s.id === "__home" ? home : !home && s.id === active;
        const Icon = s.icon;
        return (
          <button
            key={s.id}
            type="button"
            aria-current={on ? "page" : undefined}
            onClick={() => (s.id === "__home" ? onHome() : onSelect(s.id as SectionId))}
            className="flex min-w-[64px] shrink-0 flex-col items-center gap-1 rounded-[14px] px-2 py-1.5 text-[10.5px] font-semibold"
            style={{
              color: on ? "var(--c4-ink-1)" : "var(--c4-ink-3)",
              background: on ? "rgba(var(--ambient-rgb), .22)" : "transparent",
            }}
          >
            <Icon size={20} aria-hidden />
            <span className="max-w-[72px] truncate">{s.label.split(" ")[0]}</span>
          </button>
        );
      })}
    </nav>
  );
}
