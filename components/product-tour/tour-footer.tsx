import { type ReactNode, useLayoutEffect, useRef } from "react";
import { TourButton } from "./tour-button";
import { TourSpinner } from "./tour-loading";
import type { TourStep } from "./tour-types";
import { useTour } from "./use-tour";
import type { TourWait } from "./use-tour-wait";

// In milliseconds. Nobody reads a step faster than this.
const DOUBLE_PRESS_TIME = 300;

/** The words on a button, or a spinner in the same space, so the button keeps its size. */
function ButtonLabel({
  isLoading,
  children,
}: {
  isLoading: boolean;
  children: ReactNode;
}) {
  return (
    <>
      {/* `opacity` and not `invisible`, so screen readers can still read the name. */}
      <span className={isLoading ? "opacity-0" : undefined}>{children}</span>
      {isLoading && <TourSpinner className="absolute" />}
    </>
  );
}

/** Back and Next, or your own buttons. */
export function TourFooter({
  step,
  wait,
  nextLabel,
}: {
  step: TourStep;
  wait: TourWait;
  nextLabel: ReactNode;
}) {
  const { index, back, loadingButton } = useTour();
  const buttons = useRef<HTMLDivElement>(null);
  // Catches the second half of a double press, which would skip a step that
  // nobody has seen. Only real presses: `click()` in a test still works.
  // biome-ignore lint/correctness/useExhaustiveDependencies: again for each step
  useLayoutEffect(() => {
    const noPresses = { pointerEvents: "none" };
    buttons.current?.animate?.([noPresses, noPresses], DOUBLE_PRESS_TIME);
  }, [index]);

  if (step.actions)
    return (
      <div ref={buttons} className="mt-4 flex justify-end gap-2">
        {step.actions}
      </div>
    );

  return (
    <div
      ref={buttons}
      className="mt-4 flex min-h-9 items-center justify-end gap-2"
    >
      {index > 0 && (
        <TourButton onClick={back} className="-ms-3 me-auto px-3">
          <ButtonLabel isLoading={loadingButton === "back"}>Back</ButtonLabel>
        </TourButton>
      )}
      <TourButton
        primary
        // Not `disabled`: a press then shows people what to do first, instead of
        // doing nothing.
        aria-disabled={
          wait.state === "locked" || wait.state === "pending" || undefined
        }
        onClick={wait.onNext}
      >
        <ButtonLabel isLoading={loadingButton === "next"}>
          {nextLabel}
        </ButtonLabel>
      </TourButton>
    </div>
  );
}
