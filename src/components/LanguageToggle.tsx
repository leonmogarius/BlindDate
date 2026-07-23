"use client";

import { useLang, type Lang } from "./LanguageProvider";

/**
 * EN | ID pill toggle. `tone="dark"` for use on dark (forest) backgrounds.
 */
export function LanguageToggle({
  className = "",
  tone = "light",
}: {
  className?: string;
  tone?: "light" | "dark";
}) {
  const { lang, setLang } = useLang();
  const options: Lang[] = ["en", "id"];
  const border = tone === "dark" ? "border-cream/25" : "border-line";
  const idle = tone === "dark" ? "text-cream/60 hover:text-cream" : "text-ink-muted hover:text-ink";

  return (
    <div
      className={`inline-flex items-center rounded-full border ${border} bg-black/5 p-0.5 text-xs font-semibold ${className}`}
      role="group"
      aria-label="Language"
    >
      {options.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={`rounded-full px-2.5 py-1 uppercase tracking-wide transition-colors ${
            lang === l ? "bg-gold text-ink" : idle
          }`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
