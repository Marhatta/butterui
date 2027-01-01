"use client";

import { type ReactNode, useSyncExternalStore } from "react";

const noChanges = () => () => {};
const readTheme = () => new URLSearchParams(location.search).get("theme") ?? "";

/** Shows the page in the colors the docs ask for, with ?theme=dark or ?theme=light. */
export function PreviewTheme({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore(noChanges, readTheme, () => "");
  return <div className={theme}>{children}</div>;
}
