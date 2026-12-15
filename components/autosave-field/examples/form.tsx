"use client";

import { useState } from "react";
import {
  AutosaveField,
  type AutosaveStatus,
} from "@/components/autosave-field/autosave-field";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Each field saves on its own. The form still works as a normal form. */
export default function AutosaveFieldForm() {
  const [statuses, setStatuses] = useState<Record<string, AutosaveStatus>>({});

  function saver(name: string) {
    return async (_value: string) => {
      setStatuses((all) => ({ ...all, [name]: "pending" }));
      await wait(800); // Save `{ [name]: value }` here.
      setStatuses((all) => ({ ...all, [name]: "success" }));
    };
  }

  return (
    <form className="grid w-full max-w-xs gap-4">
      <AutosaveField
        label="First name"
        name="first"
        autoComplete="given-name"
        status={statuses.first}
        onSave={saver("first")}
      />
      <AutosaveField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        status={statuses.email}
        onSave={saver("email")}
      />
    </form>
  );
}
