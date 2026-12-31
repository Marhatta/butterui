"use client";

import {
  type MotionValue,
  motion,
  type TargetAndTransition,
  useReducedMotion,
} from "motion/react";
import { type ComponentPropsWithoutRef, type Ref, useId } from "react";
import {
  butterSnappy,
  butterSpring,
  reducedMotionFallback,
} from "@/components/butterui/butter-motion";
import { cn } from "@/lib/utils";
import { TourArrow } from "./tour-arrow";
import { TourContent } from "./tour-content";
import { TourFooter } from "./tour-footer";
import { TourHeader } from "./tour-header";
import { TourHint } from "./tour-hint";
import { LOADING_STEP } from "./tour-loading";
import type { TourStep } from "./tour-types";
import { useTour } from "./use-tour";
import type { TourPlacement } from "./use-tour-placement";
import type { TourSpotlight } from "./use-tour-spotlight";
import type { TourWait } from "./use-tour-wait";

/** Props for the card. The ones Motion has its own version of are left out. */
export type TourCardProps = Omit<
  ComponentPropsWithoutRef<"div">,
  | "children"
  | "title"
  | "style"
  | "onDrag"
  | "onDragStart"
  | "onDragEnd"
  | "onAnimationStart"
>;

type Props = TourCardProps & {
  cardRef: Ref<HTMLDivElement>;
  step: TourStep;
  wait: TourWait;
  /** The page can't be used, so screen readers should stay in the card too. */
  isModal: boolean;
  isRtl: boolean;
  spotlight: TourSpotlight;
  x: MotionValue<number>;
  y: MotionValue<number>;
  scale: MotionValue<number>;
  placement: TourPlacement | null;
};

/** The window with the step: next to the target, or a sheet on a phone. */
export function TourCard({
  cardRef,
  step,
  wait,
  isModal,
  isRtl,
  spotlight,
  x,
  y,
  scale,
  placement,
  className,
  ...props
}: Props) {
  const reducedMotion = useReducedMotion();
  const titleId = useId();
  const textId = useId();
  const { index, count } = useTour();
  const isLast = index === count - 1;
  const isLoading = step === LOADING_STEP;
  const isSheet = placement?.isSheet ?? false;
  const nextLabel = step.nextLabel ?? (isLast ? "Done" : "Next");

  // The side of the target it sits on. None for a sheet or a card in the middle.
  const side = placement?.side;
  const arrowSide =
    isSheet || side === "center" || side === "over" ? undefined : side;

  let closed: TargetAndTransition = { opacity: 0, scale: 0.94 };
  if (isSheet) closed = { opacity: 0, y: side === "top" ? -80 : 80 };
  if (reducedMotion) closed = { opacity: 0 };

  return (
    // Two boxes: this one follows the target, and the one inside opens and closes.
    <motion.div style={{ x, y, scale }} className="absolute top-0 left-0">
      <motion.div
        {...props}
        ref={cardRef}
        role="dialog"
        aria-modal={isModal || undefined}
        aria-labelledby={titleId}
        aria-describedby={step.content ? textId : undefined}
        tabIndex={-1}
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
        // Hidden until it's measured, or it would show in the corner first.
        animate={placement ? { opacity: 1, scale: 1, y: 0 } : undefined}
        exit={{
          ...closed,
          transition: reducedMotion ? reducedMotionFallback : butterSnappy,
        }}
        transition={reducedMotion ? reducedMotionFallback : butterSpring}
        className={cn(
          // Follows your radius, and stops before the corners get too big for the text.
          "[--corner:min(calc(var(--butterui-radius)*2),1.5rem)]",
          "pointer-events-auto relative w-90 max-w-[calc(100vw-1rem)] rounded-(--corner) p-4 max-sm:w-[calc(100vw-1rem)]",
          "border border-butterui-border bg-butterui-surface text-start font-sans text-butterui-foreground shadow-xl outline-none",
          className,
          step.className,
        )}
      >
        {arrowSide && (
          <TourArrow
            key={arrowSide}
            side={arrowSide}
            spotlight={spotlight}
            cardX={x}
            cardY={y}
          />
        )}
        {/* Scrolls when the text is taller than the screen. The card itself can't, because that would cut off the arrow. */}
        <div
          style={{ maxHeight: placement?.maxHeight }}
          className="-m-4 max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain p-4"
        >
          <TourHeader
            canSkip={
              !isLast || isLoading || Boolean(step.waitFor || step.actions)
            }
          />
          <TourContent
            step={step}
            titleId={titleId}
            textId={textId}
            isRtl={isRtl}
          >
            <TourHint
              step={step}
              wait={wait}
              nextLabel={step.actions ? undefined : nextLabel}
            />
          </TourContent>
          {!isLoading && (
            <TourFooter step={step} wait={wait} nextLabel={nextLabel} />
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
