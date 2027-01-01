import Link from "next/link";
import {
  ACCESSIBILITY_URL,
  AI_DOCS_URL,
  CHANGELOG_URL,
  COMPONENTS_URL,
  CONTACT_EMAIL,
  DOCS_URL,
  GITHUB_URL,
  PRIVACY_URL,
  START_URL,
  THEMING_URL,
} from "@/lib/urls";
import { cn } from "@/lib/utils";
import { Logo } from "@/shell/logo";
import { MailLink } from "@/shell/mail-link";
import site from "@/shell/site.module.css";
import { FeedLink } from "./feed-link";

type FooterLink = {
  href: string;
  label: string;
};

const columns: { title: string; links: FooterLink[] }[] = [
  {
    title: "Product",
    links: [
      { href: COMPONENTS_URL, label: "Components" },
      { href: DOCS_URL, label: "Docs" },
      { href: CHANGELOG_URL, label: "Changelog" },
    ],
  },
  {
    title: "Guides",
    links: [
      { href: START_URL, label: "Installation" },
      { href: THEMING_URL, label: "Theming" },
      { href: ACCESSIBILITY_URL, label: "Accessibility" },
      { href: AI_DOCS_URL, label: "Use with AI" },
    ],
  },
  {
    title: "Project",
    links: [
      { href: GITHUB_URL, label: "GitHub" },
      { href: `${GITHUB_URL}/blob/main/CONTRIBUTING.md`, label: "Contribute" },
      { href: PRIVACY_URL, label: "Privacy" },
    ],
  },
];

const linkClass =
  "inline-block py-1.5 transition-colors hover:text-butterui-foreground";

export function SiteFooter({ className }: { className?: string }) {
  return (
    <footer
      className={cn(
        "border-butterui-border border-t pt-10 pb-8 text-butterui-muted text-sm sm:pt-16",
        className,
      )}
    >
      <div className={site.wrap}>
        <div className="grid gap-8 sm:gap-12 lg:grid-cols-[1fr_2fr]">
          <div>
            <Logo width={72} />
            <p className="mt-5 font-heading text-butterui-foreground text-xl">
              Small parts, finely made.
            </p>
            <p className="mt-2 max-w-[34ch] leading-relaxed">
              Make your React app feel finished.
            </p>
          </div>
          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-8 sm:grid-cols-3"
          >
            {columns.map((column) => (
              <div key={column.title}>
                <p className="mb-2 font-medium text-butterui-foreground">
                  {column.title}
                </p>
                <ul>
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className={linkClass}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                  {column.title === "Product" && (
                    <li>
                      <FeedLink className="py-1.5" />
                    </li>
                  )}
                  {column.title === "Project" && (
                    <li>
                      <MailLink email={CONTACT_EMAIL} className="py-1.5" />
                    </li>
                  )}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <p className="mt-8 border-butterui-border border-t pt-6 sm:mt-14">
          © 2026 ButterUI. Open source, MIT licensed.
        </p>
      </div>
    </footer>
  );
}
