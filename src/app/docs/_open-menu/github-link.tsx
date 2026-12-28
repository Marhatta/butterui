import { buttonVariants } from "fumadocs-ui/components/ui/button";
import { cn } from "@/lib/utils";
import { GitHubIcon } from "@/shell/github-icon";

/** Opens a docs page's code on GitHub. On phones it shows only the logo. */
export function GitHubLink({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      className={cn(
        buttonVariants({ variant: "secondary", size: "sm" }),
        "gap-2",
      )}
    >
      <GitHubIcon className="size-3.5" />
      <span className="max-sm:sr-only">GitHub</span>
    </a>
  );
}
