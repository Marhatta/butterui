import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

/*
 * Still pictures of components, used as illustrations on the landing page.
 * They are spans, not real controls, so they never land in the tab order.
 * Wrap a group of them in an element with role="img" and an aria-label.
 */

export function MockSpinner({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "size-3.5 animate-spin rounded-full border-2 border-current/20 border-t-current motion-reduce:animate-none",
        className,
      )}
    />
  );
}

type MockButtonProps = {
  children: ReactNode;
  pending?: boolean;
  error?: boolean;
  className?: string;
};

export function MockButton({
  children,
  pending,
  error,
  className,
}: MockButtonProps) {
  return (
    <span
      className={cn(
        "inline-flex h-9 items-center justify-center gap-2 whitespace-nowrap rounded-(--butterui-radius) px-3.5 font-medium font-sans text-sm leading-none tracking-normal",
        error
          ? "bg-[color-mix(in_oklab,var(--butterui-danger)_12%,var(--butterui-surface))] text-butterui-danger"
          : "bg-butterui-primary text-butterui-primary-foreground",
        className,
      )}
    >
      {pending && <MockSpinner />}
      {children}
    </span>
  );
}

/** A toast with an Undo action and the countdown line along the bottom. */
export function MockToast({
  children,
  countdown,
  className,
}: {
  children: ReactNode;
  /** Runs the countdown line down over this many ms. Without it, it stays still. */
  countdown?: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative inline-flex items-center gap-6 overflow-hidden whitespace-nowrap rounded-xl bg-butterui-surface py-3 pr-3.5 pl-4 font-sans text-butterui-foreground text-sm tracking-normal shadow-card",
        className,
      )}
    >
      {children}
      <span className="font-medium text-butterui-accent">Undo</span>
      <span
        className={cn(
          "absolute bottom-0 left-0 h-0.5 origin-left bg-butterui-accent-fill",
          countdown ? "butterui-countdown-line w-full" : "w-[58%]",
        )}
        style={
          countdown
            ? ({ "--countdown": `${countdown}ms` } as CSSProperties)
            : undefined
        }
      />
    </span>
  );
}

export function MockOtp({
  digits,
  error,
  className,
}: {
  digits: string[];
  error?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex gap-2 tracking-normal", className)}>
      {digits.map((digit, index) => (
        <span
          // The digits never reorder, so the position is a stable key.
          // biome-ignore lint/suspicious/noArrayIndexKey: see above.
          key={index}
          className={cn(
            "grid h-12 w-10 place-items-center rounded-[9px] bg-butterui-surface font-medium font-mono text-xl shadow-[0_0_0_1px_var(--butterui-border)]",
            digit === "" && "shadow-[0_0_0_2px_var(--butterui-accent-fill)]",
            error &&
              "text-butterui-danger shadow-[0_0_0_1.5px_color-mix(in_oklab,var(--butterui-danger)_55%,transparent)]",
          )}
        >
          {digit}
        </span>
      ))}
    </span>
  );
}

export function MockProgress({
  value,
  className,
  barClassName,
}: {
  value: number;
  className?: string;
  barClassName?: string;
}) {
  return (
    <span
      className={cn(
        "block h-1 overflow-hidden rounded-full bg-butterui-raised",
        className,
      )}
    >
      <span
        className={cn("block h-full bg-butterui-accent-fill", barClassName)}
        style={{ width: `${value}%` }}
      />
    </span>
  );
}

/** A text field with a small save note on the right. */
export function MockField({
  value,
  note,
  done,
}: {
  value: string;
  note: string;
  done?: boolean;
}) {
  return (
    <span className="flex h-9 items-center justify-between rounded-(--butterui-radius) bg-butterui-surface px-3 text-sm shadow-[0_0_0_1px_var(--butterui-border)]">
      {value}
      <span className="flex items-center gap-1.5 text-butterui-muted text-xs">
        {done && (
          <span className="size-1.5 rounded-full bg-butterui-accent-fill" />
        )}
        {note}
      </span>
    </span>
  );
}

/** A two or three way switch, like Monthly / Yearly. */
export function MockSegmented({
  options,
  active,
}: {
  options: string[];
  active: string;
}) {
  return (
    <span className="inline-flex rounded-full bg-butterui-raised p-[3px] text-[13px]">
      {options.map((option) => (
        <span
          key={option}
          className={cn(
            "rounded-full px-3 py-1.5 text-butterui-muted",
            option === active &&
              "bg-butterui-surface text-butterui-foreground shadow-sm",
          )}
        >
          {option}
        </span>
      ))}
    </span>
  );
}

/** A keyboard key. */
export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="rounded-md bg-butterui-surface px-2 py-1 font-mono text-xs shadow-[0_0_0_1px_var(--butterui-border),0_2px_0_var(--butterui-border)]">
      {children}
    </kbd>
  );
}
