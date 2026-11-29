import type { MetadataRoute } from "next";
import { neighborhoods, properties } from "@/lib/data";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/explore", "/neighborhoods", "/list-your-home", "/how-it-works", "/about", "/faq", "/contact", "/terms", "/privacy"];
  return [
    ...pages.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.6 })),
    ...neighborhoods.map((n) => ({ url: `${SITE_URL}/neighborhoods/${n.slug}`, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...properties.map((p) => ({ url: `${SITE_URL}/homes/${p.slug}`, changeFrequency: "daily" as const, priority: 0.8 })),
  ];
}
