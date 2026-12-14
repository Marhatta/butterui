import type { ReactNode } from "react";

/** The stressed word in a heading: soft italic Fraunces. */
export function Accent({ children }: { children: ReactNode }) {
  return <em className="font-display-wonk">{children}</em>;
}

/** The gold full stop that ends a heading, like the dot in the logo. */
export function Dot() {
  return <span className="text-butterui-accent-fill">.</span>;
}
