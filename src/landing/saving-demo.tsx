"use client";

import { useState } from "react";
import {
  AsyncButton,
  type AsyncButtonStatus,
} from "@/components/async-button/async-button";
import { MockField } from "./mocks";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The real async button in a small form. The page plays the app's part. */
export function SavingDemo() {
  const [status, setStatus] = useState<AsyncButtonStatus>("idle");

  async function save() {
    setStatus("pending");
    await wait(1400);
    setStatus("success");
    await wait(1800);
    setStatus("idle");
  }

  return (
    <div className="w-full max-w-sm rounded-2xl bg-butterui-surface p-6 shadow-card">
      <div className="font-semibold">Profile</div>
      <div className="mt-1 mb-4 text-[13px] text-butterui-muted">
        Shown to your teammates.
      </div>
      <MockField value="Ada Lovelace" note="Edited" />
      <div className="mt-5 flex justify-end">
        <AsyncButton
          status={status}
          onClick={save}
          pendingLabel="Saving"
          successLabel="Saved"
        >
          Save changes
        </AsyncButton>
      </div>
    </div>
  );
}
