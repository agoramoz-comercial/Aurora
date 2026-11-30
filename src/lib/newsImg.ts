import type { SyntheticEvent } from "react";
import type { NewsImage } from "@/data/newsData";

/** onError for news photos: self-hosted copy → Commons thumbnail → caller fallback. */
export const newsImgError =
  (image: NewsImage | undefined, onGiveUp?: () => void) =>
  (e: SyntheticEvent<HTMLImageElement>) => {
    const el = e.currentTarget;
    if (image?.remote && el.dataset.remote !== "1") {
      el.dataset.remote = "1";
      el.src = image.remote;
    } else onGiveUp?.();
  };
