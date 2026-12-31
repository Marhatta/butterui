import { CheckIcon, MousePointerClickIcon } from "lucide-react";
import type { ReactNode } from "react";
import { TourSpinner } from "./tour-loading";
import type { TourStep } from "./tour-types";
import type { TourWait } from "./use-tour-wait";

const HINT_STYLES =
  "mt-3 flex items-start gap-1.5 font-medium text-butterui-accent text-sm";

/** For the steps where Next has to wait. */
const LOCKED_HINTS: Record<string, string> = {
  value: "Fill it in to go on.",
  "click-only": "Press it yourself to go on.",
};

/** What people have to do in this step, a spinner while your app works on it, and a tick once it's done. */
export function TourHint({
  step,
  wait,
  nextLabel,
}: {
  step: TourStep;
  wait: TourWait;
  /** The words on Next. Left out when the step has its own buttons. */
  nextLabel?: ReactNode;
}) {
  if (wait.state === "none") return null;
  if (wait.state === "pending")
    return (
      <p className={HINT_STYLES}>
        <TourSpinner className="mt-0.5" />
        <span>Working on it…</span>
      </p>
    );

  const isDone = wait.state === "done";
  const Icon = isDone ? CheckIcon : MousePointerClickIcon;
  let text = step.hint;
  if (isDone)
    text = nextLabel ? <>That's it. Press {nextLabel}.</> : "That's it.";
  else if (!text && wait.state === "click")
    text = nextLabel ? (
      <>Try it, or press {nextLabel}.</>
    ) : (
      "Press it to go on."
    );
  else if (!text)
    text = LOCKED_HINTS[String(step.waitFor)] ?? "Do this to go on.";

  return (
    <p className={HINT_STYLES}>
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span>{text}</span>
    </p>
  );
}
