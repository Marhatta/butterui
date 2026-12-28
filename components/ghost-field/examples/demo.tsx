"use client";

import { type ChangeEvent, type ReactNode, useState } from "react";
import {
  GhostField,
  type GhostFieldProps,
  GhostHint,
} from "@/components/ghost-field/ghost-field";

type FieldChange = ChangeEvent<HTMLInputElement | HTMLTextAreaElement>;

const SENTENCE = "Butter makes everything better, and toast makes butter warm.";

/** Every kind of field, all completing the same sentence. */
export default function GhostFieldDemo() {
  const [dark, setDark] = useState(false);
  const [rtl, setRtl] = useState(false);
  const [log, setLog] = useState("Nothing yet");

  const shared = {
    onAccept: (text: string) => setLog(`Accepted "${text}"`),
    onDismiss: (text: string) => setLog(`Dismissed "${text}"`),
  };

  return (
    <div
      dir={rtl ? "rtl" : "ltr"}
      className={`${dark ? "dark " : ""}flex min-h-screen flex-col gap-6 bg-butterui-background p-6 text-butterui-foreground`}
    >
      <div className="flex flex-wrap gap-x-4">
        <Toggle label="Dark" checked={dark} onChange={setDark} />
        <Toggle label="Right to left" checked={rtl} onChange={setRtl} />
      </div>
      <p className="text-butterui-muted text-sm">
        Click after the text to see the rest of the sentence, then press Tab. To
        try again, clear the field. Last event: {log}
      </p>

      <div className="grid max-w-4xl gap-x-8 gap-y-6 sm:grid-cols-2">
        <Variant note="Controlled.">
          <Live {...shared} label="Input" placeholder="Butter…" />
        </Variant>
        <Variant note="Your own font, size and padding. The faint text follows.">
          <Live
            {...shared}
            label="Styled"
            className="h-14 px-6 font-mono text-lg tracking-wide"
          />
        </Variant>
        <Variant note="Fills up fast, so it scrolls sideways.">
          <Live {...shared} label="Narrow" className="w-40" />
        </Variant>
        <Variant note="Email type. The browser hides the caret, so nothing is offered.">
          <Live {...shared} label="Email type" type="email" />
        </Variant>
        <Variant note="multiline. Wraps, scrolls and can be resized.">
          <Live {...shared} multiline label="Textarea" rows={3} />
        </Variant>
        <Variant note="Grows with its text, and makes room for the suggestion.">
          <Live
            {...shared}
            multiline
            label="Growing"
            className="field-sizing-content min-h-9 max-w-52"
          />
        </Variant>
        <Variant note="A fixed box scrolls to show the suggestion.">
          <Live
            {...shared}
            multiline
            label="Small box"
            className="h-14 min-h-0 max-w-52"
          />
        </Variant>
        <Variant note="Your own hint, restyled.">
          <Live
            {...shared}
            label="Own hint"
            hint={<GhostHint className="rounded-full">→</GhostHint>}
          />
        </Variant>
        <Variant note="No hint.">
          <Live {...shared} label="No hint" hint={false} />
        </Variant>
        <Variant note="Stops at 20 letters.">
          <Live {...shared} label="maxLength" maxLength={20} />
        </Variant>
        <Variant note="Read-only and disabled fields never show a suggestion.">
          <GhostField
            label="Read-only"
            value="Butter"
            suggestion="Butter knife"
            readOnly
          />
        </Variant>
        <Variant note="Disabled.">
          <GhostField
            label="Disabled"
            value="Butter"
            suggestion="Butter knife"
            disabled
          />
        </Variant>
      </div>
    </div>
  );
}

function Live(props: GhostFieldProps) {
  const [text, setText] = useState("Butter makes");

  return (
    <GhostField
      {...props}
      value={text}
      onChange={(event: FieldChange) => setText(event.target.value)}
      suggestion={SENTENCE}
    />
  );
}

function Variant({ note, children }: { note: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      {children}
      <p className="text-butterui-muted text-xs">{note}</p>
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex min-h-11 items-center gap-2">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      {label}
    </label>
  );
}
