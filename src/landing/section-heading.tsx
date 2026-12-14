import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** The small uppercase label above a section title. */
export function Kicker({ children }: { children: ReactNode }) {
  return (
    <p className="font-medium font-mono text-butterui-accent text-xs uppercase tracking-[0.04em]">
      {children}
    </p>
  );
}

type SectionHeadingProps = {
  kicker: string;
  title: ReactNode;
  /** One or two sentences beside the title on wide screens. */
  lede?: ReactNode;
  id?: string;
  className?: string;
};

/** Kicker, big serif title and a short lede. Used by most sections. */
export function SectionHeading({
  kicker,
  title,
  lede,
  id,
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-16",
        className,
      )}
    >
      <div>
        <Kicker>{kicker}</Kicker>
        <h2
          id={id}
          className="mt-3.5 font-display-soft text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[0.95] tracking-[-0.035em]"
        >
          {title}
        </h2>
      </div>
      {lede && (
        <p className="max-w-md text-base text-butterui-muted leading-relaxed">
          {lede}
        </p>
      )}
    </div>
  );
}
