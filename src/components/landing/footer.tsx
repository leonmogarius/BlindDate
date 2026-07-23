"use client";

import { Monogram } from "./primitives";
import { useLang } from "@/components/LanguageProvider";

/** Placeholder social icon links — inline SVG, aria-labeled, open in new tab. */
const socials: { label: string; href: string; path: string }[] = [
  {
    label: "Instagram",
    href: "#",
    path: "M12 8.6A3.4 3.4 0 1 0 12 15.4 3.4 3.4 0 0 0 12 8.6Zm0 5.6a2.2 2.2 0 1 1 0-4.4 2.2 2.2 0 0 1 0 4.4Zm3.6-5.8a.8.8 0 1 1-1.6 0 .8.8 0 0 1 1.6 0ZM12 6.2c1.7 0 1.9 0 2.6.04.6.03 1 .13 1.2.21.3.12.5.26.7.46.2.2.34.44.46.7.08.22.18.6.21 1.2.04.7.04.9.04 2.6s0 1.9-.04 2.6c-.03.6-.13 1-.21 1.2-.12.3-.26.5-.46.7-.2.2-.44.34-.7.46-.22.08-.6.18-1.2.21-.7.04-.9.04-2.6.04s-1.9 0-2.6-.04c-.6-.03-1-.13-1.2-.21a1.9 1.9 0 0 1-.7-.46 1.9 1.9 0 0 1-.46-.7c-.08-.22-.18-.6-.21-1.2C5.2 13.9 5.2 13.7 5.2 12s0-1.9.04-2.6c.03-.6.13-1 .21-1.2.12-.3.26-.5.46-.7.2-.2.44-.34.7-.46.22-.08.6-.18 1.2-.21C10.1 6.2 10.3 6.2 12 6.2ZM12 5c-1.75 0-2 0-2.7.04-.7.03-1.18.14-1.6.3-.43.17-.8.4-1.16.76-.36.36-.59.73-.76 1.16-.16.42-.27.9-.3 1.6C5 9.95 5 10.2 5 12s0 2.05.04 2.74c.03.7.14 1.18.3 1.6.17.43.4.8.76 1.16.36.36.73.59 1.16.76.42.16.9.27 1.6.3.7.04.95.04 2.74.04s2.04 0 2.74-.04c.7-.03 1.18-.14 1.6-.3.43-.17.8-.4 1.16-.76.36-.36.59-.73.76-1.16.16-.42.27-.9.3-1.6.04-.7.04-.95.04-2.74s0-2.05-.04-2.74c-.03-.7-.14-1.18-.3-1.6a3.1 3.1 0 0 0-.76-1.16 3.1 3.1 0 0 0-1.16-.76c-.42-.16-.9-.27-1.6-.3C14.05 5 13.8 5 12 5Z",
  },
  {
    label: "WhatsApp",
    href: "#",
    path: "M12.04 4C7.6 4 4 7.6 4 12.04c0 1.4.37 2.77 1.07 3.98L4 20l4.1-1.05a8 8 0 0 0 3.94 1.01h.01c4.43 0 8.03-3.6 8.03-8.04A7.96 7.96 0 0 0 17.7 6.34 7.96 7.96 0 0 0 12.04 4Zm0 14.7h-.01a6.6 6.6 0 0 1-3.37-.92l-.24-.14-2.43.63.65-2.37-.16-.25a6.6 6.6 0 0 1-1.01-3.52c0-3.67 2.99-6.66 6.67-6.66 1.78 0 3.45.7 4.7 1.95a6.6 6.6 0 0 1 1.95 4.7c0 3.68-2.99 6.67-6.66 6.67Zm3.65-4.98c-.2-.1-1.18-.58-1.36-.65-.18-.06-.32-.1-.45.1-.13.2-.51.65-.63.78-.12.13-.23.15-.43.05-.2-.1-.84-.31-1.6-.99-.6-.53-1-1.18-1.11-1.38-.12-.2-.01-.31.09-.41.09-.09.2-.23.3-.35.1-.12.13-.2.2-.33.06-.13.03-.25-.02-.35-.05-.1-.45-1.09-.62-1.49-.16-.39-.33-.34-.45-.34l-.38-.01a.73.73 0 0 0-.53.25c-.18.2-.7.68-.7 1.66 0 .98.71 1.92.81 2.05.1.13 1.4 2.13 3.38 2.99.47.2.84.32 1.13.42.47.15.9.13 1.24.08.38-.06 1.18-.48 1.34-.95.17-.46.17-.86.12-.94-.05-.09-.18-.14-.38-.24Z",
  },
];

export function Footer() {
  const { lang } = useLang();
  const year = new Date().getFullYear();
  const localeLine = {
    en: "Bona Ventura Hotel & Skybar · Tanjung Pinang, Kepulauan Riau",
    id: "Bona Ventura Hotel & Skybar · Tanjung Pinang, Kepulauan Riau",
  }[lang];
  const rights = {
    en: `© ${year} Bona Ventura. All rights reserved.`,
    id: `© ${year} Bona Ventura. Hak cipta dilindungi.`,
  }[lang];

  return (
    <footer className="rounded-t-xl bg-surface-high">
      <div className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:justify-between sm:text-left">
          <div className="flex items-center gap-2.5">
            <Monogram />
            <span className="font-display text-base font-semibold tracking-tight text-ink">
              Blind Date
            </span>
          </div>

          {/* Socials */}
          <div className="flex items-center gap-3">
            {socials.map(({ label, href, path }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-blush text-berry transition-colors duration-200 hover:bg-berry hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-surface-high cursor-pointer"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d={path} />
                </svg>
              </a>
            ))}
          </div>
        </div>

        <div className="mt-8 border-t border-line pt-6 text-center sm:text-left">
          <p className="font-sans text-sm leading-relaxed text-ink-soft">{localeLine}</p>
          <p className="mt-2 font-sans text-xs text-ink-muted">{rights}</p>
        </div>
      </div>
    </footer>
  );
}
