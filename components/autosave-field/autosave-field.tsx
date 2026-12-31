"use client";

import { CheckIcon, CircleAlertIcon, LoaderCircleIcon } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ChangeEvent,
  type ComponentPropsWithoutRef,
  forwardRef,
  type ReactNode,
  useId,
  useImperativeHandle,
  useRef,
} from "react";
import {
  butterSnappy,
  reducedMotionFallback,
} from "@/components/butterui/butter-motion";
import { useSteadyStatus } from "@/components/butterui/hooks/use-steady-status";
import { cn } from "@/lib/utils";
import { useDebouncedCallback } from "./use-debounced-callback";

export type AutosaveStatus = "idle" | "pending" | "success" | "error";

type AutosaveOwnProps = {
  /** The field's visible name. */
  label: ReactNode;
  /** What the status line shows. Your app decides when it changes. */
  status?: AutosaveStatus;
  /** Called with the text when typing pauses, when the field loses focus, and on Retry. */
  onSave?: (value: string) => void;
  /** How long typing must pause before `onSave`, in milliseconds. */
  debounceMs?: number;
  /** Status text while saving. Without it, the field says "Saving…". */
  pendingLabel?: ReactNode;
  /** Status text after a save. Without it, the field says "Saved". */
  successLabel?: ReactNode;
  /** Status text after a failed save, such as the reason. Without it, the field says "Couldn't save". */
  errorLabel?: ReactNode;
};

export type AutosaveFieldProps = AutosaveOwnProps &
  (
    | ({ multiline?: false } & Omit<
        ComponentPropsWithoutRef<"input">,
        keyof AutosaveOwnProps
      >)
    | ({ multiline: true } & Omit<
        ComponentPropsWithoutRef<"textarea">,
        keyof AutosaveOwnProps
      >)
  );

type Field = HTMLInputElement | HTMLTextAreaElement;

/** A text field that saves as people type, and shows how the save is going. */
// `forwardRef` is needed for React 18, where `ref` is not a normal prop.
export const AutosaveField = forwardRef<Field, AutosaveFieldProps>(
  function AutosaveField(
    {
      label,
      status = "idle",
      onSave,
      debounceMs = 800,
      pendingLabel,
      successLabel,
      errorLabel,
      multiline,
      id,
      className,
      "aria-describedby": describedBy,
      "aria-invalid": ariaInvalid,
      ...props
    },
    ref,
  ) {
    const shownStatus = useSteadyStatus(status);
    const labels = {
      pending: pendingLabel,
      success: successLabel,
      error: errorLabel,
    };
    const generatedId = useId();
    const fieldId = id ?? generatedId;
    const statusId = `${fieldId}-status`;

    const fieldRef = useRef<Field | null>(null);
    // The field is needed here and by the app, so the app's `ref` gets the same
    // element. `multiline` makes it another one.
    // biome-ignore lint/correctness/useExhaustiveDependencies: `multiline` swaps the element
    useImperativeHandle<Field | null, Field | null>(
      ref,
      () => fieldRef.current,
      [multiline],
    );

    // Waits until typing pauses, then saves. `save.flush()` saves right away.
    const save = useDebouncedCallback(
      (text: string) => onSave?.(text),
      debounceMs,
    );

    // Typing in the field bubbles up to the wrapper, after your own onChange.
    function handleChange(event: ChangeEvent<HTMLDivElement>) {
      const field = event.target;
      if (
        field instanceof HTMLInputElement ||
        field instanceof HTMLTextAreaElement
      ) {
        save(field.value);
      }
    }

    function retry() {
      // Retry goes away once saving starts, so focus goes back to the field.
      fieldRef.current?.focus();
      onSave?.(fieldRef.current?.value ?? "");
    }

    const fieldProps = {
      ref: (element: Field | null) => {
        fieldRef.current = element;
      },
      id: fieldId,
      "aria-describedby":
        cn(describedBy, shownStatus !== "idle" && statusId) || undefined,
      "aria-invalid": shownStatus === "error" || ariaInvalid,
      className: cn(
        fieldStyles,
        multiline ? "min-h-20 resize-y py-2" : "h-9",
        className,
      ),
    };

    return (
      // Leaving the field saves at once.
      // biome-ignore lint/a11y/noStaticElementInteractions: listens to the field inside, not to presses.
      <div
        data-status={shownStatus}
        onChange={handleChange}
        onBlur={save.flush}
      >
        <label
          htmlFor={fieldId}
          className="mb-1.5 block font-medium text-butterui-foreground text-sm"
        >
          {label}
        </label>

        {/* `multiline` picks the element, so the other props fit it. */}
        {multiline ? (
          <textarea
            {...(props as ComponentPropsWithoutRef<"textarea">)}
            {...fieldProps}
          />
        ) : (
          <input
            {...(props as ComponentPropsWithoutRef<"input">)}
            {...fieldProps}
          />
        )}

        {/* Keeps its height in every status, so the page never jumps. */}
        <div className="mt-1.5 flex min-h-5 items-center gap-2 text-butterui-muted text-xs">
          {/* Always on the page, so screen readers read each new status. */}
          <span role="status" className="contents">
            {shownStatus !== "idle" && (
              <StatusText
                key={shownStatus}
                id={statusId}
                status={shownStatus}
                label={labels[shownStatus]}
              />
            )}
          </span>
          {shownStatus === "error" && onSave && (
            <button type="button" onClick={retry} className={retryStyles}>
              Retry
            </button>
          )}
        </div>
      </div>
    );
  },
);

const STATUS_TEXT = {
  pending: {
    icon: (
      // Reduced motion fades instead of spins.
      <LoaderCircleIcon className="animate-spin text-butterui-accent-fill motion-reduce:animate-pulse" />
    ),
    text: "Saving…",
  },
  success: {
    icon: <CheckIcon className="text-butterui-accent-fill" />,
    text: "Saved",
  },
  error: { icon: <CircleAlertIcon />, text: "Couldn't save" },
};

/**
 * The words under the field. They also describe the field, so screen readers
 * read them again when someone comes back to it.
 */
function StatusText({
  id,
  status,
  label,
}: {
  id: string;
  status: keyof typeof STATUS_TEXT;
  /** Your own text. The default shows without it. */
  label?: ReactNode;
}) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.p
      id={id}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={reducedMotion ? reducedMotionFallback : butterSnappy}
      className={cn(
        "inline-flex items-center gap-1.5 [&_svg]:size-3.5 [&_svg]:shrink-0",
        status === "error" && "text-butterui-danger",
      )}
    >
      {STATUS_TEXT[status].icon}
      {label || STATUS_TEXT[status].text}
    </motion.p>
  );
}

const fieldStyles = cn(
  "block w-full rounded-(--butterui-radius) px-3 text-sm",
  // Safari on iPhone zooms in on a field whose text is smaller than 16px.
  "pointer-coarse:text-base",
  "border border-butterui-muted/50 bg-butterui-surface text-butterui-foreground",
  "placeholder:text-butterui-muted",
  "focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:outline-offset-2",
  "aria-invalid:border-butterui-danger",
  "disabled:cursor-not-allowed disabled:opacity-50",
);

const retryStyles = cn(
  // The invisible `after` box makes the tap area 44px tall.
  "relative cursor-pointer font-medium text-butterui-danger underline underline-offset-2",
  "after:absolute after:-inset-x-2 after:-inset-y-3.5",
  "rounded-sm focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:outline-offset-2",
  // Shrinks while it's pressed, so a tap on a phone gets an answer too.
  "transition-[scale] duration-150 active:scale-96 motion-reduce:transition-none motion-reduce:active:scale-100 motion-reduce:active:opacity-70",
);
