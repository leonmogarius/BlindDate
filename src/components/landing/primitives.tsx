import type { ReactNode } from "react";

/**
 * Small presentational primitives shared across landing sections.
 * Server-component friendly (no hooks, no "use client").
 *
 * All tokens come from the "Warm Connection" design system in globals.css:
 * cream / blush surfaces, berry primary, coral active, gold highlights.
 */

/** Standard horizontal content container — mobile-first padding. */
export function Container({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`mx-auto w-full max-w-6xl px-5 sm:px-6 lg:px-8 ${className}`}>
      {children}
    </div>
  );
}

/**
 * Bona Ventura monogram — a small berry disc with a gold "BV" wordmark.
 * Used in the nav and footer.
 */
export function Monogram({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full bg-berry font-display text-sm font-semibold tracking-tight text-cream ${className}`}
      aria-hidden="true"
    >
      BV
    </span>
  );
}

/**
 * Gold eyebrow label that opens a section. Centered by default.
 * `tone="dark"` is for use on the deep-berry bands (hero/CTA/trust).
 */
export function Eyebrow({
  children,
  align = "center",
  tone = "light",
}: {
  children: ReactNode;
  align?: "center" | "left";
  tone?: "light" | "dark";
}) {
  const tint = tone === "dark" ? "text-gold" : "text-berry";
  const rule = tone === "dark" ? "bg-gold/50" : "bg-coral/50";
  return (
    <div
      className={
        align === "center"
          ? "flex items-center justify-center gap-3"
          : "flex items-center gap-3"
      }
    >
      <span className={`h-px w-6 ${rule}`} aria-hidden="true" />
      <span
        className={`font-sans text-[0.7rem] font-semibold uppercase tracking-[0.28em] ${tint}`}
      >
        {children}
      </span>
      <span className={`h-px w-6 ${rule}`} aria-hidden="true" />
    </div>
  );
}
