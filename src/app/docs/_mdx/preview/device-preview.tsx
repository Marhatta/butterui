"use client";

import { MonitorIcon, SmartphoneIcon } from "lucide-react";
import { type ReactNode, useState } from "react";
import { cn } from "@/lib/utils";
import { PhoneFrame } from "./phone-frame";

const devices = [
  { name: "Desktop", Icon: MonitorIcon },
  { name: "Phone", Icon: SmartphoneIcon },
] as const;

/**
 * An example with a switch between Desktop and Phone. Phone shows the page at
 * `phoneUrl` in a frame of its own (an iframe), because a component that checks
 * the width of the screen would not notice a narrow box.
 */
export function DevicePreview({
  phoneUrl,
  phoneNote,
  round,
  children,
}: {
  phoneUrl: string;
  /** What the frame can't show, such as a swipe. */
  phoneNote?: string;
  /** Goes up when people start the example over. */
  round: number;
  children: ReactNode;
}) {
  const [device, setDevice] =
    useState<(typeof devices)[number]["name"]>("Desktop");

  return (
    <div className="flex w-full flex-col items-center gap-6">
      {/* On a phone the example already is the phone version. */}
      <fieldset
        aria-label="Preview size"
        className="flex gap-1 self-end rounded-full border border-butterui-border bg-butterui-surface p-1 max-sm:hidden"
      >
        {devices.map(({ name, Icon }) => (
          <button
            key={name}
            type="button"
            aria-pressed={device === name}
            onClick={() => setDevice(name)}
            className={cn(
              "flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 font-medium text-xs focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:outline-offset-2",
              device === name
                ? "bg-butterui-foreground text-butterui-background"
                : "text-butterui-muted hover:text-butterui-foreground",
            )}
          >
            <Icon aria-hidden className="size-3.5" />
            {name}
          </button>
        ))}
      </fieldset>
      {device === "Desktop" ? (
        <div className="flex w-full justify-center">{children}</div>
      ) : (
        <>
          <PhoneFrame key={round} url={phoneUrl} />
          {phoneNote && (
            <p className="text-balance text-center text-butterui-muted text-sm">
              {phoneNote}
            </p>
          )}
        </>
      )}
    </div>
  );
}
