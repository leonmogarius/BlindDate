"use client";

import type { ComponentType, SVGProps } from "react";
import { Container, Eyebrow } from "./primitives";
import { ConversationIcon, MaskIcon, HotelIcon } from "./icons";
import { useLang } from "@/components/LanguageProvider";

type Card = {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  title: { en: string; id: string };
  body: { en: string; id: string };
};

const cards: Card[] = [
  {
    icon: ConversationIcon,
    title: {
      en: "Not an app. A real evening.",
      id: "Bukan aplikasi. Sebuah malam yang nyata.",
    },
    body: {
      en: "Real people, real conversation — across a beautifully set table. No swiping, no screens between you, just an unhurried few hours in good company.",
      id: "Orang sungguhan, obrolan yang nyata — di meja yang tertata indah. Tanpa geser layar, tanpa ponsel di antara Anda, hanya beberapa jam yang tak terburu-buru bersama teman baru.",
    },
  },
  {
    icon: MaskIcon,
    title: {
      en: "Your privacy, by design.",
      id: "Privasi Anda, terjaga sejak awal.",
    },
    body: {
      en: "Your photo is gently turned into a charming masked cartoon avatar, and your name is never shown publicly. You decide how much to share, in person.",
      id: "Foto Anda dengan lembut diubah menjadi avatar kartun bertopeng yang menawan, dan nama Anda tidak pernah ditampilkan secara terbuka. Anda sendiri yang menentukan seberapa banyak ingin berbagi, langsung secara langsung.",
    },
  },
  {
    icon: HotelIcon,
    title: {
      en: "Somewhere you already feel at home.",
      id: "Tempat yang sudah terasa seperti rumah.",
    },
    body: {
      en: "Hosted at Bona Ventura — a proper hotel and skybar, with the warmth and hospitality of a place you already trust.",
      id: "Digelar di Bona Ventura — sebuah hotel dan skybar yang baik, dengan kehangatan dan keramahtamian tempat yang sudah Anda percayai.",
    },
  },
];

export function WhyNew() {
  const { lang } = useLang();
  const heading = {
    en: "A different kind of evening.",
    id: "Sebuah malam yang berbeda.",
  }[lang];
  const subhead = {
    en: "Thoughtfully designed for people who would rather meet someone over dinner than through an app — warm, respectful, and quietly special.",
    id: "Dirancang penuh perhatian untuk Anda yang lebih suka berkenalan saat makan malam daripada lewat aplikasi — hangat, penuh respek, dan istimewa dengan cara yang tenang.",
  }[lang];
  const eyebrow = {
    en: "Why it's new",
    id: "Mengapa ini berbeda",
  }[lang];

  return (
    <section className="bg-cream py-20 sm:py-24 lg:py-28">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h2 className="mt-5 font-display text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl">
            {heading}
          </h2>
          <p className="mt-5 font-sans text-base leading-relaxed text-ink-soft sm:text-lg">
            {subhead}
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:mt-14 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {cards.map(({ icon: Icon, title, body }, i) => (
            <article
              key={title.en}
              className={`group flex flex-col items-center rounded-3xl bg-blush p-7 text-center shadow-warm transition-transform duration-300 hover:-translate-y-1 sm:p-8 ${
                i === 1 ? "sm:-translate-y-4" : ""
              }`}
            >
              <span className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-full bg-cream text-berry ring-1 ring-line/50 transition-colors duration-300 group-hover:bg-coral group-hover:text-cream">
                <Icon className="h-6 w-6" />
              </span>
              <h3 className="font-display text-xl font-semibold leading-snug text-ink">
                {title[lang]}
              </h3>
              <p className="mt-3 font-sans text-[0.95rem] leading-relaxed text-ink-soft">
                {body[lang]}
              </p>
            </article>
          ))}
        </div>

        {/* Decorative warm divider bridging into "How it works" */}
        <div
          aria-hidden="true"
          className="mt-16 flex items-center justify-center gap-4"
        >
          <span className="h-px w-24 bg-line" />
          <span className="h-2 w-2 rotate-45 bg-berry" />
          <span className="h-px w-24 bg-line" />
        </div>
      </Container>
    </section>
  );
}
