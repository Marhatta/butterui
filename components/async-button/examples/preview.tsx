"use client";

import { useState } from "react";
import {
  AsyncButton,
  type AsyncButtonStatus,
} from "@/components/async-button/async-button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The live example at the top of the docs page. */
export default function AsyncButtonPreview() {
  const [status, setStatus] = useState<AsyncButtonStatus>("idle");

  // Your app runs the task and sets the status. Here the task is a short wait.
  async function save() {
    setStatus("pending");
    await wait(1500);
    setStatus("success");
    await wait(2000);
    setStatus("idle");
  }

  return (
    <AsyncButton status={status} onClick={save}>
      Save
    </AsyncButton>
  );
}
