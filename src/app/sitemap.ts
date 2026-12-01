// OBSOLETE — this file is no longer used (the site is noindex, no sitemap).
// It is safe to delete src/app/sitemap.ts and the src/data folder.
import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [];
}
