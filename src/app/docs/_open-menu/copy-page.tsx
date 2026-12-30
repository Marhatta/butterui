import { MarkdownCopyButton } from "fumadocs-ui/layouts/notebook/page";
import { OpenMenu } from "./open-menu";

/** Copies the page as Markdown. The arrow beside it opens the page elsewhere. */
export function CopyPage({ markdownUrl }: { markdownUrl: string }) {
  return (
    <div className="flex">
      <MarkdownCopyButton
        markdownUrl={markdownUrl}
        className="rounded-e-none"
      />
      <OpenMenu markdownUrl={markdownUrl} />
    </div>
  );
}
