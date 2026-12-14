import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/** Tells search engines what they may visit. Next serves this as /robots.txt. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
