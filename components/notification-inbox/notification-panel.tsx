"use client";

import { type RefObject, useRef } from "react";
import { Panel, type PanelProps } from "@/components/butterui/panel";
import { moveBetweenRows } from "./notification-focus";
import { useKeepFocus } from "./use-keep-focus";

export type NotificationPanelProps = Pick<
  PanelProps,
  "labelledBy" | "onClose" | "children"
> & {
  bell: RefObject<HTMLElement | null>;
};

/** The window the list sits in, with the inbox's own rules for the keyboard. */
export function NotificationPanel({ bell, ...props }: NotificationPanelProps) {
  const panel = useRef<HTMLDivElement>(null);
  const onFocus = useKeepFocus(panel);

  return (
    <Panel
      {...props}
      button={bell}
      panelRef={panel}
      onFocus={onFocus}
      onKeyDown={moveBetweenRows}
    />
  );
}
