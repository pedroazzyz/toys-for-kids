/**
 * ============================================================
 *  TOYS FOR KIDS — PUBLIC INFORMATION (single source of truth)
 * ============================================================
 *
 * Everything visitors see is edited here. You don't need to touch
 * any component or style. After editing:
 *   1. save this file
 *   2. commit and push to GitHub (branch "main")
 *   3. Cloudflare Pages rebuilds and publishes automatically
 *
 * RULES
 * - Only publish verified, authorized information.
 * - Items with `visible: false` are NOT included in the site at all
 *   (not in the HTML, not in the JavaScript). Switch to `true` only
 *   after a responsible adult has verified and approved them.
 * - The build checks this file. If something is malformed (bad date,
 *   negative amount, invalid contract address…) the build stops and
 *   the live site stays as it was.
 */
import type { SiteConfig } from "@/lib/types";

export const siteConfig = {
  name: "Toys for Kids",

  // Your own domain, with https:// and no trailing slash.
  // Used for social previews on X. Example: "https://toysforkids.org"
  url: "",

  description:
    "We're here to make Christmas a little better for children and families in need. A Solana-based charity initiative.",

  nav: [
    { label: "Home", href: "#top" },
    { label: "Our Mission", href: "#mission" },
    { label: "Updates", href: "#updates" },
  ],

  social: {
    x: { label: "X", handle: "@TFKcharity", url: "https://x.com/TFKcharity" },
  },

  hero: {
    headline: ["Small acts.", "Big smiles."],
    description: "We're here to make Christmas a little better for children and families in need.",
    label: "A Solana-based charity initiative.",
    cta: { label: "Our mission", href: "#mission" },
  },

  // DONATION COUNTER — amount.donated()   (full guide: DONATION_TRACKING.md)
  // Hidden until there is an authorized, verifiable data source.
  // Never use a wallet balance as "total donated", and never type planned or pledged amounts.
  donations: {
    visible: false,
    heading: "Making Christmas brighter.",
    label: "Total donated",

    // PENDING — beneficiary institution not confirmed yet.
    beneficiary: { name: null, url: null },

    // Authorized data source:
    //   { type: "none" }                 → no source yet (counter hidden)
    //   { type: "manual" }               → verified values typed below; updates on each deploy
    //   { type: "endpoint", url: "..." } → public JSON endpoint checked every refreshIntervalSeconds
    //   { type: "mock" }                 → FAKE data, local development only (refused in production builds)
    source: { type: "none" },
    // Shown under the total, e.g. "Receipts published by <institution>". null = not shown.
    sourceLabel: null,

    // Used only with source type "manual":
    totalDonated: null, // number, e.g. 1250.5
    lastUpdated: null, // ISO date-time, e.g. "2026-12-10T15:00:00Z"
    status: "not_configured", // "not_configured" | "available" | "unavailable"

    currency: "SOL", // the tracker reports SOL transferred on-chain
    refreshIntervalSeconds: 300, // 5 minutes
    staleAfterSeconds: 900, // flag "may be out of date" after 15 minutes without fresh data

    // ON-CHAIN TRACKING — read by the automatic tracker (workers/donation-tracker),
    // which counts SOL sent FROM sourceWallets TO beneficiaryWallet every 5 minutes.
    // Public addresses only. Fill in ONLY after a responsible adult has verified them.
    onchain: {
      beneficiaryWallet: null, // PENDING — institution wallet
      sourceWallets: [], // PENDING — project wallet(s) that receive the creator fees
      countFrom: null, // launch date-time, e.g. "2026-12-05T18:00:00Z"
    },
  },

  // PENDING — stays hidden until the commitment is formally confirmed by the people responsible.
  commitment: {
    visible: false,
    heading: "Our promise",
    text: "100% of the initiative's creator fees go to toys and food for children and families in need. Every donation will be documented on X with receipts.",
  },

  // PENDING — the contract address does not exist yet.
  // Only fill in and set visible: true after a responsible adult has validated and authorized it.
  // When visible, it becomes the main highlight at the top of the page (right under the headline).
  contractAddress: {
    visible: true,
    label: "Official contract address (Solana)",
    address: "9Zkye6f23ADBESaFXYmfdxdFVtxBN1smx5sLvgJEpump",
    warning: "Always double-check the full address. We will never DM you first or ask for your wallet. Only trust the address shown here and on",
  },

  mission: {
    heading: "We do it for the kids.",
    items: [
      {
        id: "toys",
        title: "Toys for Children",
        text: "Every child deserves the joy of opening a present on Christmas morning.",
      },
      {
        id: "food",
        title: "Food for Families",
        text: "Helping families put food on the table this holiday season.",
      },
    ],
  },

  // All campaign updates and receipts are posted on X.
  updates: {
    heading: "Latest updates",
    intro: "Every campaign update and donation receipt is posted on X.",
    title: "Our journey is just beginning.",
    cta: "Follow our updates on X.",
  },

  footer: {
    closing: "For the kids. Always.",
    copyrightHolder: "Toys for Kids",
    disclosure:
      "Toys for Kids is an independent charity initiative from the Solana community. It is not affiliated with, sponsored by or endorsed by the Solana Foundation. Campaign figures are published only after each donation is verified. We will never ask you to connect a wallet or share a private key or seed phrase.",
  },
} satisfies SiteConfig;
