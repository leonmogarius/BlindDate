"use client";

import Link from "next/link";
import { SparkleIcon, ArrowRightIcon } from "./icons";
import { Container } from "./primitives";
import { useLang } from "@/components/LanguageProvider";

/**
 * Hero — deep berry texture band, cream/gold text, one shimmering accent word.
 * Mirrors the Stitch "Warm Connection" hero: eyebrow, big display headline,
 * subhead, a primary berry CTA + a ghost "See how it works" anchor, and a
 * small reassurance row. One primary CTA (register) + one ghost anchor (#how).
 */
export function Hero() {
  const { lang } = useLang();
  const c = {
    en: {
      eyebrow: "Bona Ventura Skybar · Tanjung Pinang",
      // Accent word is rendered separately so it can shimmer.
      h1Lead: "A beautiful new way to",
      h1Accent: "meet",
      h1Tail: "someone.",
      subhead:
        "A warm, curated evening at the Bona Ventura Skybar. Meet new people over a multi-course Western dinner, unhurried conversation, and the quiet hospitality of a proper hotel.",
      ctaPrimary: "Reserve your spot",
      ctaSecondary: "See how it works",
      trust: ["Safe", "Warm", "Discreet"],
    },
    id: {
      eyebrow: "Bona Ventura Skybar · Tanjung Pinang",
      h1Lead: "Sebuah cara baru yang indah untuk",
      h1Accent: "bertemu",
      h1Tail: "seseorang.",
      subhead:
        "Sebuah malam yang hangat dan penuh perhatian di Bona Ventura Skybar. Berkenalan dengan orang baru sambil menikmati makan malam Barat berhidang banyak, obrolan yang tak terburu-buru, dan keramahtamian sebuah hotel yang baik.",
      ctaPrimary: "Pesan tempat Anda",
      ctaSecondary: "Lihat cara kerjanya",
      trust: ["Aman", "Hangat", "Terjaga"],
    },
  }[lang];

  return (
    <section className="bg-berry-texture relative overflow-hidden text-cream">
      {/* Warm glow accents — coral top, berry bottom (sits behind the texture). */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-coral/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-berry/50 blur-3xl"
      />

      <Container className="relative py-20 sm:py-28 lg:py-36">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          {/* Eyebrow chip */}
          <div className="flex animate-fade-in items-center gap-2.5 rounded-full border border-gold/30 bg-gold/10 px-4 py-1.5">
            <SparkleIcon className="h-3.5 w-3.5 text-gold" />
            <span className="font-sans text-[0.62rem] font-semibold uppercase tracking-[0.24em] text-gold sm:text-xs">
              {c.eyebrow}
            </span>
          </div>

          {/* H1 — Plus Jakarta display, one shimmering gold accent word */}
          <h1 className="mt-7 animate-fade-up font-display text-[2.5rem] font-semibold leading-[1.08] tracking-tight text-cream sm:text-5xl lg:text-6xl">
            {c.h1Lead}{" "}
            <span className="text-gold-gradient animate-shimmer italic">
              {c.h1Accent}
            </span>{" "}
            {c.h1Tail}
          </h1>

          {/* Warm gold→coral rule */}
          <div
            className="warm-rule mt-8 max-w-[14rem] animate-fade-in"
            aria-hidden="true"
          />

          {/* Subhead */}
          <p className="mt-7 max-w-xl animate-fade-up font-sans text-base leading-relaxed text-cream/85 sm:text-lg">
            {c.subhead}
          </p>

          {/* CTAs — primary berry, ghost outline */}
          <div className="mt-9 flex w-full animate-fade-up flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center">
            <Link
              href="/register"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-berry px-7 font-sans text-sm font-semibold text-cream shadow-warm transition-colors duration-200 hover:bg-berry-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-berry-deep cursor-pointer"
            >
              {c.ctaPrimary}
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <Link
              href="#how"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-cream/30 px-7 font-sans text-sm font-semibold text-cream transition-colors duration-200 hover:border-cream/60 hover:bg-cream/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-berry-deep cursor-pointer"
            >
              {c.ctaSecondary}
            </Link>
          </div>

          {/* Reassurance row */}
          <div className="mt-10 flex animate-fade-in items-center gap-3 font-sans text-xs font-medium uppercase tracking-[0.18em] text-cream/70">
            {c.trust.map((word, i) => (
              <span key={word} className="flex items-center gap-3">
                {word}
                {i < c.trust.length - 1 && (
                  <span className="text-gold/70" aria-hidden="true">
                    ·
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
