import type { ReactNode } from "react";

export type NotificationMessageProps = {
  icon: ReactNode;
  title: string;
  detail: string;
  /** A button for the next step. */
  children?: ReactNode;
};

/** Fills the panel when there's no list to show: nothing new, or an error. */
export function NotificationMessage({
  icon,
  title,
  detail,
  children,
}: NotificationMessageProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-8 py-4 text-center">
      {/* `my-auto` centers it, and still scrolls to the top when there is little room. */}
      <div className="my-auto flex flex-col items-center gap-1">
        <span
          aria-hidden
          className="mb-3 flex size-12 items-center justify-center rounded-full bg-butterui-raised text-butterui-accent [&>svg]:size-5"
        >
          {icon}
        </span>
        <p className="font-medium text-sm">{title}</p>
        <p className="text-balance text-butterui-muted text-sm">{detail}</p>
        {children && <div className="mt-3">{children}</div>}
      </div>
    </div>
  );
}
