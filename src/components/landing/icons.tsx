import type { SVGProps } from "react";

/**
 * Inline SVG icons for the Blind Date landing page.
 * Stroke-based, 24x24 viewBox, inherit color via `currentColor`.
 * Kept dependency-free (no icon library) per project constraints.
 */

type IconProps = SVGProps<SVGSVGElement>;

const base = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: false,
};

/** Two people seated, facing — real conversation, real evening. */
export function ConversationIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="9" cy="8" r="3" />
      <circle cx="17" cy="9.5" r="2.5" />
      <path d="M3.5 19.5c0-2.8 2.5-4.5 5.5-4.5s5.5 1.7 5.5 4.5" />
      <path d="M14.5 19c.2-2.2 2.2-3.5 4.5-3" />
    </svg>
  );
}

/** A mask over a face — privacy, masked avatar. */
export function MaskIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4 7.5c0-1 .8-1.8 1.8-1.8.9 0 1.6.3 2.2.6.6.3 1.2.6 2 .6s1.4-.3 2-.6c.6-.3 1.3-.6 2.2-.6 1 0 1.8.8 1.8 1.8 0 3-1.8 6.8-6 6.8s-6-3.8-6-6.8Z" />
      <path d="M8.5 10.2c.5-.4 1-.6 1.5-.6" />
      <path d="M12.5 10.2c.5-.4 1-.6 1.5-.6" />
      <path d="M9.7 12.6c.9.6 1.7.6 2.6 0" />
    </svg>
  );
}

/** A building / hotel — somewhere you feel at home. */
export function HotelIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4 20.5V7.5c0-.8.7-1.5 1.5-1.5h8c.8 0 1.5.7 1.5 1.5v13" />
      <path d="M15 11h3.5c.8 0 1.5.7 1.5 1.5v8" />
      <path d="M3 20.5h18" />
      <path d="M7 9.5h1.5M7 12.5h1.5M7 15.5h1.5M10.5 9.5H12M10.5 12.5H12M10.5 15.5H12" />
    </svg>
  );
}

/** A QR-code style mark — scan & register. */
export function QrIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="4" y="4" width="6" height="6" rx="1" />
      <rect x="14" y="4" width="6" height="6" rx="1" />
      <rect x="4" y="14" width="6" height="6" rx="1" />
      <path d="M14 14h2v2M20 14v.01M14 20h2M20 18v2M18 20h.01" />
    </svg>
  );
}

/** A chat bubble with a sparkle — receive privately on WhatsApp. */
export function ChatIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M5 5.5h14c.8 0 1.5.7 1.5 1.5v8c0 .8-.7 1.5-1.5 1.5H9l-4 3.5V16c0-.8-.7-1.5-1.5-1.5H5" />
      <path d="M5 5.5C4.2 5.5 3.5 6.2 3.5 7" />
      <path d="M9.5 10.5h5M9.5 13h3" />
    </svg>
  );
}

/** Fork, knife & a plate — meet over a beautiful dinner. */
export function DinnerIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="13" r="5.5" />
      <path d="M5.5 4v4c0 1 .8 1.5 1.5 1.5M5.5 4v7M18.5 4v3a2.5 2.5 0 0 1-2 2.4V20" />
    </svg>
  );
}

/** A wine glass — welcome drink. */
export function GlassIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M7 3.5h10l-1 5.5a4 4 0 0 1-8 0L7 3.5Z" />
      <path d="M12 13.5V19M8.5 19h7" />
    </svg>
  );
}

/** A bowl — soup course. */
export function BowlIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M3.5 11.5h17a8.5 8.5 0 0 1-17 0Z" />
      <path d="M3.5 11.5c0-.3.2-.5.5-.5h16c.3 0 .5.2.5.5" />
      <path d="M8 3.5c0 1.2-1 1.5-1 2.5M12 3.5c0 1.2-1 1.5-1 2.5M16 3.5c0 1.2-1 1.5-1 2.5" />
    </svg>
  );
}

/** A small leaf/sprig — appetizer / fresh. */
export function LeafIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M5 19c0-7 5-12 14-13-.5 8.5-6 13-14 13Z" />
      <path d="M5 19c2.5-4 6-6.5 10-7.8" />
    </svg>
  );
}

/** A heart in a hand — dessert / heartfelt reveal. */
export function HeartHandIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12 20.5c-4-2.2-7-5-7-8.3 0-2 1.6-3.4 3.4-3.4 1.2 0 2.3.6 2.9 1.6l.7 1 .7-1c.6-1 1.7-1.6 2.9-1.6 1.8 0 3.4 1.4 3.4 3.4 0 3.3-3 6.1-7 8.3Z" />
    </svg>
  );
}

/** A shield with a check — trust & safety. */
export function ShieldIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12 3.5 5 6v5.5c0 4.2 2.9 7.4 7 9 4.1-1.6 7-4.8 7-9V6l-7-2.5Z" />
      <path d="M9.2 12.2l1.9 1.9 3.7-3.9" />
    </svg>
  );
}

/** A small sparkle — decorative accent. */
export function SparkleIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12 4.5c.4 3.4 1.6 4.6 5 5-3.4.4-4.6 1.6-5 5-.4-3.4-1.6-4.6-5-5 3.4-.4 4.6-1.6 5-5Z" />
    </svg>
  );
}

/** A chevron pointing right — used in ghost CTA / links. */
export function ArrowRightIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
