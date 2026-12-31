"use client";

import {
  type MotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useRef, useState } from "react";
import { useCalm } from "../calm";
import { BrandLayer } from "./brand-layer";
import styles from "./brands.module.css";
import { BRANDS } from "./brands-data";
import { useShop } from "./shop/use-shop";

/** How far layer `index` has come in. The first is always there. */
function useWipe(place: MotionValue<number>, index: number) {
  return useTransform(place, (now) =>
    Math.min(1, Math.max(0, now - index + 1)),
  );
}

/**
 * One app that stays in place while its brand changes. As people scroll, each
 * brand slides over the one before, and the same components take its colors,
 * corners and type.
 *
 * With reduced motion nothing slides: the app shows once, cut in four, with a
 * piece in each brand. That part is in the CSS.
 */
export function Brands() {
  const { calm } = useCalm();
  const shop = useShop();
  const track = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start start", "end end"],
  });
  // Rests a moment on each brand before the next one comes in.
  const target = useTransform(
    scrollYProgress,
    [0.06, 0.28, 0.38, 0.6, 0.7, 0.92],
    [0, 1, 1, 2, 2, 3],
  );
  const place = useSpring(target, { stiffness: 160, damping: 30, mass: 0.5 });
  const wipes = [
    useWipe(place, 0),
    useWipe(place, 1),
    useWipe(place, 2),
    useWipe(place, 3),
  ];

  const [active, setActive] = useState(0);
  useMotionValueEvent(place, "change", (now) => setActive(Math.round(now)));

  return (
    <section ref={track} aria-label="Theming" className={styles.track}>
      <div className={styles.pin}>
        {BRANDS.map((brand, index) => {
          const wipe = wipes[index];
          return (
            wipe && (
              <BrandLayer
                key={brand.id}
                brand={brand}
                wipe={wipe}
                shop={shop}
                active={index === (calm ? 0 : active)}
              />
            )
          );
        })}
      </div>
    </section>
  );
}
