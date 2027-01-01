import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PreviewTheme } from "./_theme";

// These pages only show inside the docs, so search engines skip them.
export const metadata: Metadata = { robots: { index: false } };

/** The screen of a phone. `pt-12` leaves room for the clock, which the frame draws. */
export default function PreviewLayout({ children }: { children: ReactNode }) {
  return (
    <PreviewTheme>
      <div className="flex h-dvh flex-col pt-12 bg-butterui-background text-butterui-foreground">
        {children}
      </div>
    </PreviewTheme>
  );
}
