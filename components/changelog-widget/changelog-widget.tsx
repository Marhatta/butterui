"use client";

import { AnimatePresence } from "motion/react";
import {
  type ComponentPropsWithoutRef,
  forwardRef,
  type MouseEvent,
  type ReactNode,
  useId,
  useImperativeHandle,
  useRef,
} from "react";
import { useControllableState } from "@/components/butterui/hooks/use-controllable-state";
import { Panel } from "@/components/butterui/panel";
import { ChangelogButton } from "./changelog-button";
import { ChangelogContent } from "./changelog-content";
import { countNew } from "./changelog-new";
import type { ChangelogEntry, ChangelogStatus } from "./changelog-types";
import { useAutoOpen } from "./use-auto-open";

export { ChangelogDot, type ChangelogDotProps } from "./changelog-dot";
export { ChangelogTag, type ChangelogTagProps } from "./changelog-tag";
export type { ChangelogEntry, ChangelogStatus };

export type ChangelogWidgetOwnProps = {
  /** The entries, newest first. Your app owns this list. */
  entries: ChangelogEntry[];
  /** The `id` of the newest entry people have seen. Everything above it is new. Leave it out if they have seen none. */
  lastSeenId?: string;
  /** Called with the newest entry's `id` when people close the panel after seeing something new. Save it, and pass it back as `lastSeenId`. */
  onSeen?: (newestId: string) => void;
  /** Where loading the entries stands. Shows gray rows while pending, and a message when it failed. */
  status?: ChangelogStatus;
  /** Shows a Retry button when `status` is "error". */
  onRetry?: () => void;
  /** Where "See the full changelog" goes. Leave it out to hide the link. */
  changelogHref?: string;
  /** Called when people press a link. Call `event.preventDefault()` to use your own router in place of the link. */
  onLinkClick?: (href: string, event: MouseEvent<HTMLAnchorElement>) => void;
  /** Replaces the sparkle on the button. Any icon, or `null` for none. */
  icon?: ReactNode;
  /** Replaces the dot on the button. Use a `ChangelogDot`. Shows only while something is new. */
  dot?: ReactNode;
  /** Whether the panel is showing. Pass it to control the panel yourself. */
  open?: boolean;
  /** Whether the panel starts open, when you don't control it. */
  defaultOpen?: boolean;
  /** Called when the panel opens or closes. */
  onOpenChange?: (open: boolean) => void;
};

export type ChangelogWidgetProps = ChangelogWidgetOwnProps &
  Omit<ComponentPropsWithoutRef<"button">, keyof ChangelogWidgetOwnProps>;

/**
 * A "What's new" button with a dot while something is new, and a panel with the
 * latest entries. Other props go to the button. Its children replace "What's new".
 */
// `forwardRef` is needed for React 18, where `ref` is not a normal prop.
export const ChangelogWidget = forwardRef<
  HTMLButtonElement,
  ChangelogWidgetProps
>(function ChangelogWidget(
  {
    entries,
    lastSeenId,
    onSeen,
    status = "success",
    onRetry,
    changelogHref,
    onLinkClick,
    icon,
    dot,
    open,
    defaultOpen = false,
    onOpenChange,
    onClick,
    ...props
  },
  ref,
) {
  const button = useRef<HTMLButtonElement | null>(null);
  // The button is needed here and by the app, so the app's `ref` gets the same
  // element.
  useImperativeHandle<HTMLButtonElement | null, HTMLButtonElement | null>(
    ref,
    () => button.current,
    [],
  );
  const titleId = useId();
  const [isOpen, setOpen] = useControllableState(
    open,
    defaultOpen,
    onOpenChange,
  );
  const newCount = countNew(entries, lastSeenId);

  const bigNews = entries.slice(0, newCount).find(({ autoOpen }) => autoOpen);

  useAutoOpen({
    button,
    // While it loads, your app may not know yet what people have seen.
    newsId: status === "pending" ? undefined : bigNews?.id,
    isOpen,
    onOpen: () => setOpen(true),
  });

  // The panel can ask twice, such as Escape and then the browser itself.
  const close = () => {
    if (!isOpen) return;
    setOpen(false);
    const newest = entries[0];
    if (newCount > 0 && newest) onSeen?.(newest.id);
  };

  return (
    <>
      <ChangelogButton
        {...props}
        ref={button}
        newCount={newCount}
        icon={icon}
        dot={dot}
        aria-expanded={isOpen}
        onClick={(event) => {
          onClick?.(event);
          if (event.defaultPrevented) return;
          if (isOpen) close();
          else setOpen(true);
        }}
      />
      <AnimatePresence>
        {isOpen && (
          <Panel
            key="panel"
            fitContent
            button={button}
            labelledBy={titleId}
            onClose={close}
          >
            {(panelProps) => (
              <ChangelogContent
                {...panelProps}
                titleId={titleId}
                entries={entries}
                status={status}
                onRetry={onRetry}
                lastSeenId={lastSeenId}
                changelogHref={changelogHref}
                onLinkClick={onLinkClick}
                onClose={close}
              />
            )}
          </Panel>
        )}
      </AnimatePresence>
    </>
  );
});
