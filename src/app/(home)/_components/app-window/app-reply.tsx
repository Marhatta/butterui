import { useState } from "react";
import { GhostField } from "@/components/ghost-field/ghost-field";

const REPLIES = [
  "Also add a test for prices without cents.",
  "Can you explain the fix in one line?",
  "Looks good, open a pull request.",
];

/** The first reply that starts with the text. */
function complete(text: string) {
  if (!text) return undefined;
  return REPLIES.find((reply) =>
    reply.toLowerCase().startsWith(text.toLowerCase()),
  );
}

/** The field under the run. It offers the rest of the sentence. */
export function AppReply() {
  const [reply, setReply] = useState("Also add a test");

  return (
    <GhostField
      label="Reply"
      value={reply}
      onChange={(event) => setReply(event.target.value)}
      suggestion={complete(reply)}
      placeholder="Also, Can or Looks…"
      autoComplete="off"
    />
  );
}
