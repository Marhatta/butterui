"use client";

import { useState } from "react";
import { catalog, categories, type Entry } from "./catalog";
import { Tile } from "./tile";

/**
 * With fewer components than this, a search box and group headings are only
 * clutter. From here on both appear by themselves.
 */
const MANY = 8;

const grid = "grid gap-4 md:grid-cols-2 lg:grid-cols-3";

/** Every component, in one grid, or grouped by kind once there are many. */
export function Gallery({ entries = catalog }: { entries?: Entry[] }) {
  const [query, setQuery] = useState("");
  const many = entries.length >= MANY;
  const found = entries.filter((entry) =>
    entry.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <>
      {many && (
        <div className="mb-8">
          <input
            type="search"
            aria-label="Search components"
            placeholder="Search components"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-11 w-full max-w-sm rounded-xl border border-butterui-muted bg-butterui-surface px-4 outline-none focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:outline-offset-2"
          />
          <p role="status" className="sr-only">
            {query && `${found.length} found`}
          </p>
        </div>
      )}
      {found.length === 0 && (
        <p className="text-butterui-muted">No component has that name.</p>
      )}
      {many ? (
        <div className="grid gap-10">
          {categories.map((category) => {
            const group = found.filter((entry) => entry.category === category);
            if (group.length === 0) return null;
            return (
              <section key={category} aria-labelledby={`group-${category}`}>
                <h2
                  id={`group-${category}`}
                  className="mb-3 font-medium text-butterui-muted text-sm"
                >
                  {category}
                </h2>
                <ul className={grid}>
                  {group.map((entry) => (
                    <Tile key={entry.name} heading="h3" {...entry} />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      ) : (
        <ul className={grid}>
          {found.map((entry) => (
            <Tile key={entry.name} heading="h2" {...entry} />
          ))}
        </ul>
      )}
      {/* At the end and quiet, so it is never mistaken for one you can use. */}
      <p className="mt-10 text-center text-butterui-muted text-sm">
        Coming next: File dropzone. Drop files and see each one finish.
      </p>
    </>
  );
}
