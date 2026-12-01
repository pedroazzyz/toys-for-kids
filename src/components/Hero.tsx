"use client";

import { motion } from "framer-motion";
import type { SiteData } from "@/lib/types";
import { easeOut } from "@/lib/motion";
import { C } from "@/lib/palette";
import { ContractHighlight } from "./ContractHighlight";
import { Float } from "./Motion";
import { ChristmasLights } from "./illustrations/ChristmasLights";
import { ChristmasTree } from "./illustrations/ChristmasTree";
import { Present } from "./illustrations/Present";
import { ButterflyIcon, StarIcon, XLogo } from "./illustrations/SmallIcons";
import { SnowGround, Snowfall } from "./illustrations/Snow";
import { TeddyBear } from "./illustrations/TeddyBear";
import { ToyRocket } from "./illustrations/ToyRocket";
import { ToyTrain } from "./illustrations/ToyTrain";

const enter = (delay: number) => ({
  initial: { opacity: 0, y: 22 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: easeOut },
});

export function Hero({ site }: { site: SiteData }) {
  const { hero, social } = site;
  const [first, second] = hero.headline;

  return (
    <section id="top" aria-labelledby="hero-title" className="relative scroll-mt-24 overflow-hidden bg-white">
      <ChristmasLights className="pointer-events-none relative z-20 block h-[68px] w-full sm:h-[92px] lg:h-[108px]" />
      <Snowfall />

      {/* Floating toys beside the headline (large screens only, clear of the text) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[120px] z-0 hidden lg:block">
        <Float className="absolute left-[6%] top-6 w-16" duration={4.4} tilt={6}>
          <ToyRocket float={false} className="w-full" />
        </Float>
        <Float className="absolute right-[7%] top-0 w-20" duration={5} delay={0.8}>
          <ButterflyIcon className="w-full" />
        </Float>
        <Float className="absolute left-[11%] top-[220px] w-14" duration={5.4} delay={1.2} tilt={4}>
          <StarIcon className="w-full" />
        </Float>
        <Float className="absolute right-[12%] top-[200px] w-16" duration={4.8} delay={0.4} tilt={5}>
          <Present box={C.blue} ribbon={C.yellow} className="w-full" />
        </Float>
      </div>

      <div className="relative z-10 mx-auto max-w-3xl px-5 pt-4 text-center sm:pt-8">
        <h1 id="hero-title" className="font-display text-[3.25rem] font-bold leading-[0.98] tracking-tight sm:text-7xl lg:text-[6.25rem]">
          <motion.span className="block" {...enter(0.05)}>
            {first}
          </motion.span>
          <motion.span className="relative inline-block" {...enter(0.18)}>
            {second}
            <svg
              viewBox="0 0 300 24"
              preserveAspectRatio="none"
              className="absolute -bottom-[0.12em] left-[4%] h-[0.2em] w-[92%]"
              aria-hidden="true"
              focusable="false"
            >
              <motion.path
                d="M6 16 C80 4 200 4 294 13"
                fill="none"
                stroke={C.red}
                strokeWidth={9}
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.9, delay: 0.7, ease: easeOut }}
              />
            </svg>
          </motion.span>
        </h1>

        <motion.p className="mx-auto mt-7 max-w-xl text-lg leading-relaxed text-ink/80 sm:text-xl" {...enter(0.32)}>
          {hero.description}
        </motion.p>

        <motion.p
          className="mx-auto mt-5 inline-flex items-center gap-2 rounded-full border-2 border-ink px-4 py-1.5 font-display text-sm font-medium tracking-wide sm:text-base"
          {...enter(0.42)}
        >
          <span aria-hidden="true" className="flex gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-cherry" />
            <span className="h-2.5 w-2.5 rounded-full bg-pine" />
            <span className="h-2.5 w-2.5 rounded-full bg-sun" />
          </span>
          {hero.label}
        </motion.p>

        {site.contractAddress && (
          <motion.div {...enter(0.5)}>
            <ContractHighlight
              label={site.contractAddress.label}
              address={site.contractAddress.address}
              warning={site.contractAddress.warning}
              xUrl={social.x.url}
              xHandle={social.x.handle}
            />
          </motion.div>
        )}

        <motion.div className="mt-8 flex flex-wrap items-center justify-center gap-3" {...enter(0.6)}>
          <a href={hero.cta.href} className="btn btn-primary">
            {hero.cta.label}
            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
              <path d="M12 5 V19 M6 13 L12 19 L18 13" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
          <a href={social.x.url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
            <XLogo className="h-4 w-4" />
            Follow {social.x.handle}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </motion.div>
      </div>

      {/* Illustrated scene: sits below the text so it never covers it */}
      <div aria-hidden="true" className="relative z-10 mx-auto mt-6 h-[210px] max-w-6xl sm:mt-4 sm:h-[280px] lg:-mt-6 lg:h-[330px]">
        <TeddyBear className="absolute bottom-[6px] left-[1%] w-[38%] max-w-[270px] sm:w-[27%]" />
        <Present className="absolute bottom-[20px] left-[34%] w-[14%] max-w-[140px] sm:left-[24%] sm:w-[13%]" />
        <Present
          box={C.green}
          ribbon={C.red}
          wiggleDelay={1.5}
          className="absolute bottom-[22px] left-[36%] hidden w-[9%] max-w-[90px] sm:block"
        />
        <ToyTrain className="absolute bottom-[16px] right-[25%] w-[30%] max-w-[300px] sm:right-[23%] sm:w-[27%]" />
        <ChristmasTree className="absolute bottom-[22px] right-[1%] w-[25%] max-w-[240px] sm:w-[21%]" />
        <ToyRocket className="absolute bottom-[18px] right-[17%] hidden w-[7%] max-w-[84px] -rotate-6 sm:block" />
      </div>
      <SnowGround className="relative z-20 -mt-[46px] block h-[46px] w-full sm:-mt-[60px] sm:h-[60px]" />
    </section>
  );
}
