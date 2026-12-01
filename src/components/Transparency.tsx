import type { SiteData } from "@/lib/types";
import { Reveal } from "./Motion";
import { C } from "@/lib/palette";
import { Present } from "./illustrations/Present";

/**
 * The creator-fee commitment. Renders only when `commitment.visible` is true
 * in site.config.ts. (The contract address is highlighted in the hero.)
 */
export function Transparency({ site }: { site: SiteData }) {
  const { commitment } = site;
  if (!commitment) return null;

  return (
    <section id="transparency" aria-label="Transparency" className="scroll-mt-24 px-5 py-16 sm:py-20">
      <div className="mx-auto max-w-4xl">
        {commitment && (
          <Reveal>
            <div className="sticker flex flex-col items-center gap-4 rounded-[28px] bg-sun px-6 py-8 text-center sm:flex-row sm:text-left">
              <Present box={C.red} ribbon={C.white} className="h-16 w-16 shrink-0" />
              <div>
                <h2 className="font-display text-2xl font-bold sm:text-3xl">{commitment.heading}</h2>
                <p className="mt-2 text-lg leading-relaxed">{commitment.text}</p>
              </div>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
