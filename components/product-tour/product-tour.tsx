"use client";

import { AnimatePresence } from "motion/react";
import { forwardRef } from "react";
import { useControllableState } from "@/components/butterui/hooks/use-controllable-state";
import type { TourCardProps } from "./tour-card";
import { TourSession } from "./tour-session";
import type { TourStep } from "./tour-types";
import { useTourStep } from "./use-tour-step";

export { TourButton, type TourButtonProps } from "./tour-button";
export type {
  TourCleanup,
  TourSide,
  TourStep,
  TourTarget,
} from "./tour-types";
export { type TourControls, useTour } from "./use-tour";

type ProductTourOwnProps = {
  /** The steps, in order. */
  steps: TourStep[];
  /** Whether the tour is showing. Pass it to control the tour yourself. */
  open?: boolean;
  /** Whether the tour starts open, when you don't control it. */
  defaultOpen?: boolean;
  /** Called when the tour closes, also after the last step. */
  onOpenChange?: (open: boolean) => void;
  /** The `id` of the step to show. Pass it to control the step yourself. */
  step?: string;
  /** The `id` of the step to start at, such as the one people left at. The first step if left out. */
  defaultStep?: string;
  /** Called with the `id` of the new step. */
  onStepChange?: (id: string) => void;
  /** Called when people get to the end. Not when they skip the tour. */
  onFinish?: () => void;
  /** Makes the page dark and keeps people from pressing it. Turn it off for tips next to a page people keep using. */
  focusMode?: boolean;
};

export type ProductTourProps = ProductTourOwnProps &
  Omit<TourCardProps, keyof ProductTourOwnProps>;

/** Walks people through your app, one lit part at a time. Other props go to the card. */
// `forwardRef` is needed for React 18, where `ref` is not a normal prop.
export const ProductTour = forwardRef<HTMLDivElement, ProductTourProps>(
  function ProductTour(
    {
      steps,
      open,
      defaultOpen = false,
      onOpenChange,
      step,
      defaultStep,
      onStepChange,
      onFinish,
      focusMode = true,
      ...props
    },
    ref,
  ) {
    const [isOpen, setOpen] = useControllableState(
      open,
      defaultOpen,
      onOpenChange,
    );
    const { index, goTo } = useTourStep({
      steps,
      isOpen,
      step,
      defaultStep,
      onStepChange,
    });

    const close = () => setOpen(false);

    return (
      <AnimatePresence>
        {isOpen && steps.length > 0 && (
          <TourSession
            key="tour"
            steps={steps}
            index={index}
            focusMode={focusMode}
            goTo={goTo}
            onFinish={() => {
              onFinish?.();
              close();
            }}
            onClose={close}
            cardProps={props}
            appRef={ref}
          />
        )}
      </AnimatePresence>
    );
  },
);
