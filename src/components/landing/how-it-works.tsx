"use client";

import type { ComponentType, SVGProps } from "react";
import { Container, Eyebrow } from "./primitives";
import { QrIcon, MaskIcon, ChatIcon, DinnerIcon } from "./icons";
import { useLang } from "@/components/LanguageProvider";

type Step = {
  n: number;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  title: { en: string; id: string };
  body: { en: string; id: string };
};

const steps: Step[] = [
  {
    n: 1,
    icon: QrIcon,
    title: {
      en: "Reserve your spot",
      id: "Pesan tempat Anda",
    },
    body: {
      en: "Scan the QR code and complete a short, private registration. It only takes a couple of minutes.",
      id: "Pindai kode QR dan lengkapi pendaftaran singkat yang tertutup untuk umum. Hanya butuh beberapa menit.",
    },
  },
  {
    n: 2,
    icon: MaskIcon,
    title: {
      en: "We craft your masked avatar",
      id: "Kami buatkan avatar bertopeng Anda",
    },
    body: {
      en: "Your photo becomes a charming masked cartoon, paired with a one-page profile written to reflect you.",
      id: "Foto Anda diubah menjadi kartun bertopeng yang menawan, disertai profil satu halaman yang ditulis untuk menggambarkan diri Anda.",
    },
  },
  {
    n: 3,
    icon: ChatIcon,
    title: {
      en: "Receive it privately on WhatsApp",
      id: "Terima secara pribadi lewat WhatsApp",
    },
    body: {
      en: "Your profile card arrives quietly on WhatsApp — yours alone, shared only with your host for the evening.",
      id: "Kartu profil Anda tiba dengan tenang di WhatsApp — milik Anda sendiri, hanya dibagikan kepada tuan rumah malam itu.",
    },
  },
  {
    n: 4,
    icon: DinnerIcon,
    title: {
      en: "Meet over a beautiful dinner",
      id: "Berkenalan di atas makan malam yang indah",
    },
    body: {
      en: "Arrive, settle in, and let a multi-course Western dinner unfold. Conversation comes naturally.",
      id: "Datang, bersantai, dan biarkan makan malam Barat berhidang banyak berlangsung. Obrolan mengalir dengan sendirinya.",
    },
  },
];

export function HowItWorks() {
  const { lang } = useLang();
  const eyebrow = { en: "How it works", id: "Cara kerjanya" }[lang];
  const heading = {
    en: "Four quiet steps to the table.",
    id: "Empat langkah tenang menuju meja.",
  }[lang];
  const subhead = {
    en: "Simple, discreet, and entirely by registration — so the only thing left to think about on the night is the person across from you.",
    id: "Sederhana, terjaga, dan sepenuhnya melalui pendaftaran — sehingga satu-satunya yang perlu Anda pikirkan malam itu hanyalah orang di hadapan Anda.",
  }[lang];

  return (
    <section id="how" className="scroll-mt-20 bg-surface-alt py-20 sm:py-24 lg:py-28">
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

        <ol className="mt-12 grid gap-5 sm:mt-14 lg:grid-cols-4 lg:gap-4">
          {steps.map(({ n, icon: Icon, title, body }, i) => (
            <li
              key={n}
              // Gentle staircase on desktop: each card steps down slightly.
              className={`relative flex flex-col rounded-3xl bg-blush p-6 shadow-warm sm:p-7 ${
                i > 0 ? "lg:mt-8" : ""
              } ${i === steps.length - 1 ? "lg:mt-16" : ""}`}
            >
              {/* Connector dot on the left edge for the vertical flow on mobile */}
              <span
                aria-hidden="true"
                className="absolute -left-px top-10 hidden h-px w-px lg:block"
              />

              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-berry font-display text-sm font-semibold text-cream">
                  {n}
                </span>
                <Icon className="h-6 w-6 text-coral" />
              </div>

              <h3 className="mt-5 font-display text-lg font-semibold leading-snug text-ink">
                {title[lang]}
              </h3>
              <p className="mt-2 font-sans text-[0.92rem] leading-relaxed text-ink-soft">
                {body[lang]}
              </p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
