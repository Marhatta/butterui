"use client";

import { useState } from "react";
import {
  FollowTail,
  FollowTailContent,
} from "@/components/follow-tail/follow-tail";
import { ExampleBox } from "./parts/example-box";

/** Every fourth line is an error. The pill says so, and goes there first. */
export default function FollowTailImportantRows() {
  const [count, setCount] = useState(11);
  const lines = Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    failed: index > 10 && index % 4 === 0,
  }));

  return (
    <ExampleBox button="Add 4 lines" onPress={() => setCount(count + 4)}>
      <FollowTail aria-label="Job log" className="h-48 bg-butterui-surface">
        <FollowTailContent className="flex flex-col gap-2 p-4">
          {lines.map(({ id, failed }) => (
            <p
              key={id}
              data-important={failed ? "error" : undefined}
              className={failed ? "text-butterui-danger" : undefined}
            >
              {failed ? `File ${id} failed` : `File ${id} copied`}
            </p>
          ))}
        </FollowTailContent>
      </FollowTail>
    </ExampleBox>
  );
}
