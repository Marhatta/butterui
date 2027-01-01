import Link from "next/link";
import { source } from "@/lib/source";

/** Components people may want next. `names` are their folders, such as "dock". */
export function Related({ names }: { names: string[] }) {
  return (
    <section className="mt-6">
      <h2 id="related" className="scroll-m-28 font-semibold text-xl">
        Related components
      </h2>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2">
        {names.map((name) => {
          const page = source.getPage(["components", name]);
          if (!page) throw new Error(`There is no component called "${name}"`);
          return (
            <li key={name}>
              <Link
                href={page.url}
                className="block h-full rounded-xl border p-4 text-sm transition-colors hover:bg-fd-accent"
              >
                <span className="font-medium">{page.data.title}</span>
                <span className="mt-1 block text-fd-muted-foreground">
                  {page.data.description}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
