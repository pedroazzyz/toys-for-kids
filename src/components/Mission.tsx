"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import type { SiteData } from "@/lib/types";
import { C } from "@/lib/palette";
import { Float, Reveal } from "./Motion";
import { Apple, CandyCane, GroceryBag } from "./illustrations/Food";
import { Present } from "./illustrations/Present";
import {
  BackpackIcon,
  BookIcon,
  ButterflyIcon,
  GradCapIcon,
  TeddyFaceIcon,
} from "./illustrations/SmallIcons";
import { TeddyBear } from "./illustrations/TeddyBear";
import { ToyRocket } from "./illustrations/ToyRocket";

const ICONS = [TeddyFaceIcon, BackpackIcon, ToyRocketIcon, BookIcon, GradCapIcon, ButterflyIcon];

function ToyRocketIcon({ className }: { className?: string }) {
  return <ToyRocket float={false} className={className} />;
}

function ToysArt() {
  return (
    <div className="relative mx-auto h-56 w-full max-w-sm" aria-hidden="true">
      <Present box={C.red} ribbon={C.yellow} className="absolute bottom-2 left-[2%] w-[30%]" />
      <TeddyBear className="absolute bottom-0 left-[27%] w-[44%]" scarf={false} />
      <Present box={C.green} ribbon={C.red} wiggleDelay={1.2} className="absolute bottom-2 right-[16%] w-[20%]" />
      <Float className="absolute right-[2%] top-2 w-[16%]" duration={3.8} tilt={8}>
        <ToyRocket float={false} className="w-full" />
      </Float>
    </div>
  );
}

function FoodArt() {
  return (
    <div className="relative mx-auto h-56 w-full max-w-sm" aria-hidden="true">
      <GroceryBag className="absolute bottom-0 left-1/2 w-[58%] -translate-x-1/2" />
      <Float className="absolute bottom-6 left-[4%] w-[17%]" duration={4.2}>
        <Apple className="w-full" />
      </Float>
      <Float className="absolute right-[5%] top-6 w-[14%]" duration={4.8} delay={0.6} tilt={8}>
        <CandyCane className="w-full" />
      </Float>
    </div>
  );
}

const ART: Record<string, () => ReactNode> = { toys: ToysArt, food: FoodArt };
const ACCENT: Record<string, string> = { toys: "bg-sun", food: "bg-pine text-white" };

export function Mission({ site }: { site: SiteData }) {
  return (
    <section id="mission" aria-labelledby="mission-title" className="scroll-mt-24 border-y-[3px] border-ink bg-snow px-5 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <ul className="flex items-center justify-center gap-3 sm:gap-5" aria-hidden="true">
            {ICONS.map((Icon, i) => (
              <motion.li
                key={i}
                className="w-10 sm:w-14"
                whileHover={{ y: -6, rotate: i % 2 ? 8 : -8 }}
                transition={{ type: "spring", stiffness: 400, damping: 12 }}
              >
                <Icon className="w-full" />
              </motion.li>
            ))}
          </ul>
          <h2 id="mission-title" className="mt-8 text-center font-display text-4xl font-bold tracking-tight sm:text-6xl">
            {site.mission.heading}
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {site.mission.items.map((item, i) => {
            const Art = ART[item.id];
            return (
              <Reveal key={item.id} delay={i * 0.12}>
                <motion.article
                  className="sticker flex h-full flex-col rounded-[28px] bg-white p-6 sm:p-8"
                  whileHover={{ y: -4, rotate: i % 2 ? 0.6 : -0.6 }}
                  transition={{ type: "spring", stiffness: 300, damping: 18 }}
                >
                  {Art && <Art />}
                  <h3 className="mt-6 font-display text-3xl font-bold">
                    <span className={`rounded-xl px-2 ${ACCENT[item.id] ?? "bg-sun"}`}>{item.title}</span>
                  </h3>
                  <p className="mt-4 text-lg leading-relaxed text-ink/80">{item.text}</p>
                </motion.article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
