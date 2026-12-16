"use client";

import { useState } from "react";
import {
  AsyncButton,
  type AsyncButtonStatus,
} from "@/components/async-button/async-button";

/**
 * Copying a link takes a few milliseconds. The button skips the spinner for
 * work that fast, so people only see "Copied".
 */
export default function AsyncButtonCopyLink() {
  const [status, setStatus] = useState<AsyncButtonStatus>("idle");

  async function copy() {
    setStatus("pending");
    try {
      await navigator.clipboard.writeText("https://example.com/invite/7f3k");
      setStatus("success");
    } catch {
      setStatus("error");
    }
    setTimeout(() => setStatus("idle"), 1500);
  }

  return (
    <div className="flex w-full max-w-sm items-center gap-2">
      <input
        readOnly
        aria-label="Invite link"
        value="https://example.com/invite/7f3k"
        className="h-9 min-w-0 flex-1 rounded-(--butterui-radius) border border-butterui-muted/50 bg-butterui-surface px-3 text-sm"
      />
      <AsyncButton status={status} onClick={copy} successLabel="Copied">
        Copy link
      </AsyncButton>
    </div>
  );
}
