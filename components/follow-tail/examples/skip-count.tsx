"use client";

import { useState } from "react";
import {
  FollowTail,
  FollowTailContent,
} from "@/components/follow-tail/follow-tail";
import { ExampleBox } from "./parts/example-box";

/** Each day is a date and two messages. Only the messages count. */
export default function FollowTailSkipCount() {
  const [count, setCount] = useState(5);
  const rows = Array.from({ length: count }, (_, index) => index + 1).flatMap(
    (day) => [
      { id: `${day}`, text: `Day ${day}`, isDate: true },
      { id: `${day}a`, text: "Good morning!", isDate: false },
      { id: `${day}b`, text: "Morning. Coffee?", isDate: false },
    ],
  );

  return (
    <ExampleBox button="Add a day" onPress={() => setCount(count + 1)}>
      <FollowTail aria-label="Team chat" className="h-48 bg-butterui-surface">
        <FollowTailContent className="flex flex-col gap-2 p-4">
          {rows.map(({ id, text, isDate }) =>
            isDate ? (
              <p
                key={id}
                data-skip-count
                className="text-center text-butterui-muted text-xs"
              >
                {text}
              </p>
            ) : (
              <p key={id}>{text}</p>
            ),
          )}
        </FollowTailContent>
      </FollowTail>
    </ExampleBox>
  );
}
