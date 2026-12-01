import { SantaHatIcon } from "./illustrations/SmallIcons";

/**
 * "Toys for Kids" wordmark with the Santa hat on the K, recreated from the
 * project's brand artwork. Scale it with a font-size class (text-2xl, text-4xl…).
 */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-baseline font-display font-bold leading-none tracking-tight ${className}`}>
      <span>Toys</span>
      <span className="mx-[0.18em] text-[0.62em]">for</span>
      <span className="relative">
        Kids
        <SantaHatIcon className="absolute -top-[0.5em] left-[0.02em] w-[0.95em] -rotate-12" />
      </span>
      <span className="ml-[0.08em] text-[0.3em]" aria-hidden="true">
        ™
      </span>
    </span>
  );
}
