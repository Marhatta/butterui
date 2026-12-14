import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { MockField } from "./mocks";
import {
  LivePrice,
  LiveSaveButton,
  LiveSaveNote,
  LiveToast,
  LiveUpload,
} from "./scene-live";

const sideItems = ["Home", "Projects", "Members", "Settings", "Billing"];

/** Margin notes that point at the parts of the app. Only on wide screens. */
const notes = [
  { text: "Saves as you type.", side: "left", top: 134, line: 250 },
  { text: "Undo, for a few seconds.", side: "left", top: 478, line: 250 },
  { text: "Uploads you can follow.", side: "right", top: 42, line: 60 },
  { text: "Prices that roll, not jump.", side: "right", top: 326, line: 60 },
] as const;

/**
 * A made-up settings screen built from ButterUI parts, with handwritten-style
 * notes around it. It is a picture, so screen readers get one description.
 */
export function AppScene() {
  return (
    <div
      role="img"
      aria-label="A workspace settings screen that saves as you type, shows an upload in progress, and offers Undo after a member is removed."
      className="relative mx-auto mt-20 max-w-[940px] text-left sm:mt-24"
    >
      <div className="relative grid pb-20 md:h-[560px] md:pb-0 overflow-hidden rounded-[18px] bg-butterui-surface shadow-[0_0_0_1px_var(--butterui-border),0_40px_90px_color-mix(in_oklab,var(--butterui-foreground)_14%,transparent)] md:grid-cols-[210px_1fr]">
        <div className="hidden border-butterui-border border-r bg-butterui-background px-3.5 py-5 text-[13px] text-butterui-muted md:block">
          <div className="mb-5 flex items-center gap-2 font-medium text-butterui-foreground">
            <span className="size-5 rounded-md bg-butterui-foreground" />
            Fieldwork
          </div>
          {sideItems.map((item) => (
            <div
              key={item}
              className={cn(
                "rounded-md px-2.5 py-1.5",
                item === "Settings" &&
                  "bg-butterui-surface text-butterui-foreground shadow-[0_0_0_1px_var(--butterui-border)]",
              )}
            >
              {item}
            </div>
          ))}
        </div>

        <div className="px-6 pt-8 pb-24 sm:px-11 md:pb-8">
          <div className="font-semibold text-xl">Workspace settings</div>
          <div className="mt-1 text-[13px] text-butterui-muted">
            Changes save on their own.
          </div>
          <div className="mt-7 grid gap-x-7 gap-y-5 sm:grid-cols-2">
            <Labelled label="Workspace name">
              <MockField value="Fieldwork Studio" note="Saved" done />
            </Labelled>
            <Labelled label="Support email">
              <span className="flex h-9 items-center justify-between rounded-(--butterui-radius) bg-butterui-surface px-3 text-sm shadow-[0_0_0_1px_var(--butterui-border)]">
                help@fieldwork.studio
                <LiveSaveNote />
              </span>
            </Labelled>
            <Labelled label="Logo" wide>
              <div className="flex h-21 items-center gap-3.5 rounded-xl border-[1.5px] border-butterui-accent/45 border-dashed bg-butterui-accent-fill/5 px-4 text-[13px] text-butterui-muted">
                <span className="size-11 rounded-full bg-butterui-raised" />
                Drop an image here, or browse. PNG or SVG.
              </div>
            </Labelled>
            <Labelled label="Plan" wide>
              <LivePrice />
            </Labelled>
          </div>
        </div>

        <LiveSaveButton className="absolute right-11 bottom-7.5" />
        <LiveToast className="absolute bottom-7.5 left-[254px] hidden md:block" />
        <LiveUpload className="absolute top-8.5 right-11 hidden w-60 rounded-xl bg-butterui-surface px-3.5 py-3 text-[13px] shadow-card lg:block" />
      </div>

      {notes.map((note) => (
        <Note key={note.text} {...note} />
      ))}
    </div>
  );
}

function Labelled({
  label,
  wide,
  children,
}: {
  label: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={cn(wide && "sm:col-span-2")}>
      <div className="mb-1.5 text-butterui-muted text-xs">{label}</div>
      {children}
    </div>
  );
}

function Note({ text, side, top, line }: (typeof notes)[number]) {
  const left = side === "left";
  return (
    <div
      className={cn(
        "absolute hidden w-[150px] font-display-soft font-display-wonk text-[21px] leading-tight min-[1340px]:block",
        left ? "-left-[185px] text-right" : "-right-[185px]",
      )}
      style={{ top }}
    >
      {text}
      <span
        className={cn(
          "absolute top-3 h-px bg-butterui-foreground/35",
          left ? "left-[160px]" : "right-[160px]",
        )}
        style={{ width: line }}
      />
    </div>
  );
}
