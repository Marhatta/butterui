import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import Link from "next/link";
import { notFound } from "next/navigation";

/**
 * Development-only list of every component with a lab page. A component shows
 * up here once it has `examples/demo.tsx` and a page at `/lab/<name>`.
 */
export default function LabPage() {
  if (process.env.NODE_ENV === "production") notFound();

  const folder = path.join(process.cwd(), "components");
  const names = readdirSync(folder).filter((name) =>
    existsSync(path.join(folder, name, "examples", "demo.tsx")),
  );

  return (
    <main className="min-h-screen bg-butterui-background p-6 text-butterui-foreground">
      <h1 className="font-medium text-lg">Lab</h1>
      <p className="mt-1 text-butterui-muted text-sm">
        Every state of every component.
      </p>
      <ul className="mt-6 grid max-w-sm gap-1">
        {names.map((name) => (
          <li key={name}>
            <Link
              href={`/lab/${name}`}
              className="flex min-h-11 items-center rounded-(--butterui-radius) px-3 hover:bg-butterui-raised focus-visible:outline-2 focus-visible:outline-butterui-ring"
            >
              {toTitle(name)}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}

/** "async-button" becomes "Async button". */
function toTitle(name: string) {
  const words = name.replaceAll("-", " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}
