/**
 * Validates src/config/site.config.ts at build time and produces the
 * public data the page renders. Hidden items are stripped here so they
 * never reach visitors.
 */
import { siteConfig } from "@/config/site.config";
import { toPublicDonations } from "./donations/validate";
import type { SiteConfig, SiteData } from "./types";

/** Solana addresses are base58, 32–44 characters. */
const SOLANA_ADDRESS = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

function fail(field: string, message: string): never {
  throw new Error(`[site.config.ts] ${field}: ${message}`);
}

function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export function validateConfig(config: SiteConfig): void {
  if (config.url && (!isHttpsUrl(config.url) || /\/$/.test(config.url)))
    fail("url", 'must be like "https://yourdomain.org" (https, no trailing slash) or left empty');

  if (!isHttpsUrl(config.social.x.url)) fail("social.x.url", "must be an https:// link");

  const ca = config.contractAddress;
  if (ca.visible && !SOLANA_ADDRESS.test(ca.address.trim()))
    fail("contractAddress.address", "visible is true but the address is empty or not a valid Solana address");

  if (config.commitment.visible && !config.commitment.text.trim())
    fail("commitment.text", "visible is true but the text is empty");

  const ids = new Set<string>();
  for (const item of config.mission.items) {
    if (ids.has(item.id)) fail("mission.items", `duplicate id "${item.id}"`);
    ids.add(item.id);
  }
}

/** Removes everything that is not approved for publication. */
export function toPublicSite(config: SiteConfig): SiteData {
  validateConfig(config);
  const { donations, commitment, contractAddress, ...rest } = config;
  return {
    ...rest,
    // Validates the donations block too (throws → build fails, live site unchanged).
    donations: toPublicDonations(donations, { production: process.env.NODE_ENV === "production" }),
    commitment: commitment.visible ? { heading: commitment.heading, text: commitment.text } : null,
    contractAddress: contractAddress.visible
      ? { label: contractAddress.label, address: contractAddress.address.trim(), warning: contractAddress.warning }
      : null,
  };
}

export const site: SiteData = toPublicSite(siteConfig);

/**
 * Absolute site URL without trailing slash. Order: NEXT_PUBLIC_SITE_URL,
 * site.config.ts `url`, the Cloudflare Pages preview URL, then null.
 */
export function getSiteUrl(): string | null {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || siteConfig.url || process.env.CF_PAGES_URL || "";
  return raw ? raw.replace(/\/+$/, "") : null;
}
