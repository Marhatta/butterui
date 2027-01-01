"use client";

import { SearchIcon, XIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { catalog, categories, type Entry } from "../catalog";
import { search as rank, termsOf } from "../search/search";
import { Tile } from "./tile";

type Filter = "All" | (typeof categories)[number];

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:outline-offset-2";

/** Every component, live, with a filter by kind and a search by name. */
export function Gallery({ entries = catalog }: { entries?: Entry[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("All");
  const search = useRef<HTMLInputElement>(null);

  // `/components#forms` opens with that filter on. The docs link to these.
  useEffect(() => {
    function readHash() {
      const hash = window.location.hash.slice(1);
      const match = categories.find((name) => name.toLowerCase() === hash);
      setFilter(match ?? "All");
    }
    readHash();
    window.addEventListener("hashchange", readHash);
    return () => window.removeEventListener("hashchange", readHash);
  }, []);

  // Press "/" anywhere to jump to the search box, unless you are typing.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target;
      const typing =
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
      if (event.key !== "/" || typing || event.metaKey || event.ctrlKey) return;
      event.preventDefault();
      search.current?.focus();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Keeps the address the same as the filter, so a reload or a shared link fits.
  function choose(next: Filter) {
    setFilter(next);
    const hash = next === "All" ? "" : `#${next.toLowerCase()}`;
    window.history.replaceState(null, "", window.location.pathname + hash);
  }

  const terms = termsOf(query);
  // The chip narrows by kind. The search then keeps the best matches first.
  const found = rank(
    entries.filter((entry) => filter === "All" || entry.category === filter),
    query,
  );
  const clear = () => {
    setQuery("");
    choose("All");
  };
  const chips: { label: Filter; count: number }[] = [
    { label: "All", count: entries.length },
    ...categories
      .map((label) => ({
        label,
        count: entries.filter((entry) => entry.category === label).length,
      }))
      .filter((chip) => chip.count > 0),
  ];

  return (
    <>
      <div className="sticky top-14 z-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 bg-butterui-background/90 py-3 backdrop-blur">
        {/* Pulled left, so the first word lines up with the title. */}
        <div className="-ml-2 flex flex-wrap sm:-ml-3 sm:gap-1">
          {chips.map(({ label, count }) => (
            <button
              key={label}
              type="button"
              aria-pressed={filter === label}
              onClick={() => choose(label)}
              className={cn(
                "min-h-9 rounded-full px-2 text-sm sm:px-3 transition-colors",
                focusRing,
                filter === label
                  ? "bg-butterui-raised font-medium text-butterui-foreground"
                  : "text-butterui-muted hover:text-butterui-foreground",
              )}
            >
              {label}{" "}
              {/* No room for the numbers on a phone. Screen readers still get them. */}
              <span className="text-butterui-muted text-xs max-sm:sr-only">
                {count}
              </span>
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <SearchIcon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-butterui-muted"
          />
          <input
            ref={search}
            type="search"
            aria-label="Search components"
            placeholder="Search components"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              // Escape clears the text first, then leaves the box.
              if (event.key !== "Escape") return;
              if (query) setQuery("");
              else event.currentTarget.blur();
            }}
            className={cn(
              "h-9 w-full [&::-webkit-search-cancel-button]:hidden rounded-full border border-butterui-border bg-butterui-surface pr-9 pl-9 text-sm outline-none",
              focusRing,
            )}
          />
          {query ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setQuery("");
                search.current?.focus();
              }}
              className={cn(
                "absolute top-1/2 right-2 grid size-6 -translate-y-1/2 place-items-center rounded-full text-butterui-muted after:absolute after:top-1/2 after:left-1/2 after:size-11 after:-translate-1/2 hover:text-butterui-foreground",
                focusRing,
              )}
            >
              <XIcon aria-hidden="true" className="size-3.5" />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rounded border border-butterui-border px-1.5 text-butterui-muted text-xs">
              /
            </kbd>
          )}
        </div>
        <p role="status" className="sr-only">
          {(query || filter !== "All") && `${found.length} found`}
        </p>
      </div>

      {found.length === 0 ? (
        <div className="mt-10 grid justify-items-center gap-3 text-center">
          <p className="text-butterui-muted">No component matches that.</p>
          <button
            type="button"
            onClick={clear}
            className={cn(
              "min-h-9 rounded-full border border-butterui-border px-4 text-sm hover:border-butterui-muted",
              focusRing,
            )}
          >
            Show all components
          </button>
        </div>
      ) : (
        <ul className="mt-8 grid gap-x-8 gap-y-12 md:grid-cols-2 lg:gap-y-16 xl:grid-cols-3">
          {found.map((entry) => (
            <Tile key={entry.name} terms={terms} {...entry} />
          ))}
        </ul>
      )}
    </>
  );
}
