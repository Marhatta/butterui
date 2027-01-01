"use client";

import { type ReactNode, useState } from "react";
import {
  type ChangelogEntry,
  type ChangelogStatus,
  ChangelogWidget,
} from "@/components/changelog-widget/changelog-widget";

// Drawn here, so this file works on its own.
const picture = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="#f6e3b0"/><circle cx="160" cy="90" r="46" fill="#e6ad14"/></svg>',
)}`;

const many: ChangelogEntry[] = Array.from({ length: 14 }, (_, index) => ({
  id: `release-${14 - index}`,
  date: `2026-12-${String(28 - index * 2).padStart(2, "0")}`,
  title: `Release ${14 - index}`,
  body:
    index % 3 === 0
      ? "A longer note about what changed, why it changed, and what people can do now that they could not do before."
      : "A short note.",
  image:
    index % 4 === 0
      ? { src: picture, alt: "A gold circle on a light background." }
      : undefined,
  tag: ["Feature", "Improved", "Fixed", undefined][index % 4],
  href: index % 2 === 0 ? `#release-${14 - index}` : undefined,
}));

const LISTS: Record<string, ChangelogEntry[]> = {
  many,
  "two, no links": many
    .slice(0, 2)
    .map((entry) => ({ ...entry, image: undefined, href: undefined })),
  "a picture that fails": many
    .slice(0, 1)
    .map((entry) => ({ ...entry, image: { src: "/none.png", alt: "Gone." } })),
  "very long words": many.slice(0, 2).map((entry) => ({
    ...entry,
    title: `${"Donaudampfschifffahrt".repeat(5)} and more`,
  })),
  empty: [],
};

const STATUSES: ChangelogStatus[] = ["success", "pending", "error"];

/** Every state, with the button in each corner of the screen. */
export default function ChangelogDemo() {
  const [list, setList] = useState("many");
  const [lastSeenId, setLastSeenId] = useState<string | undefined>(
    "release-11",
  );
  const [status, setStatus] = useState<ChangelogStatus>("success");
  const [dark, setDark] = useState(false);
  const [rtl, setRtl] = useState(false);

  const widget = (
    <ChangelogWidget
      entries={LISTS[list] ?? []}
      status={status}
      onRetry={() => setStatus("success")}
      lastSeenId={lastSeenId}
      onSeen={setLastSeenId}
      changelogHref="#changelog"
    />
  );

  return (
    <div
      dir={rtl ? "rtl" : "ltr"}
      className={`${dark ? "dark " : ""}flex min-h-screen flex-col justify-between gap-6 bg-butterui-background p-4 text-butterui-foreground`}
    >
      <div className="flex justify-between">
        {widget}
        {widget}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <label className="flex min-h-11 items-center gap-2">
          Entries
          <select
            value={list}
            onChange={(event) => setList(event.target.value)}
            className="min-h-11 bg-butterui-surface px-2 pointer-coarse:text-base"
          >
            {Object.keys(LISTS).map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label className="flex min-h-11 items-center gap-2">
          Status
          <select
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as ChangelogStatus)
            }
            className="min-h-11 bg-butterui-surface px-2 pointer-coarse:text-base"
          >
            {STATUSES.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <Toggle label="Dark" checked={dark} onChange={setDark} />
        <Toggle label="Right to left" checked={rtl} onChange={setRtl} />
        <Press onClick={() => setLastSeenId("release-11")}>Three are new</Press>
        <Press onClick={() => setLastSeenId(undefined)}>All are new</Press>
      </div>
      <div className="flex justify-between">
        {widget}
        {widget}
      </div>
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex min-h-11 items-center gap-2">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 accent-butterui-accent"
      />
      {label}
    </label>
  );
}

function Press({
  onClick,
  children,
}: {
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-11 cursor-pointer rounded-lg border border-butterui-border bg-butterui-surface px-4 font-medium hover:bg-butterui-raised focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:outline-offset-2"
    >
      {children}
    </button>
  );
}
