"use client";

import { type ReactNode, useRef, useState } from "react";
import {
  AutosaveField,
  type AutosaveFieldProps,
  type AutosaveStatus,
} from "@/components/autosave-field/autosave-field";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const STATUSES = ["idle", "pending", "success", "error"] as const;

type Network = { fails: boolean; slow: boolean };

export default function AutosaveFieldDemo() {
  const [fails, setFails] = useState(false);
  const [slow, setSlow] = useState(false);
  const [dark, setDark] = useState(false);
  const network = { fails, slow };

  return (
    <div
      className={`${dark ? "dark " : ""}flex min-h-screen flex-col gap-10 bg-butterui-background p-6 text-butterui-foreground`}
    >
      <div className="flex flex-wrap gap-x-4">
        <Toggle label="Make it fail" checked={fails} onChange={setFails} />
        <Toggle label="Slow save (3s)" checked={slow} onChange={setSlow} />
        <Toggle label="Dark" checked={dark} onChange={setDark} />
      </div>

      <section className="flex max-w-sm flex-col gap-2">
        <h2 className="text-butterui-muted text-sm">Try it</h2>
        <Live network={network} label="Project name" />
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-butterui-muted text-sm">
          Variants. Each one saves for real, using the toggles above.
        </h2>
        <div className="grid max-w-4xl gap-x-8 gap-y-6 sm:grid-cols-2">
          <Variant note="Saves 300ms after you stop typing.">
            <Live network={network} label="Fast debounce" debounceMs={300} />
          </Variant>
          <Variant note="Saves 2s after you stop typing, or when you leave.">
            <Live network={network} label="Slow debounce" debounceMs={2000} />
          </Variant>
          <Variant note="multiline, grows with the text.">
            <Live
              network={network}
              label="Notes"
              multiline
              placeholder="Write a few lines…"
              className="field-sizing-content"
            />
          </Variant>
          <Variant note="Controlled. Your own value and onChange, and it still saves.">
            <Controlled network={network} />
          </Variant>
          <Variant note="With a hint of your own, kept next to the status.">
            <p id="slug-hint" className="sr-only">
              Letters, numbers and dashes.
            </p>
            <Live
              network={network}
              label="URL slug"
              aria-describedby="slug-hint"
              placeholder="my-project"
            />
          </Variant>
          <Variant note="Email type, inside a form, with autoComplete.">
            <form>
              <Live
                network={network}
                label="Email"
                type="email"
                name="email"
                autoComplete="email"
              />
            </form>
          </Variant>
          <Variant note="No onSave. It only shows the status passed in.">
            <AutosaveField
              label="Driven by your app"
              defaultValue="Type here"
              status="success"
            />
          </Variant>
        </div>
      </section>

      <section className="flex max-w-4xl flex-col gap-2">
        <h2 className="text-butterui-muted text-sm">Every status, fixed</h2>
        <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {STATUSES.map((name) => (
            <AutosaveField
              key={name}
              label={name}
              defaultValue="Butter"
              status={name}
              onSave={() => {}}
            />
          ))}
          <AutosaveField label="disabled" defaultValue="Butter" disabled />
        </div>
      </section>
    </div>
  );
}

/** A field whose save goes through the pretend network above. */
function Live({
  network,
  ...props
}: { network: Network } & AutosaveFieldProps) {
  const [status, setStatus] = useState<AutosaveStatus>("idle");
  const latest = useRef(0);

  async function save(_value: string) {
    // Only the newest save may set the status.
    const id = ++latest.current;
    setStatus("pending");
    await wait(network.slow ? 3000 : 900);
    if (id === latest.current) setStatus(network.fails ? "error" : "success");
  }

  return <AutosaveField {...props} status={status} onSave={save} />;
}

function Controlled({ network }: { network: Network }) {
  const [value, setValue] = useState("");
  return (
    <Live
      network={network}
      label="Code"
      value={value}
      onChange={(event) => setValue(event.target.value)}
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
