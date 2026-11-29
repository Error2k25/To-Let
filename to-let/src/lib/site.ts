// Set NEXT_PUBLIC_SITE_URL in production so sitemaps and share images use the real domain.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
