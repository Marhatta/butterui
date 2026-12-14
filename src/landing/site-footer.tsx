import Link from "next/link";
import { COMPONENTS_URL, DOCS_URL, GITHUB_URL } from "./links-data";
import { Logo } from "./logo";

const columns = [
  {
    title: "Library",
    links: [
      { href: DOCS_URL, label: "Get started" },
      { href: COMPONENTS_URL, label: "Components" },
      { href: "/docs/theming", label: "Theming" },
    ],
  },
  {
    title: "Project",
    links: [
      { href: GITHUB_URL, label: "GitHub" },
      {
        href: `${GITHUB_URL}/blob/main/CONTRIBUTING.md`,
        label: "Contributing",
      },
      { href: `${GITHUB_URL}/blob/main/LICENSE`, label: "License" },
    ],
  },
  {
    title: "For AI tools",
    links: [
      { href: "/llms.txt", label: "llms.txt" },
      { href: "/llms-full.txt", label: "llms-full.txt" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-butterui-border border-t text-sm">
      <div className="grid gap-10 pt-14 pb-10 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr] lg:gap-6">
        <div>
          <Logo width={92} />
          <p className="mt-4 max-w-[280px] text-butterui-muted leading-normal">
            Animated, accessible React components for real products.
          </p>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="mb-3.5 font-medium font-mono text-butterui-muted text-xs uppercase tracking-[0.05em]">
              {column.title}
            </h2>
            <ul className="space-y-2.25">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="hover:text-butterui-accent">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <p className="pb-9 text-[13px] text-butterui-muted">MIT licensed.</p>
    </footer>
  );
}
