import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Image routes render on first request; crawlers get the pages that use them instead.
      disallow: ["/api/", "/media", "/plate/", "/vault"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
