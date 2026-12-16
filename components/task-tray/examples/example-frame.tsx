import type { ReactNode } from "react";

/** Buttons to start the pretend work, a note, then the tray. Examples only. */
export function ExampleFrame({
  controls,
  note,
  children,
}: {
  controls: ReactNode;
  note?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex flex-wrap gap-2">{controls}</div>
      {note && <p className="text-butterui-muted text-xs">{note}</p>}
      {children}
    </div>
  );
}

export function DemoButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-11 cursor-pointer rounded-(--butterui-radius) border border-butterui-border px-4 text-sm focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:outline-offset-2"
    >
      {children}
    </button>
  );
}
