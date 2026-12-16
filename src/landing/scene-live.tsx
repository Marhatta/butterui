"use client";

import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from "motion/react";
import { type ReactNode, useRef } from "react";
import {
  butterSnappy,
  butterSpring,
} from "@/components/butterui/butter-motion";
import { cn } from "@/lib/utils";
import { MockButton, MockSpinner, MockToast } from "./mocks";
import { useLoop } from "./use-loop";

/*
 * The moving parts of the app scene in the hero. Each one loops on its own
 * timer, so the notes beside the app ("Saves as you type." and so on) are true.
 * Durations are module constants so the loops don't restart on each render.
 */

const SAVE_STEPS = [1600, 1800, 2200];

/** The footer button: Saving, then Saved, then back to Save. */
export function LiveSaveButton({ className }: { className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const step = useLoop(ref, SAVE_STEPS);
  return (
    <span ref={ref} className={className}>
      <MockButton>
        <Stack
          step={step}
          items={[
            <span key="saving" className="inline-flex items-center gap-2">
              <MockSpinner />
              Saving
            </span>,
            "Saved",
            "Save",
          ]}
        />
      </MockButton>
    </span>
  );
}

const NOTE_STEPS = [1400, 2600];

/** The "Saving…" note on a text field, which turns into "Saved". */
export function LiveSaveNote() {
  const ref = useRef<HTMLSpanElement>(null);
  const step = useLoop(ref, NOTE_STEPS);
  return (
    <span ref={ref} className="text-butterui-muted text-xs">
      <Stack
        step={step}
        className="justify-items-end"
        items={[
          <span key="saving" className="inline-flex items-center gap-1.5">
            <MockSpinner className="size-2.5 border-[1.5px]" />
            Saving…
          </span>,
          <span key="saved" className="inline-flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-butterui-accent-fill" />
            Saved
          </span>,
        ]}
      />
    </span>
  );
}

const UPLOAD_MS = 3600;
// Filling, done, then a short hidden moment to reset the bar unseen.
const UPLOAD_STEPS = [UPLOAD_MS, 1400, 400];

/** The upload card: the bar fills, says Done, fades, and starts again. */
export function LiveUpload({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const step = useLoop(ref, UPLOAD_STEPS);
  const reducedMotion = useReducedMotion();
  const bar = [
    {
      animate: { scaleX: 0.92, opacity: 1 },
      transition: { duration: UPLOAD_MS / 1000, ease: "easeOut" as const },
    },
    { animate: { scaleX: 1, opacity: 1 }, transition: butterSnappy },
    { animate: { scaleX: 1, opacity: 0 }, transition: { duration: 0.3 } },
  ][step];
  return (
    <div ref={ref} className={className}>
      <div className="mb-2 flex justify-between">
        brand-kit.zip
        <span className="text-butterui-muted">
          <Stack step={step === 0 ? 0 : 1} items={["Uploading", "Done"]} />
        </span>
      </div>
      <span className="block h-1 overflow-hidden rounded-full bg-butterui-raised">
        <motion.span
          className="block h-full origin-left bg-butterui-accent-fill"
          initial={{ scaleX: 0 }}
          // After the fade, jump back to empty while hidden, then fill again.
          animate={
            step === 0 ? { ...bar?.animate, scaleX: [0, 0.92] } : bar?.animate
          }
          transition={reducedMotion ? { duration: 0 } : bar?.transition}
        />
      </span>
    </div>
  );
}

const TOAST_MS = 5000;
const TOAST_STEPS = [TOAST_MS, 900];

/** "Member removed" with Undo. The line counts down, then the toast leaves. */
export function LiveToast({ className }: { className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const step = useLoop(ref, TOAST_STEPS);
  const reducedMotion = useReducedMotion();
  // The line starts running when the toast mounts, so only mount it on screen.
  const inView = useInView(ref);
  return (
    <span ref={ref} className={className}>
      <AnimatePresence>
        {step === 0 && inView && (
          <motion.span
            className="inline-block"
            initial={{ opacity: 0, y: reducedMotion ? 0 : 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reducedMotion ? 0 : 8 }}
            transition={reducedMotion ? { duration: 0.2 } : butterSpring}
          >
            <MockToast countdown={TOAST_MS}>Member removed</MockToast>
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

const PRICE_STEPS = [2600, 2600];
const plans = [
  { name: "Yearly", price: "96", note: "per seat, yearly" },
  { name: "Monthly", price: "120", note: "per seat, monthly" },
];

/** The plan price. It rolls to the new number when the switch flips. */
export function LivePrice() {
  const ref = useRef<HTMLDivElement>(null);
  const step = useLoop(ref, PRICE_STEPS);
  const reducedMotion = useReducedMotion();
  const plan = plans[step] ?? plans[0];
  if (!plan) return null;
  return (
    <div
      ref={ref}
      className="flex items-center justify-between rounded-xl p-4 shadow-[0_0_0_1px_var(--butterui-border)]"
    >
      <div className="flex items-baseline font-medium text-3xl tracking-[-0.02em]">
        $<Roll id={plan.price}>{plan.price}</Roll>
        <small className="ml-1 hidden font-normal text-[13px] text-butterui-muted sm:inline">
          {plan.note}
        </small>
      </div>
      <span className="inline-flex rounded-full bg-butterui-raised p-[3px] text-[13px]">
        {["Monthly", "Yearly"].map((name) => (
          <span
            key={name}
            className={cn(
              "relative rounded-full px-3 py-1.5 text-butterui-muted",
              name === plan.name && "text-butterui-foreground",
            )}
          >
            {name === plan.name && (
              <motion.span
                layoutId="scene-plan"
                transition={reducedMotion ? { duration: 0 } : butterSnappy}
                className="absolute inset-0 rounded-full bg-butterui-surface shadow-sm"
              />
            )}
            <span className="relative">{name}</span>
          </span>
        ))}
      </span>
    </div>
  );
}

/**
 * Puts every item in the same grid cell and fades between them, so the
 * container is always as wide as the widest item and never jumps.
 */
function Stack({
  step,
  items,
  className,
}: {
  step: number;
  items: ReactNode[];
  className?: string;
}) {
  return (
    <span className={cn("inline-grid justify-items-center", className)}>
      {items.map((item, index) => (
        <motion.span
          // The items never reorder, so the position is a stable key.
          // biome-ignore lint/suspicious/noArrayIndexKey: see above.
          key={index}
          className="col-start-1 row-start-1"
          initial={false}
          animate={{ opacity: index === step ? 1 : 0 }}
          transition={{ duration: 0.2 }}
          aria-hidden={index !== step}
        >
          {item}
        </motion.span>
      ))}
    </span>
  );
}

/** Rolls a number up into place, like a counter, when `id` changes. */
function Roll({ id, children }: { id: string; children: ReactNode }) {
  const reducedMotion = useReducedMotion();
  return (
    <span className="relative inline-flex min-w-[3ch] overflow-hidden tabular-nums">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={id}
          className="inline-block"
          initial={{ y: reducedMotion ? 0 : "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: reducedMotion ? 0 : "-100%", opacity: 0 }}
          transition={reducedMotion ? { duration: 0.2 } : butterSpring}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
