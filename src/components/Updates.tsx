import type { SiteData } from "@/lib/types";
import { C } from "@/lib/palette";
import { Float, Reveal } from "./Motion";
import { Present } from "./illustrations/Present";
import { StarIcon, XLogo } from "./illustrations/SmallIcons";

/** Campaign updates and receipts live on X; this section points there. */
export function Updates({ site }: { site: SiteData }) {
  const x = site.social.x;
  return (
    <section id="updates" aria-labelledby="updates-title" className="scroll-mt-24 px-5 py-20 sm:py-24">
      <div className="mx-auto max-w-3xl">
        <Reveal>
          <h2 id="updates-title" className="text-center font-display text-4xl font-bold tracking-tight sm:text-5xl">
            {site.updates.heading}
          </h2>
          <p className="mt-3 text-center text-lg text-ink/75">{site.updates.intro}</p>
        </Reveal>

        <Reveal delay={0.1} className="mt-10">
          <div className="rounded-[28px] border-[3px] border-dashed border-ink bg-white px-6 py-12 text-center">
            <div className="flex items-end justify-center gap-2" aria-hidden="true">
              <Float duration={4.5} distance={6}>
                <StarIcon className="w-10" />
              </Float>
              <Present className="w-20" />
              <Float duration={5} delay={0.7} distance={6}>
                <Present box={C.blue} ribbon={C.yellow} wiggleDelay={1} className="w-12" />
              </Float>
            </div>
            <p className="mt-6 font-display text-2xl font-bold sm:text-3xl">{site.updates.title}</p>
            <a href={x.url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary mt-6">
              <XLogo className="h-4 w-4" />
              {site.updates.cta}
              <span className="sr-only"> {x.handle} (opens in a new tab)</span>
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
