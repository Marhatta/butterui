import { asMarkdown } from "fumadocs-core/server";
import { Listener } from "./listener";

/** Real components to use, with what a screen reader says under them. */
export function Listen() {
  // Nothing to try in the Markdown copy for AI tools.
  if (asMarkdown()) return "";
  return <Listener />;
}
