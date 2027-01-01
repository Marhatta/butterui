"use client";

import {
  type ComponentPropsWithoutRef,
  forwardRef,
  type ReactNode,
  useId,
  useImperativeHandle,
  useRef,
} from "react";
import { cn } from "@/lib/utils";
import { GhostHint } from "./ghost-hint";
import { GhostText } from "./ghost-text";
import { useGhostSuggestion } from "./use-ghost-suggestion";

// Everything the field offers is imported from this file.
export { GhostHint, type GhostHintProps } from "./ghost-hint";

type GhostOwnProps = {
  /** The field's visible name. */
  label: ReactNode;
  /** The whole text you suggest, including what people already typed. */
  suggestion?: string;
  /** The small key after the suggestion. `false` hides it. Pass your own text, or a `GhostHint` to style it. */
  hint?: ReactNode;
  /** Called with the words people accept, all or one. `onChange` runs first, as for typing. */
  onAccept?: (accepted: string) => void;
  /** Called when Escape hides the suggestion. */
  onDismiss?: (suggestion: string) => void;
};

export type GhostFieldProps = GhostOwnProps &
  (
    | ({ multiline?: false } & Omit<
        ComponentPropsWithoutRef<"input">,
        keyof GhostOwnProps
      >)
    | ({ multiline: true } & Omit<
        ComponentPropsWithoutRef<"textarea">,
        keyof GhostOwnProps
      >)
  );

type Field = HTMLInputElement | HTMLTextAreaElement;

/** A text field that offers the next words in faint text. Tab adds them. */
// `forwardRef` is needed for React 18, where `ref` is not a normal prop.
export const GhostField = forwardRef<Field, GhostFieldProps>(
  function GhostField(
    {
      label,
      suggestion,
      hint = true,
      onAccept,
      onDismiss,
      multiline,
      id,
      className,
      placeholder,
      ...props
    },
    ref,
  ) {
    const generatedId = useId();
    const fieldId = id ?? generatedId;
    const fieldRef = useRef<Field | null>(null);

    // The field is needed here and by the app, so the app's `ref` gets the same
    // element. `multiline` makes it another one.
    // biome-ignore lint/correctness/useExhaustiveDependencies: `multiline` swaps the element
    useImperativeHandle<Field | null, Field | null>(
      ref,
      () => fieldRef.current,
      [multiline],
    );

    const {
      shownSuggestion,
      spokenSuggestion,
      justAdded,
      acceptAll,
      handlers,
    } = useGhostSuggestion(fieldRef, {
      value: props.value === undefined ? undefined : String(props.value),
      suggestion,
      isLocked: props.readOnly || props.disabled,
      onAccept,
      onDismiss,
    });

    const fieldProps = {
      ref: (element: Field | null) => {
        fieldRef.current = element;
      },
      id: fieldId,
      // In an empty field, the suggestion would sit on top of the placeholder.
      placeholder: shownSuggestion ? undefined : placeholder,
      className: cn(
        fieldStyles,
        multiline ? "min-h-20 resize-y py-2" : "h-9",
        className,
      ),
    };

    return (
      <div {...handlers}>
        <label
          htmlFor={fieldId}
          className="mb-1.5 block font-medium text-butterui-foreground text-sm"
        >
          {label}
        </label>

        <div className="relative">
          {/* `multiline` picks the element, so the other props fit it. */}
          {multiline ? (
            <textarea
              aria-autocomplete="inline"
              {...(props as ComponentPropsWithoutRef<"textarea">)}
              {...fieldProps}
            />
          ) : (
            <input
              aria-autocomplete="inline"
              {...(props as ComponentPropsWithoutRef<"input">)}
              {...fieldProps}
            />
          )}
          {shownSuggestion && (
            <GhostText
              fieldRef={fieldRef}
              multiline={multiline}
              onTap={acceptAll}
              hint={
                hint === true ? (
                  <GhostHint />
                ) : typeof hint === "string" ? (
                  <GhostHint>{hint}</GhostHint>
                ) : (
                  hint
                )
              }
            >
              {shownSuggestion}
            </GhostText>
          )}
        </div>

        {/* Always on the page, so screen readers read each new suggestion,
            and what was added. */}
        <span role="status" className="sr-only">
          {shownSuggestion
            ? `Suggestion: ${spokenSuggestion} (Tab to accept, Escape to dismiss)`
            : justAdded && `Added: ${justAdded}`}
        </span>
      </div>
    );
  },
);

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
