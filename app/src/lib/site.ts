/**
 * The site's public address, for the few files that must spell it out in full.
 * Vercel names the production domain; NEXT_PUBLIC_SITE_URL overrides it, say
 * for a custom domain.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
).replace(/\/+$/, "");
