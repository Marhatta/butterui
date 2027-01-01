"use client";

import { useEffect, useRef } from "react";
import type { Picture } from "./scenes";

const rgb = (hex: string) =>
  [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16));

/** The home page's butter in another color: dark, middle and light get a color each. */
export function Backdrop({ colors, from }: Pick<Picture, "colors" | "from">) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const butter = new Image();
    butter.onload = () => {
      const paint = canvas.current?.getContext("2d");
      if (!paint) return;
      paint.filter = "blur(18px)";
      // A little past the edges, so the blur doesn't fade them.
      paint.drawImage(butter, ...from, 576, 324, -50, -28, 1700, 956);

      const picture = paint.getImageData(0, 0, 1600, 900);
      const { data } = picture;
      const [dark, middle, light] = colors.map(rgb) as number[][];
      for (let i = 0; i < data.length; i += 4) {
        // The butter is never very dark, so its range is stretched to 0 to 1.
        const gray = ((data[i] ?? 0) + (data[i + 1] ?? 0) * 2) / 765;
        const level = Math.min(1, Math.max(0, (gray - 0.66) / 0.4));
        const [low, high] = level < 0.5 ? [dark, middle] : [middle, light];
        const part = level < 0.5 ? level * 2 : level * 2 - 1;
        for (let c = 0; c < 3; c++) {
          const start = low?.[c] ?? 0;
          data[i + c] = start + ((high?.[c] ?? 0) - start) * part;
        }
      }
      paint.putImageData(picture, 0, 0);
      canvas.current?.setAttribute("data-ready", "");
    };
    butter.src = "/butter/panel.jpg";
  }, [colors, from]);

  return (
    <canvas
      ref={canvas}
      width={1600}
      height={900}
      className="fixed inset-0 size-full"
    />
  );
}
