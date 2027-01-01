import { flattenTree } from "fumadocs-core/page-tree";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { source } from "@/lib/source";

/** A link to the docs page an entry is about: its icon, name and description. */
export function PageRow({ href }: { href: string }) {
  const page = flattenTree(source.getPageTree().children).find(
    (item) => item.url === href,
  );
  if (!page) throw new Error(`There is no docs page at ${href}`);

  return (
    <Link
      href={href}
      className="group mt-3 flex items-center gap-3 rounded-xl border border-butterui-border p-3 text-sm transition-colors hover:bg-butterui-background"
    >
      <span
        aria-hidden="true"
        className="grid size-10 shrink-0 place-items-center rounded-lg bg-butterui-background text-butterui-foreground [&_svg]:size-4"
      >
        {page.icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium text-butterui-foreground">
          {source.getPageByHref(href)?.page.data.title}
        </span>
        <span className="block">{page.description}</span>
      </span>
      <ArrowRight
        aria-hidden="true"
        className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
      />
    </Link>
  );
}
