"use client";

import type { ComponentType, SVGProps } from "react";
import { Container, Eyebrow } from "./primitives";
import { ShieldIcon, MaskIcon, ChatIcon, HotelIcon } from "./icons";
import { useLang } from "@/components/LanguageProvider";

type Trust = {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  title: { en: string; id: string };
  body: { en: string; id: string };
};

const items: Trust[] = [
  {
    icon: MaskIcon,
    title: { en: "Masked photos", id: "Foto bertopeng" },
    body: {
      en: "No one sees your real photo publicly — only a charming masked cartoon until you choose otherwise.",
      id: "Tidak ada orang lain yang melihat foto asli Anda secara terbuka — hanya kartun bertopeng yang menawan hingga Anda memutuskan sebaliknya.",
    },
  },
  {
    icon: ShieldIcon,
    title: { en: "No public names", id: "Nama tidak ditampilkan" },
    body: {
      en: "Your name is never displayed openly. Profiles are shared discreetly, only for the evening.",
      id: "Nama Anda tidak pernah ditampilkan secara terbuka. Profil dibagikan secara tertutup, hanya untuk malam itu.",
    },
  },
  {
    icon: ChatIcon,
    title: { en: "Verified by WhatsApp", id: "Diverifikasi lewat WhatsApp" },
    body: {
      en: "Every registration is confirmed through WhatsApp, so we know each guest is real before they arrive.",
      id: "Setiap pendaftaran dikonfirmasi melalui WhatsApp, sehingga kami tahu setiap tamu adalah orang sungguhan sebelum mereka tiba.",
    },
  },
  {
    icon: HotelIcon,
    title: { en: "Checked in person", id: "Diperiksa langsung" },
    body: {
      en: "Our team gently verifies identity on arrival, at a respectable hotel venue you can feel good about.",
      id: "Tim kami dengan ramah memverifikasi identitas saat kedatangan, di venue hotel yang terhormat dan membuat Anda tenang.",
    },
  },
];

export function TrustSafety() {
  const { lang } = useLang();
  const eyebrow = {
    en: "Trust & safety",
    id: "Kepercayaan & keamanan",
  }[lang];
  const heading = {
    en: "Held with care, the whole way through.",
    id: "Terjaga dengan penuh perhatian, dari awal sampai akhir.",
  }[lang];
  const body = {
    en: "Your comfort and your reputation matter to us. Every detail is designed to keep the evening safe, discreet, and entirely respectable — for you and for the people who care about you.",
    id: "Kenyamanan dan nama baik Anda penting bagi kami. Setiap detail dirancang untuk menjaga agar malam tetap aman, tertutup untuk umum, dan sepenuhnya terhormat — untuk Anda dan untuk orang-orang yang peduli pada Anda.",
  }[lang];

  return (
    <section className="bg-berry-texture py-20 text-cream sm:py-24 lg:py-28">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-14">
          {/* Left — heading */}
          <div className="max-w-xl">
            <Eyebrow tone="dark">{eyebrow}</Eyebrow>
            <h2 className="mt-5 font-display text-3xl font-semibold leading-tight tracking-tight text-cream sm:text-4xl">
              {heading}
            </h2>
            <p className="mt-5 font-sans text-base leading-relaxed text-cream/85 sm:text-lg">
              {body}
            </p>
            <div className="warm-rule mt-8 max-w-[12rem]" aria-hidden="true" />
          </div>

          {/* Right — feature grid card */}
          <div className="grid gap-4 rounded-3xl border border-cream/10 bg-berry-deep/40 p-5 backdrop-blur-sm sm:grid-cols-2 sm:p-7">
            {items.map(({ icon: Icon, title, body: itemBody }) => (
              <div key={title.en} className="flex flex-col rounded-2xl p-4 sm:p-5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-coral/20 text-coral-soft">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-base font-semibold leading-snug text-cream">
                  {title[lang]}
                </h3>
                <p className="mt-1.5 font-sans text-[0.86rem] leading-relaxed text-cream/70">
                  {itemBody[lang]}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
