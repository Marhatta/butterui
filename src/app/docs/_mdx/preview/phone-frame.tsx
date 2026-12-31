import { BatteryFullIcon, SignalIcon, WifiIcon } from "lucide-react";

/**
 * A drawing of a phone, with the page at `url` live on its screen. The page
 * leaves the top 48px empty, for the clock.
 */
export function PhoneFrame({ url }: { url: string }) {
  return (
    // Lighter in dark mode, so its edge shows on a dark page.
    <div className="relative rounded-[3.25rem] bg-neutral-950 p-2.5 shadow-2xl ring-1 ring-butterui-muted/60 dark:bg-neutral-800">
      <SideButtons />
      <iframe
        src={url}
        title="The example on a phone"
        className="block h-180 w-90 rounded-[2.625rem] bg-butterui-background"
      />
      {/* Drawn over the screen, so the page moves under them. */}
      <StatusBar />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-5 mx-auto h-6.5 w-24 rounded-full bg-neutral-950"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-3.5 mx-auto h-1 w-28 rounded-full bg-butterui-foreground"
      />
    </div>
  );
}

/** The clock and icons at the top. */
function StatusBar() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-2.5 top-2.5 flex h-12 items-center justify-between px-7 pt-1 font-semibold text-butterui-foreground text-sm"
    >
      <span>9:41</span>
      <span className="flex items-center gap-1.5">
        <SignalIcon className="size-4" />
        <WifiIcon className="size-4" />
        <BatteryFullIcon className="size-5" />
      </span>
    </div>
  );
}

function SideButtons() {
  const button = "absolute w-0.75 bg-neutral-700";
  return (
    <div aria-hidden>
      <span className={`${button} top-28 -left-0.75 h-7 rounded-l-sm`} />
      <span className={`${button} top-42 -left-0.75 h-13 rounded-l-sm`} />
      <span className={`${button} top-58 -left-0.75 h-13 rounded-l-sm`} />
      <span className={`${button} top-46 -right-0.75 h-20 rounded-r-sm`} />
    </div>
  );
}
