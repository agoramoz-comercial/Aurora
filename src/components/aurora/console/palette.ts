/**
 * Console light palette — one primary/secondary colour per Aurora area, and the
 * point of the stage the light comes from. Single source for the v4 shell and
 * the ?lab=console preview.
 */
import type { SectionId } from "../navigation";
import type { Rgb } from "./ambient/AmbientField";

const rgb = (h: string): Rgb => [
  parseInt(h.slice(1, 3), 16) / 255,
  parseInt(h.slice(3, 5), 16) / 255,
  parseInt(h.slice(5, 7), 16) / 255,
];

export const PALETTE: Record<SectionId, { c1: Rgb; c2: Rgb }> = {
  home: { c1: rgb("#5b8cff"), c2: rgb("#8b6cff") },
  proofmarket: { c1: rgb("#ff7ab6"), c2: rgb("#8b6cff") },
  financas: { c1: rgb("#3ee08f"), c2: rgb("#2bb3c0") },
  grid: { c1: rgb("#5b8cff"), c2: rgb("#3ee0d6") },
  bars: { c1: rgb("#f6c95a"), c2: rgb("#ff8a5b") },
  brokers: { c1: rgb("#3ee0d6"), c2: rgb("#5b8cff") },
  benchmarkPage: { c1: rgb("#8b6cff"), c2: rgb("#5b8cff") },
  businessPlan: { c1: rgb("#ff8a5b"), c2: rgb("#f6c95a") },
  teslaModel: { c1: rgb("#bfa8ff"), c2: rgb("#5b8cff") },
  operadores: { c1: rgb("#f6c95a"), c2: rgb("#3ee08f") },
  marketplace: { c1: rgb("#ff7ab6"), c2: rgb("#f6c95a") },
  settings: { c1: rgb("#95a3b9"), c2: rgb("#5b8cff") },
};

/** Where each area's light sits on the stage (x% y%). Also used by the v3 wash. */
export const STAGE_SPOT: Record<SectionId, string> = {
  home: "78% 12%",
  proofmarket: "22% 18%",
  financas: "70% 20%",
  grid: "50% 34%",
  bars: "82% 30%",
  brokers: "30% 22%",
  benchmarkPage: "60% 15%",
  businessPlan: "25% 30%",
  teslaModel: "75% 40%",
  operadores: "65% 25%",
  marketplace: "40% 20%",
  settings: "50% 10%",
};

export const spotUv = (id: SectionId): [number, number] => {
  const [x, y] = STAGE_SPOT[id].split(" ").map((v) => parseFloat(v) / 100);
  return [x ?? 0.5, y ?? 0.3];
};

export const rgbCss = (c: Rgb) => c.map((v) => Math.round(v * 255)).join(",");
