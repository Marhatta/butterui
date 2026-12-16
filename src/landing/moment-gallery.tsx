"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type KeyboardEvent, useId, useRef, useState } from "react";
import { butterSnappy } from "@/components/butterui/butter-motion";
import { cn } from "@/lib/utils";
import { TextLink } from "./links";
import { moments } from "./moments";
import { SectionHeading } from "./section-heading";
import { smoothSpring } from "./smooth";
import { Dot } from "./type";

/**
 * "Pick a moment": tabs that swap the example below them. Follows the WAI-ARIA
 * tabs pattern: arrow keys, Home and End move between tabs.
 */
export function MomentGallery() {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const baseId = useId();
  const reducedMotion = useReducedMotion();
  const active = moments[activeIndex] ?? moments[0];
  if (!active) return null;

  function select(index: number) {
    const next = (index + moments.length) % moments.length;
    setActiveIndex(next);
    tabRefs.current[next]?.focus();
  }

  function onKeyDown(event: KeyboardEvent) {
    const keys: Record<string, number> = {
      ArrowRight: activeIndex + 1,
      ArrowLeft: activeIndex - 1,
      Home: 0,
      End: moments.length - 1,
    };
    const target = keys[event.key];
    if (target === undefined) return;
    event.preventDefault();
    select(target);
  }

  return (
    <section className="border-butterui-border border-t py-16 sm:py-24">
      <SectionHeading
        kicker="Components"
        title={
          <>
            Pick a moment
            <Dot />
          </>
        }
        lede="Each part is built around one job your app does every day. Choose one to see it in place."
      />

      <div
        role="tablist"
        aria-label="Moments"
        onKeyDown={onKeyDown}
        className="mt-8 -mx-5 flex w-auto max-w-none gap-1.5 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:mt-10 sm:w-max sm:max-w-full sm:px-1.5 rounded-full bg-butterui-raised p-1.5 text-sm"
      >
        {moments.map((moment, index) => {
          const selected = index === activeIndex;
          return (
            <button
              key={moment.id}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${moment.id}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveIndex(index)}
              className={cn(
                "relative whitespace-nowrap rounded-full px-4.5 py-2 text-butterui-muted outline-none transition-colors hover:text-butterui-foreground focus-visible:outline-2 focus-visible:outline-butterui-ring",
                selected && "text-butterui-foreground",
              )}
            >
              {selected && (
                <motion.span
                  layoutId={`${baseId}-pill`}
                  transition={reducedMotion ? { duration: 0 } : butterSnappy}
                  className="absolute inset-0 rounded-full bg-butterui-surface shadow-sm"
                />
              )}
              <span className="relative">{moment.label}</span>
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`${baseId}-panel`}
        aria-labelledby={`${baseId}-tab-${active.id}`}
        className="mt-6 min-h-[440px] overflow-hidden rounded-[28px] bg-butterui-raised p-5 sm:p-16"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: reducedMotion ? 0 : 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={
              reducedMotion
                ? { duration: 0.15 }
                : { ...smoothSpring, visualDuration: 0.4 }
            }
            className="grid min-h-[312px] items-center gap-10 lg:grid-cols-[1fr_1.25fr]"
          >
            <div>
              <h3 className="font-display-soft text-4xl leading-none tracking-[-0.03em] sm:text-[40px]">
                {active.title}
                <Dot />
              </h3>
              <p className="mt-5 mb-5.5 max-w-sm text-base text-butterui-muted leading-relaxed">
                {active.body}
              </p>
              <ul className="mb-7 flex flex-wrap gap-2">
                {active.parts.map((part) => (
                  <li
                    key={part}
                    className="rounded-full px-2.5 py-1 font-mono text-xs shadow-[0_0_0_1px_var(--butterui-border)]"
                  >
                    {part}
                  </li>
                ))}
              </ul>
              {active.href ? (
                <TextLink href={active.href}>View in docs →</TextLink>
              ) : (
                <span className="font-mono text-butterui-muted text-xs uppercase tracking-[0.06em]">
                  Coming soon
                </span>
              )}
            </div>
            <div className="flex justify-center">{active.visual}</div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
