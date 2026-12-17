import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import { GITHUB_URL } from "@/shell/links-data";

/**
 * Structured data (JSON-LD): a short description of the site in a format
 * search engines read directly. It states only facts that are true today.
 */
const data = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  inLanguage: "en",
  sameAs: [GITHUB_URL],
};

export function JsonLd() {
  return (
    <script
      type="application/ld+json"
      // Our own constant data. "<" is escaped so it can never close the tag.
      // biome-ignore lint/security/noDangerouslySetInnerHtml: see above
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
