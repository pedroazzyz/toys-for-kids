import { DonationCounter } from "@/components/DonationCounter";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Mission } from "@/components/Mission";
import { Transparency } from "@/components/Transparency";
import { Updates } from "@/components/Updates";
import { site } from "@/lib/data";

export default function HomePage() {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:border-[3px] focus:border-ink focus:bg-sun focus:px-5 focus:py-2 focus:font-display focus:font-semibold"
      >
        Skip to content
      </a>
      <Header site={site} />
      <main id="main">
        <Hero site={site} />
        {site.donations && <DonationCounter config={site.donations} />}
        <Transparency site={site} />
        <Mission site={site} />
        <Updates site={site} />
      </main>
      <Footer site={site} />
    </>
  );
}
