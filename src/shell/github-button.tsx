"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { GitHubIcon } from "./github-icon";
import { GITHUB_URL } from "./links-data";

/** Below this the number looks lonely, so we show only the icon. */
const MIN_STARS_SHOWN = 50;

const compact = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});

/** A GitHub icon link for the top bar, with the star count once it is worth showing. */
export function GitHubButton({ className }: { className?: string }) {
  const [stars, setStars] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/github-stars", { signal: controller.signal })
      .then((response) => response.json())
      .then((data: { stars: number | null }) => setStars(data.stars))
      .catch(() => {
        // No count is fine. The icon still works.
      });
    return () => controller.abort();
  }, []);

  const showCount = stars !== null && stars >= MIN_STARS_SHOWN;

  return (
    <a
      href={GITHUB_URL}
      target="_blank"
      rel="noreferrer noopener"
      aria-label={
        showCount ? `ButterUI on GitHub, ${stars} stars` : "ButterUI on GitHub"
      }
      className={cn(
        "inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-2 text-butterui-muted text-sm transition-colors hover:text-butterui-foreground",
        className,
      )}
    >
      <GitHubIcon className="size-4.5" />
      {showCount && (
        <span className="tabular-nums">{compact.format(stars)}</span>
      )}
    </a>
  );
}
