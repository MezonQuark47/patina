import type { MetadataRoute } from "next";

import { getCollections } from "@/chain/server";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

const PAGES = ["", "/market", "/collections", "/drops", "/exhibitions", "/activity"];

/** The fixed pages and every collection the market knows; pieces are reached from their collections. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const collections = await getCollections().catch(() => []);
  return [
    ...PAGES.map((path) => ({ url: `${SITE_URL}${path}`, changeFrequency: "hourly" as const, priority: path ? 0.8 : 1 })),
    ...collections.map((c) => ({ url: `${SITE_URL}/collection/${c.address}`, changeFrequency: "hourly" as const, priority: 0.6 })),
  ];
}
