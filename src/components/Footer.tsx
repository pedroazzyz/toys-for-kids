import type { SiteData } from "@/lib/types";
import { Logo } from "./Logo";
import { XLogo } from "./illustrations/SmallIcons";
import { SnowGround } from "./illustrations/Snow";

export function Footer({ site }: { site: SiteData }) {
  const year = new Date().getFullYear();
  const x = site.social.x;
  return (
    <footer className="relative mt-8 bg-snow">
      <SnowGround className="absolute inset-x-0 -top-[44px] h-[46px] w-full" />
      <div className="mx-auto max-w-6xl px-5 pb-10 pt-14">
        <p className="text-center font-display text-4xl font-bold tracking-tight sm:text-6xl">{site.footer.closing}</p>

        <div className="mt-12 flex flex-col items-center justify-between gap-6 border-t-[3px] border-ink pt-8 sm:flex-row">
          <a href="#top" className="rounded-lg pt-2 text-3xl" aria-label={`${site.name}, back to top`}>
            <Logo />
          </a>
          <a
            href={x.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full font-display text-lg font-semibold underline-offset-4 hover:underline"
          >
            <XLogo className="h-5 w-5" />
            {x.handle}
            <span className="sr-only"> on X (opens in a new tab)</span>
          </a>
        </div>

        <p className="mx-auto mt-8 max-w-3xl text-center text-sm leading-relaxed text-ink/70">{site.footer.disclosure}</p>
        <p className="mt-4 text-center text-sm text-ink/70">
          © {year} {site.footer.copyrightHolder}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
