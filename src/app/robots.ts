import type { MetadataRoute } from "next";

export const dynamic = "force-static";

/**
 * Crawling stays allowed on purpose: X (Twitter) must be able to read the
 * page to build the link preview card. Search engines are kept out by the
 * `noindex` meta tag and the `X-Robots-Tag` header instead — a robots.txt
 * "Disallow" would hide that noindex from them.
 */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" } };
}
