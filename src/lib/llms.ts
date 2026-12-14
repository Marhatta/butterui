import { llms } from "fumadocs-core/source";
import { readSource } from "./read-source";
import { source } from "./source";

/** Replaces each `<Tag path="..." ...>` in a page with the file as a code block. */
async function inlineFiles(text: string) {
  const tag =
    /<(ComponentSource|ComponentPreview)\s+path="([^"]+)"[^>]*?(\/>|>[\s\S]*?<\/ComponentPreview>)/g;
  let out = text;

  for (const match of text.matchAll(tag)) {
    const { code, lang, name } = await readSource(match[2] ?? "");
    out = out.replace(
      match[0],
      `\`\`\`${lang} title="${name}"\n${code}\n\`\`\``,
    );
  }

  return out;
}

/**
 * The docs as Markdown for AI tools: /llms.txt, /llms-full.txt and a .md
 * version of every page. Code that the HTML page loads from files is written
 * out in full, so an AI tool gets everything it needs to add a component.
 */
export const docsLlms = llms(source, {
  async renderPage(page) {
    const raw = await page.data.getText("raw");
    const body = raw
      .replace(/^---[\s\S]*?---\n/, "")
      .replace(/^import .*\n/gm, "")
      // AI tools read the manual steps, so the "With AI" tab is left out.
      .replace(/<Tab value="With AI">[\s\S]*?<\/Tab>\n/g, "")
      .replace(/^<\/?(Steps?|Tabs?)( [^>]*)?>\n/gm, "")
      // Fumadocs components with no Markdown form become plain Markdown.
      .replace(
        /<Callout[^>]*title="([^"]*)"[^>]*>\s*([\s\S]*?)\s*<\/Callout>/g,
        "> **$1**\n> $2",
      )
      .replace(
        /<Card title="([^"]*)" href="([^"]*)">\s*([\s\S]*?)\s*<\/Card>/g,
        "- [$1]($2): $3",
      )
      .replace(/^ +- \[/gm, "- [")
      .replace(/<Accordion title="([^"]*)">/g, "### $1")
      .replace(/^<\/?(Accordions?|Cards)( [^>]*)?>\n/gm, "")
      .replace(/<Files>[\s\S]*?<\/Files>\n*/g, "")
      .replace(/^<\/Accordion>\n/gm, "")
      // Links point at the Markdown version of each page.
      .replace(/\]\((\/docs[^)#]*)/g, "]($1.md");

    const when = [
      page.data.useWhen && `Use it when: ${page.data.useWhen}`,
      page.data.avoidWhen && `Avoid it when: ${page.data.avoidWhen}`,
    ].filter(Boolean);

    return [
      `# ${page.data.title}`,
      page.data.description && `> ${page.data.description}`,
      when.join("\n"),
      (await inlineFiles(body)).trim(),
    ]
      .filter(Boolean)
      .join("\n\n");
  },
});
