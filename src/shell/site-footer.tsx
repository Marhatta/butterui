import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  AI_DOCS_URL,
  CHANGELOG_URL,
  COMPONENTS_URL,
  CONTACT_EMAIL,
  DOCS_URL,
  GITHUB_URL,
  PRIVACY_URL,
  START_URL,
  THEMING_URL,
} from "@/shell/links-data";
import { Logo } from "@/shell/logo";
import { MailLink } from "@/shell/mail-link";
import site from "@/shell/site.module.css";
import { FeedLink } from "./feed-link";

type FooterLink = {
  href: string;
  label: string;
  /** A plain file, not a page, so it needs a normal link. */
  file?: boolean;
};

const columns: { title: string; links: FooterLink[] }[] = [
  {
    title: "Product",
    links: [
      { href: DOCS_URL, label: "Docs" },
      { href: COMPONENTS_URL, label: "Components" },
      { href: CHANGELOG_URL, label: "Changelog" },
    ],
  },
  {
    title: "Get started",
    links: [
      { href: START_URL, label: "Installation" },
      { href: THEMING_URL, label: "Theming" },
      { href: AI_DOCS_URL, label: "Use with AI" },
    ],
  },
  {
    title: "More",
    links: [
      { href: "/llms.txt", label: "llms.txt", file: true },
      { href: PRIVACY_URL, label: "Privacy" },
      { href: GITHUB_URL, label: "GitHub" },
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
        <div className="grid gap-8 sm:gap-12 md:grid-cols-[2fr_3fr]">
          <div>
            <Logo width={72} />
            <p className="mt-5 font-heading text-butterui-foreground text-xl">
              Small parts, finely made.
            </p>
            <p className="mt-2 max-w-[34ch] leading-relaxed">
              Complete React components you copy into your app and own.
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
                      {link.file ? (
                        <a href={link.href} className={linkClass}>
                          {link.label}
                        </a>
                      ) : (
                        <Link href={link.href} className={linkClass}>
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                  {column.title === "More" && (
                    <li>
                      <FeedLink className="py-1.5" />
                    </li>
                  )}
                  {column.title === "More" && (
                    <li>
                      <MailLink email={CONTACT_EMAIL} className="py-1.5" />
                    </li>
                  )}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <p className="mt-8 border-butterui-border border-t pt-6 text-center sm:mt-14">
          © 2026 ButterUI. Open source, MIT licensed.
        </p>
      </div>
    </footer>
  );
}
