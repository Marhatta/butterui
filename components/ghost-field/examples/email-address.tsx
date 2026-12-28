"use client";

import { useState } from "react";
import { GhostField } from "@/components/ghost-field/ghost-field";

const DOMAINS = ["gmail.com", "outlook.com", "icloud.com", "yahoo.com"];

/** Offers a well-known domain after the @. */
function complete(email: string) {
  const [name, domain] = email.split("@");
  if (!name || domain === undefined) return undefined;

  const match = DOMAINS.find((item) => item.startsWith(domain));
  return match && `${name}@${match}`;
}

/** The fewest props: a label, the text and a suggestion. */
export default function GhostFieldEmailAddress() {
  const [email, setEmail] = useState("ada@g");

  return (
    <div className="w-full max-w-xs">
      <GhostField
        label="Email"
        // Not `type="email"`, where browsers hide the caret from the page.
        inputMode="email"
        autoCapitalize="none"
        spellCheck={false}
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        suggestion={complete(email)}
      />
    </div>
  );
}
