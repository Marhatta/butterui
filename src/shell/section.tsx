import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import site from "@/shell/site.module.css";

type HeadProps = {
  id: string;
  title: ReactNode;
  /** A sentence or two beside the title. */
  children: ReactNode;
  /** Puts the text under the title: in a narrow column, or centered. */
  layout?: "stacked" | "centered";
};

/** A big serif title and a short text beside it. */
export function SectionHead({ id, title, children, layout }: HeadProps) {
  return (
    <div className={cn(site.secHead, layout && site[layout])}>
      <div>
        <h2 id={id} className="font-heading">
          {title}
        </h2>
      </div>
      <p>{children}</p>
    </div>
  );
}

/** A landing page section, named by the heading with id `labelledBy`. */
export function Section({
  labelledBy,
  className,
  children,
}: {
  labelledBy: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={labelledBy} className={cn(site.sec, className)}>
      {children}
    </section>
  );
}
