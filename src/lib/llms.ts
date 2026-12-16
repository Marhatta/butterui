import { llms } from "fumadocs-core/source";
import { source } from "./source";

/**
 * The docs as Markdown for AI tools: /llms.txt, /llms-full.txt and a .md
 * version of every page.
 *
 * Fumadocs makes the Markdown of each page for us (turned on in source.ts).
 * Components stay as written, such as <Tabs>, unless they choose their own
 * Markdown form with `asMarkdown()`. ComponentPreview and ComponentSource do:
 * they write out the full code, so an AI tool gets everything it needs.
 */
export const docsLlms = llms(source, {
  async renderPage(page) {
    return [
      `# ${page.data.title}`,
      page.data.description && `> ${page.data.description}`,
      page.data.useWhen && `Use it when: ${page.data.useWhen}`,
      page.data.avoidWhen && `Avoid it when: ${page.data.avoidWhen}`,
      // Line marks are for the website only.
      (await page.data.getText("processed"))
        .replace(/ ?\/\/ \[!code highlight\]/g, "")
        .trim(),
    ]
      .filter(Boolean)
      .join("\n\n");
  },
});
