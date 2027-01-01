"use client";

import { useState } from "react";
import {
  FollowTail,
  FollowTailContent,
} from "@/components/follow-tail/follow-tail";
import { ExampleBox } from "./parts/example-box";

/** A line above the first new message. */
export default function FollowTailWithDivider() {
  const [count, setCount] = useState(12);
  const messages = Array.from({ length: count }, (_, index) => index + 1);

  return (
    <ExampleBox button="Add 8 messages" onPress={() => setCount(count + 8)}>
      <FollowTail
        aria-label="Messages"
        divider
        className="h-48 bg-butterui-surface"
      >
        <FollowTailContent className="flex flex-col gap-2 p-4">
          {messages.map((message) => (
            <p key={message}>Message {message}</p>
          ))}
        </FollowTailContent>
      </FollowTail>
    </ExampleBox>
  );
}
