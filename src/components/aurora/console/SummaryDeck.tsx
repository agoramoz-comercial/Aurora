/**
 * L2 SummaryDeck — N1 hero (real number) · N2 rail · N3 «Em foco» panel / sheet · N4 drawer.
 * Rendered by ConsoleShell above the real workspace for Notícias, Portfolio, Operadores, Finanças.
 */
import { Suspense, lazy, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Rail, Chip, type RailItem } from "../cockpit/Rail";
import type { SectionId } from "../navigation";
import { DetailPanel, DetailSheet, HeroMetric, TechDrawer, toneLabel } from "./parts";
import { summaryFor } from "./summaries";
import { primaryNews } from "@/data/newsData";
import { newsImgError } from "@/lib/newsImg";
import { AnalysisPanel } from "./news/AnalysisPanel";
import { NewsIntelBlock, NewsLogo } from "./news/NewsFocus";
import { summarize } from "./news/intel";
import { hasWebGL } from "./webgl";
import { rgbCss } from "./palette";

const Hero3D = lazy(() => import("./Hero3D"));

/** Notícias: the focused card's photo fills the page background (4K copy when available). */
function NewsBackdrop({ itemId }: { itemId?: string }) {
  const img = primaryNews.find((n) => n.id === itemId)?.image;
  return createPortal(
    <AnimatePresence>
      {img ? (
        <motion.div
          key={img.src}
          aria-hidden
          className="pointer-events-none fixed inset-0 z-[5]"
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <img
            src={img.src.replace(/\.jpg$/, "-4k.jpg")}
            alt=""
            decoding="async"
            onError={(e) => {
              const el = e.currentTarget;
              const tried = el.dataset.step ?? "0";
              if (tried === "0") ((el.dataset.step = "1"), (el.src = img.src));
              else if (tried === "1" && img.remote)
                ((el.dataset.step = "2"), (el.src = img.remote));
            }}
            className="h-full w-full object-cover opacity-[.42]"
          />
          <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_70%_20%,transparent_0,rgba(5,7,13,.55)_55%,rgba(5,7,13,.92)_100%)]" />
          <div className="absolute inset-0 bg-gradient-to-b from-[rgba(5,7,13,.55)] via-transparent to-[rgba(5,7,13,.9)]" />
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.querySelector(".c4") ?? document.body,
  );
}

/** Notícias: the news photo on each rail card (same image as the classic page). */
function newsArt(id: SectionId, itemId: string) {
  if (id !== "home") return undefined;
  const img = primaryNews.find((n) => n.id === itemId)?.image;
  if (!img) return undefined;
  return (
    <img
      src={img.src}
      alt=""
      loading="lazy"
      decoding="async"
      onError={newsImgError(img, undefined)}
      className="h-full w-full object-cover"
    />
  );
}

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
  const news = id === "home" ? primaryNews.find((n) => n.id === item?.id) : undefined;
  const intel = news ? summarize(news) : null;
  const logo = news ? <NewsLogo news={news} /> : undefined;
  const extra = intel ? <NewsIntelBlock s={intel} news={news} /> : undefined;
  const items: RailItem[] = area.items.map((i) => ({
    id: i.id,
    title: i.title,
    detail: i.detail,
    meta: i.meta,
    eyebrow: i.tone ? <Chip tone={i.tone}>{toneLabel(i.tone)}</Chip> : undefined,
    art: newsArt(id, i.id),
  }));
  return (
    <section
      aria-label="Resumo"
      data-summary={id}
      className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]"
    >
      {id === "home" ? <NewsBackdrop itemId={item?.id} /> : null}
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
            dimOthers={id === "home"}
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
          logo={logo}
          extra={extra}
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
            logo={logo}
            extra={extra}
          />
          <AnimatePresence>
            {tech && news && intel ? (
              <AnalysisPanel news={news} s={intel} onClose={() => setTech(false)} />
            ) : tech && item ? (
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
