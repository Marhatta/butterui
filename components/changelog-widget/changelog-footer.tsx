import type { MouseEvent } from "react";
import { ChangelogLink } from "./changelog-link";

export type ChangelogFooterProps = {
  href: string;
  onLinkClick?: (href: string, event: MouseEvent<HTMLAnchorElement>) => void;
  onClose: () => void;
};

/** The link to the page with every entry. */
export function ChangelogFooter({
  href,
  onLinkClick,
  onClose,
}: ChangelogFooterProps) {
  return (
    // `empty:hidden`: the link is left out if its address isn't safe.
    <div className="flex shrink-0 empty:hidden border-butterui-border border-t px-4 py-3">
      <ChangelogLink href={href} onLinkClick={onLinkClick} onClose={onClose}>
        See the full changelog<span aria-hidden> →</span>
      </ChangelogLink>
    </div>
  );
}
