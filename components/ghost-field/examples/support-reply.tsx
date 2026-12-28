"use client";

import { useState } from "react";
import { GhostField } from "@/components/ghost-field/ghost-field";

const REPLIES = [
  "Sorry about the delay. Your order left our warehouse this morning.",
  "Thanks for the photo. We'll send a new one today, free of charge.",
  "You can change your address under Settings, then Delivery.",
];

function complete(text: string) {
  if (!text) return undefined;
  return REPLIES.find((item) => item.startsWith(text));
}

/** A help desk reply box that learns when its suggestions aren't wanted. */
export default function GhostFieldSupportReply() {
  const [text, setText] = useState("Sorry");
  const [paused, setPaused] = useState(false);
  const [used, setUsed] = useState(0);

  return (
    <div className="grid w-full max-w-sm gap-2">
      <p className="rounded-(--butterui-radius) bg-butterui-raised p-3 text-butterui-foreground text-sm">
        Hi, my order was due on Monday. Where is it?
      </p>
      <GhostField
        multiline
        label="Reply"
        rows={3}
        maxLength={200}
        placeholder="Sorry, Thanks or You can…"
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          // A cleared box is a fresh start.
          if (event.target.value === "") setPaused(false);
        }}
        suggestion={paused ? undefined : complete(text)}
        // Once people know the key, they don't need to be told.
        hint={used === 0}
        onAccept={() => setUsed(used + 1)}
        onDismiss={() => setPaused(true)}
      />
      <p className="flex justify-between text-butterui-muted text-xs">
        <span>
          {paused ? "Suggestions off for this reply" : `${used} accepted`}
        </span>
        <span>{text.length} / 200</span>
      </p>
    </div>
  );
}
