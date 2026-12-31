import { ChevronDown, File, Folder } from "lucide-react";
import type { CSSProperties } from "react";
import registry from "../../../../../components/shared/registry.json";

// The files the setup command adds, read from the list it uses itself.
const added =
  registry.items
    .find(({ name }) => name === "setup")
    ?.files.map(({ target }) => target) ?? [];

const [ours, other] = [
  added.filter((file) => file.startsWith("components/")),
  added.filter((file) => !file.startsWith("components/")),
];

/** A usual project, with the new files in their places. */
const FILES = [
  "app/layout.tsx",
  "app/page.tsx",
  ...ours,
  "components/header.tsx",
  ...other,
  "package.json",
];

/** New when everything in it, or the file itself, was added. */
const isNew = (path: string) =>
  FILES.filter((file) => file === path || file.startsWith(`${path}/`)).every(
    (file) => added.includes(file),
  );

type Row = { path: string; name: string; depth: number; folder: boolean };

/** The folders and files of a project, in the order an editor lists them. */
function rows(files: string[]): Row[] {
  const seen = new Set<string>();
  return files.flatMap((file) =>
    file.split("/").flatMap((name, depth, parts) => {
      const path = parts.slice(0, depth + 1).join("/");
      if (seen.has(path)) return [];
      seen.add(path);
      return { path, name, depth, folder: depth < parts.length - 1 };
    }),
  );
}

/** A project in an editor. The new files are marked, the way editors do it. */
export function ProjectFolder() {
  return (
    <>
      <p>your-app</p>
      <ul>
        {rows(FILES).map((row, index) => (
          <li
            key={row.path}
            data-new={isNew(row.path) || undefined}
            style={{ "--depth": row.depth, "--row": index } as CSSProperties}
          >
            {row.folder ? (
              <>
                <ChevronDown aria-hidden="true" />
                <Folder aria-hidden="true" />
              </>
            ) : (
              <File aria-hidden="true" />
            )}
            {row.name}
            {isNew(row.path) && <span>New</span>}
          </li>
        ))}
      </ul>
    </>
  );
}
