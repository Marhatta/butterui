import { Bug, Lightbulb, Pencil } from "lucide-react";
import { GITHUB_URL } from "@/shell/links-data";

type HelpLinksProps = {
  /** The page's name. The bug report starts with it filled in. */
  title: string;
  /** The page's file in the repo, such as "components/dock/docs.mdx". */
  file: string;
};

/** Ways to help with a docs page, under "On this page". They open GitHub. */
export function HelpLinks({ title, file }: HelpLinksProps) {
  const newIssue = `${GITHUB_URL}/issues/new?template=`;
  const links = [
    {
      name: "Report a problem",
      Icon: Bug,
      href: `${newIssue}bug_report.yml&component=${encodeURIComponent(title)}`,
    },
    {
      name: "Suggest a component",
      Icon: Lightbulb,
      href: `${newIssue}component_request.yml`,
    },
    {
      name: "Edit this page",
      Icon: Pencil,
      href: `${GITHUB_URL}/edit/main/${file}`,
    },
  ];

  return (
    <ul className="mt-4 border-t py-3 text-fd-muted-foreground text-sm">
      {links.map(({ name, Icon, href }) => (
        <li key={name}>
          <a
            href={href}
            target="_blank"
            rel="noreferrer noopener"
            className="flex items-center gap-2 rounded-md py-1.5 transition-colors hover:text-fd-foreground focus-visible:outline-2 focus-visible:outline-butterui-ring"
          >
            <Icon aria-hidden="true" className="size-3.5" />
            {name}
          </a>
        </li>
      ))}
    </ul>
  );
}
