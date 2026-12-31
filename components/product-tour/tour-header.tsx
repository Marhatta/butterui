import { TourButton } from "./tour-button";
import { TourProgress } from "./tour-progress";
import { useTour } from "./use-tour";

/** How far people are, and the way out. */
export function TourHeader({ canSkip }: { canSkip: boolean }) {
  const { index, count, close } = useTour();
  if (count === 1 && !canSkip) return null;

  return (
    <div className="mb-3 flex min-h-7 items-center justify-between">
      {count > 1 && <TourProgress index={index} count={count} />}
      {canSkip && (
        <TourButton
          onClick={close}
          className="-me-2 ms-auto h-7 px-2 font-normal text-butterui-muted text-xs after:-inset-y-2"
        >
          Skip tour
        </TourButton>
      )}
    </div>
  );
}
