"use client";

import { useState } from "react";
import {
  AsyncButton,
  type AsyncButtonStatus,
} from "@/components/async-button/async-button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** A follow button. Only children and status: the spinner and tick show alone. */
export default function AsyncButtonFollow() {
  const [status, setStatus] = useState<AsyncButtonStatus>("idle");
  const [following, setFollowing] = useState(false);

  async function toggle() {
    setStatus("pending");
    await wait(900); // Call your API here.
    setStatus("success");
    await wait(800);
    setFollowing(!following);
    setStatus("idle");
  }

  return (
    <div className="flex items-center gap-3">
      <span className="grid size-10 place-items-center rounded-full bg-butterui-raised font-medium text-sm">
        AK
      </span>
      <div className="mr-4 text-sm">
        <p className="font-medium">Ada Kim</p>
        <p className="text-butterui-muted">Designer</p>
      </div>
      <AsyncButton status={status} onClick={toggle}>
        {following ? "Following" : "Follow"}
      </AsyncButton>
    </div>
  );
}
