"use client";

import { useState } from "react";
import {
  AsyncButton,
  type AsyncButtonStatus,
} from "@/components/async-button/async-button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * A danger zone. The button stays blocked with `aria-disabled` until the name
 * is typed, so keyboard users can still reach it and hear why.
 */
export default function AsyncButtonDeleteProject() {
  const [status, setStatus] = useState<AsyncButtonStatus>("idle");
  const [typed, setTyped] = useState("");
  const ready = typed === "my-app";

  async function remove() {
    setStatus("pending");
    await wait(1500); // Delete it here.
    setStatus("success");
    await wait(2000); // Only so you can try the example again.
    setTyped("");
    setStatus("idle");
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-2 rounded-xl border border-butterui-danger/40 p-4">
      <label id="confirm-hint" htmlFor="confirm-name" className="text-sm">
        Type <strong>my-app</strong> to delete this project.
      </label>
      <input
        id="confirm-name"
        value={typed}
        onChange={(event) => setTyped(event.target.value)}
        className="h-9 rounded-(--butterui-radius) border border-butterui-muted/50 bg-butterui-surface px-3 text-sm"
      />
      <AsyncButton
        status={status}
        onClick={remove}
        aria-disabled={!ready}
        aria-describedby="confirm-hint"
        pendingLabel="Deleting…"
        successLabel="Deleted"
        className="self-start"
      >
        Delete project
      </AsyncButton>
    </div>
  );
}
