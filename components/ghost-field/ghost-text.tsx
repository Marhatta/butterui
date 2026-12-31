import { type ReactNode, type RefObject, useRef } from "react";
import { cn } from "@/lib/utils";
import { useGhostRoom } from "./use-ghost-room";
import { useMatchField } from "./use-match-field";

export type GhostTextProps = {
  fieldRef: RefObject<HTMLInputElement | HTMLTextAreaElement | null>;
  multiline?: boolean;
  /** Phones have no Tab key, so people tap the words instead. */
  onTap: () => void;
  /** The small key after the words. */
  hint?: ReactNode;
  children: string;
};

/** The faint words after the caret. Change how they look here. */
export function GhostText({
  fieldRef,
  multiline,
  onTap,
  hint,
  children,
}: GhostTextProps) {
  const { layerRef, typedCopyRef } = useMatchField(fieldRef);
  const wordsRef = useRef<HTMLDivElement>(null);
  useGhostRoom(fieldRef, wordsRef, typedCopyRef);

  // Some letters have marks on them, such as vowels in Hindi. People can stop
  // typing between the two, and a mark alone shows as "◌ै". So a mark at the
  // start is left out here. Accepting still adds it.
  const visibleText = children.replace(/^\p{M}+/u, "");
  const words = visibleText.trimStart();
  const leadingSpace = visibleText.slice(0, visibleText.length - words.length);

  return (
    // Mouse clicks go through to the field. Screen readers hear the suggestion from
    // the field's status text instead.
    <div
      ref={layerRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute overflow-hidden",
        // The border only takes up room. High contrast mode would draw it.
        "border-transparent border-solid forced-color-adjust-none",
        // An input keeps its text on one line, in the middle.
        multiline ? "" : "flex items-center",
      )}
    >
      <div
        ref={wordsRef}
        className={
          multiline
            ? "whitespace-pre-wrap wrap-break-word"
            : // Browsers center an input's text by its own height, whatever its
              // line height is.
              "flex w-full items-center whitespace-pre leading-[normal]"
        }
      >
        <span ref={typedCopyRef} className="invisible shrink-0" />
        {/* biome-ignore lint/a11y: the same action is on the Tab key, in the field. */}
        <span
          onClick={onTap}
          // Keeps focus in the field, so the on-screen keyboard stays open.
          onMouseDown={(event) => event.preventDefault()}
          // Taps count on touch screens only. The words dim under the finger.
          className={cn(
            "active:opacity-50 pointer-coarse:pointer-events-auto",
            !multiline && "flex min-w-0 items-center",
          )}
        >
          <span
            data-ghost-text
            className={cn(
              "text-butterui-muted forced-colors:text-[GrayText]",
              !multiline && "flex min-w-0 items-center",
            )}
          >
            <span>{leadingSpace}</span>
            {/* `bdi` keeps the two texts apart, so mixed directions never overlap.
                The space stays outside, so it is always next to the typed text. */}
            <bdi
              // The padding makes the words easier to hit, without moving them. In
              // an input, words that run past the edge end in "…".
              className={multiline ? "py-2" : "truncate whitespace-pre py-3"}
            >
              {words}
            </bdi>
          </span>
          {hint}
        </span>
      </div>
    </div>
  );
}
