"use client";

import Link from "next/link";
import { Monogram } from "./primitives";
import { LanguageToggle } from "@/components/LanguageToggle";
import { useLang } from "@/components/LanguageProvider";

/**
 * Sticky, slim nav. Transparent over the dark hero, then a frosted cream bar
 * (via backdrop blur + border) that stays readable as the user scrolls.
 * z-50 keeps it above all section content.
 */
export function NavBar() {
  const { lang } = useLang();
  const cta = lang === "id" ? "Pesan tempat" : "Reserve a spot";

  return (
    <header className="sticky top-0 z-50">
      {/* Frosted cream bar — semi-transparent so the hero shows through at the top,
          but becomes effectively solid over light sections. */}
      <div className="border-b border-line/70 bg-cream/80 backdrop-blur-md">
        <nav
          className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-3 sm:px-6 lg:px-8"
          aria-label="Primary"
        >
          <Link
            href="/"
            className="group flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
          >
            <Monogram className="transition-transform duration-300 group-hover:scale-105" />
            <span className="flex flex-col leading-none">
              <span className="font-display text-base font-semibold tracking-tight text-ink">
                Blind Date
              </span>
              <span className="mt-0.5 font-sans text-[0.6rem] uppercase tracking-[0.22em] text-ink-muted">
                at Bona Ventura
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <LanguageToggle tone="dark" />
            <Link
              href="/register"
              className="inline-flex h-11 items-center justify-center rounded-full bg-berry px-5 font-sans text-sm font-semibold text-cream shadow-sm transition-colors duration-200 hover:bg-berry-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-cream cursor-pointer"
            >
              {cta}
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
