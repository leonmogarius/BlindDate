"use client";

import { Container, Eyebrow } from "./primitives";
import { useLang } from "@/components/LanguageProvider";

type QA = {
  q: { en: string; id: string };
  a: { en: string; id: string };
};

const faqs: QA[] = [
  {
    q: {
      en: "Is this only for singles?",
      id: "Apakah ini khusus untuk yang lajang?",
    },
    a: {
      en: "It’s an evening for people curious to meet someone new. Whether you’re single and searching, or simply open to a memorable night and good conversation, you’re warmly welcome.",
      id: "Ini adalah malam untuk Anda yang ingin berkenalan dengan orang baru. Baik Anda seorang lajang yang sedang mencari, maupun sekadar terbuka untuk sebuah malam yang berkesan dan obrolan yang menyenangkan, Anda sangat kami sambut.",
    },
  },
  {
    q: {
      en: "Will anyone see my real photo?",
      id: "Apakah ada yang akan melihat foto asli saya?",
    },
    a: {
      en: "No. Your photo is gently turned into a masked cartoon avatar. Your real image and your name are never shown publicly — only you decide what to share, in person.",
      id: "Tidak. Foto Anda dengan lembut diubah menjadi avatar kartun bertopeng. Foto asli dan nama Anda tidak pernah ditampilkan secara terbuka — hanya Anda yang menentukan apa yang ingin dibagikan, secara langsung.",
    },
  },
  {
    q: {
      en: "Is it safe?",
      id: "Apakah ini aman?",
    },
    a: {
      en: "Yes. Every guest registers and is confirmed via WhatsApp, and our team gently verifies identity on arrival. The evening is hosted at the Bona Ventura hotel, a proper and respectable venue.",
      id: "Ya. Setiap tamu mendaftar dan dikonfirmasi melalui WhatsApp, dan tim kami dengan ramah memverifikasi identitas saat kedatangan. Malam ini digelar di hotel Bona Ventura, sebuah venue yang baik dan terhormat.",
    },
  },
  {
    q: {
      en: "What’s the age range?",
      id: "Berapa rentang usianya?",
    },
    a: {
      en: "The evening is designed for guests aged 21 to 40, so you’ll meet people at a similar stage of life.",
      id: "Malam ini dirancang untuk tamu berusia 21 hingga 40 tahun, sehingga Anda akan berkenalan dengan orang yang berada pada tahap kehidupan yang serupa.",
    },
  },
];

export function Faq() {
  const { lang } = useLang();
  const eyebrow = { en: "Good to know", id: "Baik untuk diketahui" }[lang];
  const heading = {
    en: "Questions, answered gently.",
    id: "Pertanyaan, dijawab dengan hangat.",
  }[lang];

  return (
    <section className="bg-cream py-20 sm:py-24 lg:py-28">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h2 className="mt-5 font-display text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl">
            {heading}
          </h2>
        </div>

        <div className="mx-auto mt-12 max-w-3xl divide-y divide-line">
          {faqs.map(({ q, a }) => (
            <details
              key={q.en}
              className="group py-5 [&_summary::-webkit-details-marker]:hidden"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-cream">
                <span className="font-display text-lg font-semibold leading-snug text-ink sm:text-xl">
                  {q[lang]}
                </span>
                <span
                  aria-hidden="true"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-coral/50 text-coral transition-transform duration-300 group-open:rotate-45"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </span>
              </summary>
              <p className="mt-3 max-w-2xl font-sans text-[0.95rem] leading-relaxed text-ink-soft">
                {a[lang]}
              </p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
