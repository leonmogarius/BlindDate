"use client";

import Link from "next/link";
import { ArrowRightIcon, SparkleIcon } from "./icons";
import { Container } from "./primitives";
import { useLang } from "@/components/LanguageProvider";

/**
 * Final call-to-action band — forest texture, scarcity-led headline,
 * one large gold button to /register.
 */
export function CtaBand() {
  const { lang } = useLang();
  const eyebrow = { en: "An intimate evening", id: "Sebuah malam yang intim" }[lang];
  const heading = {
    en: "Seats are limited for each evening.",
    id: "Tempat terbatas untuk setiap malam.",
  }[lang];
  const body = {
    en: "We keep every gathering small on purpose, so the conversation stays warm and the evening stays personal. Reserve your spot while there’s still a seat at the table.",
    id: "Setiap pertemuan sengaja kami jaga kecil, agar obrolan tetap hangat dan malam tetap terasa personal. Pesan tempat Anda selagi masih ada kursi di meja.",
  }[lang];
  const cta = { en: "Reserve your spot", id: "Pesan tempat Anda" }[lang];
  const note = {
    en: "Ages 21–40 · By registration · Tanjung Pinang",
    id: "Usia 21–40 · Melalui pendaftaran · Tanjung Pinang",
  }[lang];

  return (
    <section className="bg-berry-texture relative overflow-hidden py-20 text-cream sm:py-24 lg:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-64 w-64 -translate-x-1/2 rounded-full bg-gold/15 blur-3xl"
      />
      <Container className="relative">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <div className="flex items-center gap-2.5 rounded-full border border-gold/30 bg-gold/10 px-4 py-1.5">
            <SparkleIcon className="h-3.5 w-3.5 text-gold" />
            <span className="font-sans text-[0.62rem] font-semibold uppercase tracking-[0.24em] text-gold sm:text-xs">
              {eyebrow}
            </span>
          </div>

          <h2 className="mt-7 font-display text-3xl font-semibold leading-tight tracking-tight text-cream sm:text-4xl lg:text-[2.75rem]">
            {heading}
          </h2>
          <p className="mt-5 max-w-xl font-sans text-base leading-relaxed text-cream/85 sm:text-lg">
            {body}
          </p>

          <Link
            href="/register"
            className="mt-9 inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-gold px-8 font-sans text-base font-semibold text-ink shadow-warm transition-colors duration-200 hover:bg-gold-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-berry-deep cursor-pointer sm:w-auto"
          >
            {cta}
            <ArrowRightIcon className="h-5 w-5" />
          </Link>

          <p className="mt-6 font-sans text-xs font-medium uppercase tracking-[0.18em] text-cream/60">
            {note}
          </p>
        </div>
      </Container>
    </section>
  );
}
