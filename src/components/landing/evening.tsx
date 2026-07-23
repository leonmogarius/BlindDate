"use client";

import type { ComponentType, SVGProps } from "react";
import { Container, Eyebrow } from "./primitives";
import { GlassIcon, LeafIcon, BowlIcon, DinnerIcon, HeartHandIcon } from "./icons";
import { useLang } from "@/components/LanguageProvider";

type Course = {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  course: { en: string; id: string };
  purpose: { en: string; id: string };
  body: { en: string; id: string };
};

const courses: Course[] = [
  {
    icon: GlassIcon,
    course: { en: "Welcome Drink", id: "Selamat Datang" },
    purpose: { en: "Settle in", id: "Bersantai" },
    body: {
      en: "A glass to begin. Warm hospitality, a soft welcome, and the evening stretching comfortably ahead of you.",
      id: "Sebuah gelas untuk memulai. Keramahtamian yang hangat, sambutan yang lembut, dan malam yang membentang tenang di hadapan Anda.",
    },
  },
  {
    icon: LeafIcon,
    course: { en: "Appetizer", id: "Hidangan Pembuka" },
    purpose: { en: "Break the ice", id: "Penghangat" },
    body: {
      en: "A light first course, paired with a gentle “this or that” game — an easy, playful way to start talking.",
      id: "Hidangan pertama yang ringan, dengan permainan “ini atau itu” yang menyenangkan — cara mudah dan ringan untuk mulai berbincang.",
    },
  },
  {
    icon: BowlIcon,
    course: { en: "Soup", id: "Sup" },
    purpose: { en: "Find the rhythm", id: "Mencair" },
    body: {
      en: "A thoughtful course and a set of conversation cards to draw out the stories behind the smiles.",
      id: "Hidangan yang penuh perhatian dan sederet kartu obrolan untuk mengungkit kisah di balik senyum.",
    },
  },
  {
    icon: DinnerIcon,
    course: { en: "Main Course", id: "Hidangan Utama" },
    purpose: { en: "Go a little deeper", id: "Lebih dalam" },
    body: {
      en: "The heart of the evening, and a heartfelt prompt — a chance to share the chapter you’re living right now.",
      id: "Inti dari malam itu, dengan sebuah pertanyaan yang tulus — kesempatan untuk berbagi babak kehidupan yang sedang Anda jalani saat ini.",
    },
  },
  {
    icon: HeartHandIcon,
    course: { en: "Dessert", id: "Hidangan Penutup" },
    purpose: { en: "A gentle reveal", id: "Pengungkapan" },
    body: {
      en: "Something sweet to close — a kind, unhurried reveal and a small keepsake to remember the night by.",
      id: "Sesuatu yang manis untuk menutup malam — sebuah pengungkapan yang baik dan tak terburu-buru, serta kenang-kenangan kecil untuk mengingat malam itu.",
    },
  },
];

export function Evening() {
  const { lang } = useLang();
  const eyebrow = { en: "The evening", id: "Malam itu" }[lang];
  const heading = {
    en: "Every course, a little closer.",
    id: "Setiap hidangan, semakin dekat.",
  }[lang];
  const subhead = {
    en: "The dinner unfolds as a journey — each course paired with a gentle moment designed to warm the conversation, never to rush it.",
    id: "Makan malam mengalir sebagai sebuah perjalanan — setiap hidangan dipadukan dengan momen lembut yang dirancang untuk menghangatkan obrolan, bukan untuk mempercepatnya.",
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

        {/* Vertical timeline */}
        <ol className="relative mx-auto mt-14 max-w-2xl">
          {/* Left rail */}
          <span
            aria-hidden="true"
            className="absolute left-5 top-2 h-[calc(100%-1rem)] w-px bg-gradient-to-b from-coral/50 via-line to-transparent sm:left-6"
          />

          {courses.map(({ icon: Icon, course, purpose, body }) => (
            <li key={course.en} className="relative flex gap-5 pb-8 last:pb-0 sm:gap-6">
              {/* Node */}
              <span className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-berry text-cream shadow-warm sm:h-12 sm:w-12">
                <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
              </span>

              {/* Card */}
              <div className="flex-1 rounded-2xl bg-blush p-5 shadow-warm sm:p-6">
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                  <h3 className="font-display text-lg font-semibold leading-snug text-ink sm:text-xl">
                    {course[lang]}
                  </h3>
                  <span className="inline-flex items-center rounded-full bg-gold/25 px-2 py-0.5 font-sans text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-gold-deep">
                    {purpose[lang]}
                  </span>
                </div>
                <p className="mt-2 font-sans text-[0.92rem] leading-relaxed text-ink-soft">
                  {body[lang]}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
