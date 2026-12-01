import type { DonationsConfig, PublicDonations } from "./donations/types";

export type NavItem = { label: string; href: string };

/** Shape of src/config/site.config.ts — the single source of public information. */
export type SiteConfig = {
  name: string;
  /** Production domain with https://, e.g. "https://toysforkids.org". */
  url: string;
  description: string;
  nav: NavItem[];
  social: { x: { label: string; handle: string; url: string } };
  hero: { headline: string[]; description: string; label: string; cta: NavItem };
  /** Donation counter — amount.donated(). See DONATION_TRACKING.md. */
  donations: DonationsConfig;
  commitment: { visible: boolean; heading: string; text: string };
  contractAddress: {
    visible: boolean;
    label: string;
    address: string;
    warning: string;
  };
  mission: { heading: string; items: { id: string; title: string; text: string }[] };
  updates: { heading: string; intro: string; title: string; cta: string };
  footer: { closing: string; copyrightHolder: string; disclosure: string };
};

/**
 * What the page actually receives. Hidden (unapproved) items are removed
 * entirely, so they never reach the HTML or JavaScript sent to visitors.
 */
export type SiteData = Omit<SiteConfig, "donations" | "commitment" | "contractAddress"> & {
  /** null = counter hidden (not visible, no authorized source, or not configured). */
  donations: PublicDonations | null;
  commitment: { heading: string; text: string } | null;
  contractAddress: { label: string; address: string; warning: string } | null;
};
