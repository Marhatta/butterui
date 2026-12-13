"use client";

import { Upload } from "lucide-react";
import { useState } from "react";
import { AsyncButton, type AsyncButtonStatus } from "./async-button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const STATUSES = ["idle", "pending", "success", "error"] as const;

export default function AsyncButtonDemo() {
  const [status, setStatus] = useState<AsyncButtonStatus>("idle");
  const [fails, setFails] = useState(false);
  const [dark, setDark] = useState(false);

  // This is the part your app writes: it runs the task and sets the status.
  async function save() {
    setStatus("pending");
    await wait(1500);
    setStatus(fails ? "error" : "success");

    if (fails) return;
    await wait(2000);
    setStatus("idle");
  }

  return (
    <div
      className={`${dark ? "dark " : ""}flex min-h-screen flex-col items-start gap-8 bg-butterui-background p-6 text-butterui-foreground`}
    >
      <div className="flex gap-4">
        <label className="flex min-h-11 items-center gap-2">
          <input
            type="checkbox"
            checked={fails}
            onChange={(event) => setFails(event.target.checked)}
          />
          Make it fail
        </label>
        <label className="flex min-h-11 items-center gap-2">
          <input
            type="checkbox"
            checked={dark}
            onChange={(event) => setDark(event.target.checked)}
          />
          Dark
        </label>
      </div>

      <section className="flex flex-col items-start gap-2">
        <h2 className="text-butterui-muted text-sm">Try it</h2>
        <AsyncButton status={status} onClick={save}>
          Save
        </AsyncButton>
      </section>

      <section className="flex flex-col items-start gap-2">
        <h2 className="text-butterui-muted text-sm">Every status</h2>
        <div className="flex flex-wrap gap-3">
          {STATUSES.map((name) => (
            <Example key={name} caption={name}>
              <AsyncButton status={name}>Save</AsyncButton>
            </Example>
          ))}
          <Example caption="your words">
            <AsyncButton status="success" successLabel="Saved">
              Save changes
            </AsyncButton>
          </Example>
          <Example caption="your icon">
            <AsyncButton>
              <Upload />
              Upload
            </AsyncButton>
          </Example>
          <Example caption="your color">
            <AsyncButton className="bg-butterui-foreground text-butterui-background">
              Save
            </AsyncButton>
          </Example>
          <Example caption="disabled">
            <AsyncButton disabled>Save</AsyncButton>
          </Example>
        </div>
        <p className="text-butterui-muted text-sm">
          Hover, press or Tab to the button under "Try it" to see those states.
        </p>
      </section>
    </div>
  );
}

function Example({
  caption,
  children,
}: {
  caption: string;
  children: React.ReactNode;
}) {
  return (
    <figure className="flex flex-col items-center gap-2">
      {children}
      <figcaption className="text-butterui-muted text-xs">{caption}</figcaption>
    </figure>
  );
}
