"use client";

import { type FormEvent, useState } from "react";
import {
  AsyncButton,
  type AsyncButtonStatus,
} from "@/components/async-button/async-button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function AsyncButtonForm() {
  const [status, setStatus] = useState<AsyncButtonStatus>("idle");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("pending");
    await wait(1500); // Send the form here.
    setStatus("success");
    await wait(2000);
    setStatus("idle");
  }

  return (
    <form onSubmit={onSubmit} className="flex items-center gap-2">
      <input
        name="email"
        type="email"
        required
        placeholder="you@example.com"
        aria-label="Email"
        className="h-9 rounded-(--butterui-radius) border border-butterui-muted/50 bg-butterui-surface px-3 text-sm"
      />
      <AsyncButton type="submit" status={status} successLabel="Subscribed">
        Subscribe
      </AsyncButton>
    </form>
  );
}
