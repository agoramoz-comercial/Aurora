/**
 * NewsStage — Notícias v4: cinematic hero + rails, scrolled inside the v4 panel.
 * Real data only (src/data/newsData.ts). The hero photo is the news item's own
 * public-domain image (credited); the same photo appears on its cards and flies
 * from the card to the hero (GSAP) when a card is opened. Scroll drives a
 * parallax/fade of the hero (GSAP ScrollTrigger, off with reduced motion).
 * Keys: ← → within a row, ↑ ↓ between rows, Enter/click makes the card the hero.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, BookOpen, Briefcase } from "lucide-react";
import { primaryNews, secondaryNews, type NewsImage, type PrimaryNewsItem } from "@/data/newsData";
import { newsImgError } from "@/lib/newsImg";
import { AssetLogo } from "../../analytics/TickerCell";
import type { SectionId } from "../../navigation";
import type { Tone } from "../areas";
import { toneColor, toneLabel, useNarrow } from "../parts";
import { AnalysisPanel } from "./AnalysisPanel";
import { CardIntel, probText, Reliability, summarize, VerdictBadge } from "./intel";

gsap.registerPlugin(ScrollTrigger);

type Card = {
  id: string;
  title: string;
  ticker?: string;
  meta: string;
  impact?: number;
  tone?: Tone;
  image?: NewsImage;
  primary?: PrimaryNewsItem;
};

const toneOf = (a: string): Tone | undefined =>
  a === "critical" ? "bad" : a === "high" ? "warn" : undefined;
const ago = (m: number) =>
  m < 60 ? `${m} min` : m < 2880 ? `${Math.round(m / 60)} h` : `${Math.round(m / 1440)} dias`;
const signed = (x: number) =>
  `${x > 0 ? "+" : ""}${x.toLocaleString("pt-PT", { maximumFractionDigits: 1 })}%`;

const fromPrimary = (n: PrimaryNewsItem): Card => ({
  id: n.id,
  title: n.headline,
  ticker: n.ticker,
  meta: `${n.source} · há ${ago(n.minutesAgo)}`,
  impact: n.impactScore,
  tone: toneOf(n.attentionLevel),
  image: n.image,
  primary: n,
});

function Photo({
  image,
  ticker,
  className,
  eager,
}: {
  image?: NewsImage;
  ticker?: string;
  className?: string;
  eager?: boolean;
}) {
  const [err, setErr] = useState(false);
  if (!image || err)
    return (
      <div
        aria-hidden
        className={`grid place-items-center bg-[radial-gradient(120%_90%_at_30%_20%,rgba(91,140,255,.45),rgba(11,17,32,.95))] ${className ?? ""}`}
      >
        <span className="text-[13px] font-bold tracking-[0.12em] text-white/70">{ticker}</span>
      </div>
    );
  return (
    <img
      src={image.src}
      alt=""
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={newsImgError(image, () => setErr(true))}
      className={`object-cover ${className ?? ""}`}
    />
  );
}

function RailRow({
  title,
  cards,
  row,
  ranked,
  onOpen,
}: {
  title: string;
  cards: Card[];
  row: number;
  ranked?: boolean;
  onOpen: (c: Card, el: HTMLElement) => void;
}) {
  return (
    <section aria-label={title} className="snap-start pt-6" data-news-row={row}>
      <h3 className="mb-3 px-5 text-[17px] font-bold tracking-[-0.01em] lg:px-7">
        {title}{" "}
        <span className="text-[13px] font-medium text-[var(--c4-ink-3)]">· {cards.length}</span>
      </h3>
      <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pb-3 [scrollbar-width:none] lg:scroll-px-7 lg:px-7">
        {cards.map((c, i) => (
          <div key={c.id} className="flex shrink-0 snap-start items-end">
            {ranked ? (
              <span
                aria-hidden
                className="-mr-3 select-none text-[88px] font-black leading-[0.75] text-transparent [-webkit-text-stroke:2px_rgba(185,196,214,.55)]"
              >
                {i + 1}
              </span>
            ) : null}
            <button
              type="button"
              data-row={row}
              data-col={i}
              onClick={(e) => onOpen(c, e.currentTarget)}
              aria-label={`${ranked ? `${i + 1}.º · ` : ""}${c.title}${c.impact ? ` · impacto ${c.impact}` : ""}`}
              className="group relative w-[240px] text-left outline-none lg:w-[264px]"
            >
              <span className="relative block aspect-video overflow-hidden rounded-[14px] ring-1 ring-white/10 transition-[box-shadow,transform] duration-300 group-hover:-translate-y-1 group-focus-visible:-translate-y-1 group-focus-visible:shadow-[0_0_0_2px_var(--c4-ring),0_18px_40px_rgba(0,0,0,.5)]">
                <Photo
                  image={c.image}
                  ticker={c.ticker}
                  className="news-photo h-full w-full transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                {c.ticker ? (
                  <span className="absolute left-2 top-2 flex items-center gap-1.5 rounded-full bg-black/55 py-0.5 pl-0.5 pr-2 text-[11px] font-semibold backdrop-blur">
                    <AssetLogo symbol={c.ticker} size={20} />
                    {c.ticker}
                  </span>
                ) : null}
                {c.tone ? (
                  <span
                    className="absolute right-2 top-2 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] backdrop-blur"
                    style={{ color: toneColor(c.tone) }}
                  >
                    {toneLabel(c.tone)}
                  </span>
                ) : null}
                {c.impact !== undefined ? (
                  <span className="absolute inset-x-0 bottom-0 h-[4px] bg-white/15">
                    <span
                      className="block h-full"
                      style={{ width: `${c.impact}%`, background: toneColor(c.tone) }}
                    />
                  </span>
                ) : null}
              </span>
              <span className="mt-2 line-clamp-2 block text-[13px] font-semibold leading-snug">
                {c.title}
              </span>
              <span className="mt-0.5 block text-[11px] text-[var(--c4-ink-3)]">
                {c.impact !== undefined ? `Impacto ${c.impact} · ` : ""}
                {c.meta}
              </span>
              {c.primary && summarize(c.primary) ? <CardIntel s={summarize(c.primary)!} /> : null}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

export function NewsStage({
  onSelect,
  onClassic,
}: {
  onSelect: (id: SectionId) => void;
  onClassic: () => void;
}) {
  const narrow = useNarrow();
  const byImpact = useMemo(
    () => [...primaryNews].sort((a, b) => b.impactScore - a.impactScore),
    [],
  );
  const [heroId, setHeroId] = useState(byImpact[0]!.id);
  const [more, setMore] = useState(false);
  const [tech, setTech] = useState(false);
  const readRef = useRef<HTMLButtonElement>(null);
  // Esc closes the technical sheet (and only it), then focus returns to «Ler análise».
  useEffect(() => {
    if (!tech) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      setTech(false);
      requestAnimationFrame(() => readRef.current?.focus());
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [tech]);
  const hero = primaryNews.find((n) => n.id === heroId) ?? byImpact[0]!;
  const tone = toneOf(hero.attentionLevel);
  const heroIntel = useMemo(() => summarize(hero), [hero]);

  const scroller = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);

  const rows = useMemo(() => {
    const recent = [...primaryNews].sort((a, b) => a.minutesAgo - b.minutesAgo).map(fromPrimary);
    const top = byImpact.slice(0, 10).map(fromPrimary);
    const byAsset = [...primaryNews]
      .sort((a, b) => a.ticker.localeCompare(b.ticker) || b.impactScore - a.impactScore)
      .map(fromPrimary);
    const secondary: Card[] = secondaryNews.map((n) => ({
      id: n.id,
      title: n.headline,
      ticker: n.ticker,
      meta: `${n.source} · há ${ago(n.minutesAgo)}`,
      tone: toneOf(n.attentionLevel),
      image: n.image,
    }));
    return [
      { title: "Continuar a ler", cards: recent },
      { title: `Top ${top.length} por impacto hoje`, cards: top, ranked: true },
      { title: "Por ativo da carteira", cards: byAsset },
      { title: "Outras notícias", cards: secondary },
    ];
  }, [byImpact]);

  // Scroll-driven parallax + fade of the hero (inside the panel's own scroller).
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const st = {
        scroller: scroller.current,
        trigger: heroRef.current,
        start: "top top",
        end: "bottom top",
        scrub: true,
      };
      gsap.fromTo(
        bgRef.current,
        { yPercent: 0, scale: 1.04 },
        { yPercent: 22, scale: 1.14, ease: "none", scrollTrigger: st },
      );
      gsap.to(copyRef.current, {
        opacity: 0,
        y: -48,
        ease: "none",
        scrollTrigger: { ...st, end: "70% top" },
      });
    });
    return () => mm.revert();
  }, []);

  // Entrance of a new hero: Ken Burns on the photo, staggered copy.
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        bgRef.current?.querySelector(".hero-img") ?? null,
        { scale: 1.12 },
        { scale: 1, duration: 1.6, ease: "power2.out" },
      );
      gsap.fromTo(
        copyRef.current?.children ?? [],
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.06, ease: "power3.out", delay: 0.05 },
      );
    });
    return () => mm.revert();
  }, [heroId]);

  const open = (c: Card, el: HTMLElement) => {
    if (!c.primary) {
      if (c.image) window.open(c.image.page, "_blank", "noopener");
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sc = scroller.current;
    const photo = el.querySelector<HTMLImageElement>("img.news-photo");
    if (reduce || !sc || !heroRef.current || !photo?.complete || !photo.naturalWidth) {
      setHeroId(c.id);
      sc?.scrollTo({ top: 0 });
      return;
    }
    // GSAP flight: the card's photo grows into the hero.
    const from = photo.getBoundingClientRect();
    const box = sc.getBoundingClientRect();
    const clone = photo.cloneNode() as HTMLImageElement;
    Object.assign(clone.style, {
      position: "fixed",
      left: `${from.left}px`,
      top: `${from.top}px`,
      width: `${from.width}px`,
      height: `${from.height}px`,
      borderRadius: "14px",
      objectFit: "cover",
      zIndex: "60",
      pointerEvents: "none",
      boxShadow: "0 30px 80px rgba(0,0,0,.55)",
    });
    document.body.appendChild(clone);
    sc.scrollTo({ top: 0, behavior: "smooth" });
    gsap.to(clone, {
      left: box.left,
      top: box.top,
      width: box.width,
      height: heroRef.current.offsetHeight,
      borderRadius: 28,
      duration: 0.8,
      ease: "power3.inOut",
      onComplete: () => {
        setHeroId(c.id);
        gsap.to(clone, {
          opacity: 0,
          duration: 0.45,
          delay: 0.1,
          onComplete: () => clone.remove(),
        });
      },
    });
  };

  // ← → within a row, ↑ ↓ between rows (same column when possible).
  const onKey = (e: React.KeyboardEvent) => {
    const t = e.target as HTMLElement;
    const r = Number(t.dataset.row);
    const c = Number(t.dataset.col);
    if (Number.isNaN(r)) return;
    const go = (row: number, col: number) => {
      const list = scroller.current?.querySelectorAll<HTMLElement>(`[data-row="${row}"]`);
      if (!list?.length) return;
      const el = list[Math.max(0, Math.min(col, list.length - 1))]!;
      el.focus({ preventScroll: true });
      el.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
    };
    const map: Record<string, () => void> = {
      ArrowRight: () => go(r, c + 1),
      ArrowLeft: () => go(r, c - 1),
      ArrowDown: () => go(r + 1, c),
      ArrowUp: () => go(r - 1, c),
    };
    if (map[e.key] && !e.altKey) {
      e.preventDefault();
      e.stopPropagation();
      map[e.key]!();
    }
  };

  return (
    <div
      ref={scroller}
      onKeyDown={onKey}
      data-news-stage
      className="c4-glass-thick relative min-h-[520px] overflow-y-auto overscroll-contain rounded-[28px] [scrollbar-width:thin]"
      style={{ height: narrow ? "calc(100dvh - 250px)" : "calc(100dvh - 200px)" }}
    >
      <div
        ref={heroRef}
        className="relative snap-start overflow-hidden rounded-t-[28px]"
        style={{ height: narrow ? "56vh" : "min(72%, 620px)", minHeight: narrow ? 380 : 440 }}
      >
        <div ref={bgRef} className="absolute inset-0 will-change-transform">
          <Photo
            key={hero.id}
            image={hero.image}
            ticker={hero.ticker}
            eager
            className="hero-img news-photo absolute inset-0 h-full w-full"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[rgba(5,7,13,.96)] via-[rgba(5,7,13,.45)] to-[rgba(5,7,13,.1)]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[rgba(5,7,13,.8)] via-[rgba(5,7,13,.2)] to-transparent" />
        <div
          ref={copyRef}
          className="absolute inset-x-0 bottom-0 flex max-w-[760px] flex-col gap-3 p-5 lg:p-8"
        >
          <p className="flex flex-wrap items-center gap-2 text-[12px] font-bold uppercase tracking-[0.1em]">
            <span style={{ color: toneColor(tone) }}>● {toneLabel(tone)}</span>
            <span className="text-[var(--c4-ink-2)]">
              Impacto {hero.impactScore} · {hero.ticker} {signed(hero.priceChange)} · {hero.source}{" "}
              · há {ago(hero.minutesAgo)}
            </span>
          </p>
          <h2 className="text-[clamp(26px,3.4vw,46px)] font-extrabold leading-[1.04] tracking-[-0.025em] [text-shadow:0_2px_30px_rgba(0,0,0,.6)]">
            {hero.headline}
          </h2>
          <p
            className={`max-w-[600px] text-[14px] leading-relaxed text-[var(--c4-ink-2)] lg:text-[15px] ${more ? "" : "line-clamp-3"}`}
          >
            {hero.summary}
          </p>
          <button
            type="button"
            onClick={() => setMore((m) => !m)}
            className="-mt-2 self-start text-[13px] font-bold text-white underline-offset-4 hover:underline"
          >
            {more ? "menos" : "mais"}
          </button>
          {heroIntel ? (
            <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-[var(--c4-ink-2)]">
              <VerdictBadge dir={heroIntel.v.dir} />
              <span className="rounded-full bg-black/40 px-2.5 py-0.5 backdrop-blur">
                Probabilidade · {probText(heroIntel)}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-black/40 px-2.5 py-0.5 backdrop-blur">
                Fiabilidade <Reliability value={heroIntel.rel} />
              </span>
              {heroIntel.intel.catalysts[0] ? (
                <span className="max-w-[320px] truncate rounded-full bg-black/40 px-2.5 py-0.5 backdrop-blur">
                  Catalisador · {heroIntel.intel.catalysts[0].t}
                </span>
              ) : null}
              {heroIntel.intel.drivers[0] ? (
                <span className="max-w-[280px] truncate rounded-full bg-black/40 px-2.5 py-0.5 backdrop-blur">
                  Driver · {heroIntel.intel.drivers[0]}
                </span>
              ) : null}
            </div>
          ) : null}
          <div className="mt-1 flex flex-wrap gap-3">
            <button ref={readRef} type="button" className="c4-btn" onClick={() => setTech(true)}>
              <BookOpen size={16} aria-hidden /> Ler análise
            </button>
            <button type="button" className="c4-pill" onClick={() => onSelect("grid")}>
              <Briefcase size={16} aria-hidden /> Ver impacto na carteira
            </button>
          </div>
        </div>
        {hero.image ? (
          <a
            href={hero.image.page}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute bottom-2 right-4 max-w-[45%] truncate text-[10px] text-white/60 hover:text-white"
          >
            Foto: {hero.image.credit} · {hero.image.license}
          </a>
        ) : null}
      </div>

      {rows.map((r, i) => (
        <RailRow
          key={r.title}
          title={r.title}
          cards={r.cards}
          row={i}
          ranked={r.ranked}
          onOpen={open}
        />
      ))}

      <div className="snap-end px-5 pb-8 pt-4 lg:px-7">
        <button type="button" className="c4-pill" onClick={onClassic}>
          Ver todas as notícias <ArrowRight size={16} aria-hidden />
        </button>
      </div>

      {createPortal(
        <AnimatePresence>
          {tech ? (
            heroIntel ? (
              <AnalysisPanel news={hero} s={heroIntel} onClose={() => setTech(false)} />
            ) : null
          ) : null}
        </AnimatePresence>,
        document.querySelector(".c4") ?? document.body,
      )}
    </div>
  );
}
