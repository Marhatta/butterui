import { PlusIcon, ReceiptTextIcon } from "lucide-react";
import type { ReactNode } from "react";

/** The soft gold background that all three pictures share. */
function Scene({ children }: { children: ReactNode }) {
  return (
    <div
      aria-hidden="true"
      className="grid h-44 place-items-center bg-butterui-accent-fill/20 px-6"
    >
      {children}
    </div>
  );
}

const PAPER =
  "rounded-lg border border-butterui-border bg-butterui-surface shadow-md";

/** The two new things, small and side by side. */
export function BothPicture() {
  return (
    <Scene>
      <div className="flex items-center gap-4">
        <div className={`${PAPER} grid h-24 w-28 -rotate-3 content-center p-3`}>
          <Bars />
        </div>
        <PlusIcon className="size-5 text-butterui-accent" />
        <div
          className={`${PAPER} grid h-24 w-28 rotate-3 place-items-center p-3`}
        >
          <Friends />
        </div>
      </div>
    </Scene>
  );
}

/** One dinner, paid by three. */
export function SharePicture() {
  return (
    <Scene>
      <div className="w-full max-w-60">
        <p className={`${PAPER} flex items-center gap-2 px-3 py-2.5 text-sm`}>
          <ReceiptTextIcon className="size-4 text-butterui-muted" />
          Dinner
          <span className="ms-auto font-semibold">$84</span>
        </p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {["You", "Ana", "Leo"].map((name) => (
            <p key={name} className={`${PAPER} py-2 text-center text-xs`}>
              <span className="text-butterui-muted">{name}</span>
              <span className="block font-semibold text-sm">$28</span>
            </p>
          ))}
        </div>
      </div>
    </Scene>
  );
}

/** The month as bars. */
export function GroupsPicture() {
  return (
    <Scene>
      <div className={`${PAPER} w-full max-w-60 p-4`}>
        <p className="mb-3 font-semibold text-sm">January</p>
        <Bars />
      </div>
    </Scene>
  );
}

function Bars() {
  return (
    <div className="grid gap-2">
      {["w-full", "w-2/3", "w-2/5"].map((width) => (
        <div
          key={width}
          className={`h-2.5 rounded-full bg-butterui-accent-fill ${width}`}
        />
      ))}
    </div>
  );
}

function Friends() {
  return (
    <div className="flex -space-x-2 rtl:space-x-reverse">
      {["Y", "A", "L"].map((letter) => (
        <span
          key={letter}
          className="grid size-8 place-items-center rounded-full bg-butterui-primary font-semibold text-butterui-primary-foreground text-xs ring-2 ring-butterui-surface"
        >
          {letter}
        </span>
      ))}
    </div>
  );
}
