"use client";

import { useState } from "react";
import { GhostField } from "@/components/ghost-field/ghost-field";

const CITIES = ["Amsterdam", "Barcelona", "Berlin", "Lisbon", "London"];

/** The field keeps its own text here, and the form reads it by `name`. */
export default function GhostFieldForm() {
  const [suggestion, setSuggestion] = useState<string>();
  const [sent, setSent] = useState("");

  function suggest(text: string) {
    setSuggestion(
      text ? CITIES.find((item) => item.startsWith(text)) : undefined,
    );
  }

  return (
    <form
      className="grid w-full max-w-xs gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(String(new FormData(event.currentTarget).get("city")));
      }}
    >
      <GhostField
        label="City"
        name="city"
        placeholder="Amsterdam, Berlin, London…"
        autoComplete="off"
        onChange={(event) => suggest(event.target.value)}
        suggestion={suggestion}
      />
      <button
        type="submit"
        className="min-h-11 cursor-pointer rounded-(--butterui-radius) bg-butterui-primary px-4 font-medium text-butterui-primary-foreground text-sm focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:outline-offset-2"
      >
        Search
      </button>
      <p role="status" className="min-h-5 text-butterui-muted text-sm">
        {sent && `You searched for ${sent}.`}
      </p>
    </form>
  );
}
