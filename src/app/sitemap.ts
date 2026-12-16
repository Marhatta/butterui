import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { source } from "@/lib/source";

/**
 * The list of pages for search engines. Next serves this as /sitemap.xml.
 * Docs pages come from the docs source, so a new component page is added
 * without touching this file.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL },
    { url: `${SITE_URL}/components` },
    { url: `${SITE_URL}/changelog` },
    { url: `${SITE_URL}/privacy` },
    ...source.getPages().map((page) => ({ url: `${SITE_URL}${page.url}` })),
  ];
}
