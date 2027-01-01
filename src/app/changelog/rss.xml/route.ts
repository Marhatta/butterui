import { entries } from "@/app/changelog/_entries";
import { SITE_NAME, SITE_URL } from "@/lib/site";

// Built once with the site: the list only changes when the code does.
export const dynamic = "force-static";

const escapeXml = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

/** The changelog as an RSS feed, at /changelog/rss.xml. */
export function GET() {
  const items = entries.map((entry) => {
    const link = `${SITE_URL}${entry.href ?? `/changelog#${entry.id}`}`;
    return `<item>
<title>${escapeXml(entry.title)}</title>
<link>${link}</link>
<guid isPermaLink="false">${link}#${entry.date}</guid>
<pubDate>${new Date(entry.date).toUTCString()}</pubDate>
<description>${escapeXml(entry.body)}</description>
</item>`;
  });

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
<channel>
<title>${SITE_NAME} changelog</title>
<link>${SITE_URL}/changelog</link>
<description>New components and changes.</description>
${items.join("\n")}
</channel>
</rss>
`,
    { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } },
  );
}
