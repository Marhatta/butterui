"use client";

import { type FormEvent, useState } from "react";
import {
  AsyncButton,
  type AsyncButtonStatus,
} from "@/components/async-button/async-button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** A checkout. Every label is set, and every second payment is declined. */
export default function AsyncButtonCheckout() {
  const [status, setStatus] = useState<AsyncButtonStatus>("idle");
  const [tries, setTries] = useState(0);

  async function pay(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("pending");
    await wait(1600); // Charge the card here.
    setTries(tries + 1);
    if (tries % 2 === 1) {
      setStatus("error");
      return;
    }
    setStatus("success");
    await wait(2000); // Only so you can try the example again.
    setStatus("idle");
  }

  return (
    <form
      onSubmit={pay}
      className="flex w-full max-w-xs flex-col gap-3 rounded-xl border border-butterui-border bg-butterui-surface p-4"
    >
      <div className="flex justify-between text-sm">
        <span className="text-butterui-muted">Pro plan, yearly</span>
        <span className="font-medium">$49.00</span>
      </div>
      <AsyncButton
        type="submit"
        status={status}
        pendingLabel="Paying…"
        successLabel="Paid"
        errorLabel="Card declined. Try again"
        className="w-full"
      >
        Pay $49.00
      </AsyncButton>
    </form>
  );
}
