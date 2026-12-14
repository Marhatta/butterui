"use client";

import { type CSSProperties, useState } from "react";
import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";
import { MockButton, MockField, MockSegmented, MockToast } from "./mocks";
import { SectionHeading } from "./section-heading";
import {
  corners,
  type Mode,
  modeColors,
  modes,
  type Swatch,
  swatches,
  themeCss,
} from "./theme-options";
import { Accent, Dot } from "./type";

/** "Your brand, not ours": pick a colour, corners and mode, see it live. */
export function Theming() {
  const [swatch, setSwatch] = useState<Swatch>(swatches[0] ?? { name: "Gold" });
  const [radius, setRadius] = useState("0.5rem");
  const [mode, setMode] = useState<Mode>("Light");
  const css = themeCss(swatch, radius);

  // The same tokens the components read, set on the preview only.
  const colors = modeColors(swatch, mode);
  const previewStyle = {
    "--butterui-radius": radius,
    ...(colors && {
      "--butterui-primary": colors.fill,
      "--butterui-primary-foreground": colors.text,
      "--butterui-accent": colors.fill,
      "--butterui-accent-fill": colors.fill,
    }),
  } as CSSProperties;

  return (
    <section className="border-butterui-border border-t py-16 sm:py-28">
      <SectionHeading
        kicker="Make it yours"
        title={
          <>
            Your brand,
            <br />
            <Accent>not ours</Accent>
            <Dot />
          </>
        }
        lede="Every colour and corner comes from a few CSS tokens. Change them once and every part follows, in light and dark."
      />
      <div className="mt-10 grid gap-4.5 sm:mt-12 lg:grid-cols-[360px_1fr]">
        <div className="rounded-3xl min-w-0 bg-butterui-surface p-6 shadow-[0_0_0_1px_var(--butterui-border)] sm:p-7.5">
          <fieldset>
            <legend className="mb-2.5 font-mono text-butterui-muted text-xs uppercase tracking-[0.05em]">
              Colour
            </legend>
            <div className="flex gap-2.5">
              {swatches.map((option) => (
                <button
                  key={option.name}
                  type="button"
                  aria-label={option.name}
                  aria-pressed={option.name === swatch.name}
                  onClick={() => setSwatch(option)}
                  className={cn(
                    "size-7.5 rounded-full bg-butterui-primary outline-none focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:outline-offset-4",
                    option.name === swatch.name &&
                      "shadow-[0_0_0_2px_var(--butterui-surface),0_0_0_4px_var(--butterui-foreground)]",
                  )}
                  style={
                    option.light ? { background: option.light.fill } : undefined
                  }
                />
              ))}
            </div>
          </fieldset>
          <Choice
            legend="Corners"
            options={corners.map((corner) => corner.name)}
            value={corners.find((corner) => corner.radius === radius)?.name}
            onChange={(name) =>
              setRadius(
                corners.find((corner) => corner.name === name)?.radius ??
                  radius,
              )
            }
          />
          <Choice
            legend="Mode"
            options={[...modes]}
            value={mode}
            onChange={(next) => setMode(next as Mode)}
          />
          <pre className="dark mt-6.5 whitespace-pre-wrap break-all rounded-xl bg-butterui-background px-4.5 py-4 font-mono text-butterui-foreground text-xs leading-[1.8]">
            {css}
          </pre>
          <CopyButton
            text={css}
            label="Copy CSS"
            className="mt-4.5 border-butterui-foreground/15 border-b pb-0.5 text-[15px]"
          />
        </div>

        <div
          style={previewStyle}
          className={cn(
            "flex flex-col items-center justify-center rounded-3xl bg-butterui-raised text-butterui-foreground sm:p-15 p-4",
            // Colours and corners blend to the new theme instead of jumping.
            "transition-colors duration-300 motion-reduce:transition-none [&_*]:transition-[background-color,color,border-radius,box-shadow] [&_*]:duration-300 motion-reduce:[&_*]:transition-none",
            // Set both ways, so the preview ignores the theme of the page around it.
            mode === "Dark" ? "dark" : "light",
          )}
        >
          <div
            role="img"
            aria-label="Preview of an invite form in the chosen theme."
            className="flex flex-col items-center"
          >
            <div className="w-full max-w-[360px] rounded-xl bg-butterui-surface p-5.5 shadow-card sm:w-[360px]">
              <div className="font-semibold">Invite teammates</div>
              <div className="mt-1 mb-4 text-[13px] text-butterui-muted">
                They will get an email with a link.
              </div>
              <MockField value="ada@fieldwork.studio" note="Checked" done />
              <div className="mt-4.5 flex items-center justify-between">
                <MockSegmented options={["Member", "Admin"]} active="Admin" />
                <MockButton pending>Sending</MockButton>
              </div>
            </div>
            <MockToast className="mt-4.5">2 invites sent</MockToast>
          </div>
        </div>
      </div>
    </section>
  );
}

type ChoiceProps = {
  legend: string;
  options: string[];
  value?: string;
  onChange: (value: string) => void;
};

/** A small row of radio buttons drawn as a segmented switch. */
function Choice({ legend, options, value, onChange }: ChoiceProps) {
  return (
    <fieldset className="mt-5.5">
      <legend className="mb-2.5 font-mono text-butterui-muted text-xs uppercase tracking-[0.05em]">
        {legend}
      </legend>
      <div className="inline-flex rounded-[10px] bg-butterui-raised p-[3px] text-[13px]">
        {options.map((option) => (
          <label
            key={option}
            className={cn(
              "cursor-pointer rounded-lg px-3 py-1.5 text-butterui-muted has-focus-visible:outline-2 has-focus-visible:outline-butterui-ring",
              option === value &&
                "bg-butterui-surface text-butterui-foreground shadow-sm",
            )}
          >
            <input
              type="radio"
              name={legend}
              value={option}
              checked={option === value}
              onChange={() => onChange(option)}
              className="sr-only"
            />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
