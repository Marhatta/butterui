import { ThemeSwitch } from "fumadocs-ui/layouts/shared/slots/theme-switch";
import Link from "next/link";
import { COMPONENTS_URL, DOCS_URL, GITHUB_URL } from "./links-data";
import { Logo } from "./logo";

const navLinks = [
  { href: DOCS_URL, label: "Docs" },
  { href: COMPONENTS_URL, label: "Components" },
  { href: GITHUB_URL, label: "GitHub" },
];

export function SiteHeader() {
  return (
    <header className="flex h-20 items-center justify-between">
      <Link href="/" aria-label="ButterUI home">
        <Logo width={92} animated />
      </Link>
      <div className="flex items-center gap-4 sm:gap-8">
        <nav aria-label="Main">
          <ul className="flex gap-5 text-[15px] text-butterui-muted sm:gap-8">
            {navLinks.map((link) => (
              <li
                key={link.label}
                className={
                  link.label === "Components" ? "hidden sm:block" : undefined
                }
              >
                <Link
                  href={link.href}
                  className="transition-colors hover:text-butterui-foreground"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {/* The same light and dark switch as the docs, so the choice carries over. */}
        <ThemeSwitch />
      </div>
    </header>
  );
}
