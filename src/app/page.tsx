import { NavBar } from "@/components/landing/nav";
import { Hero } from "@/components/landing/hero";
import { WhyNew } from "@/components/landing/why-new";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Evening } from "@/components/landing/evening";
import { TrustSafety } from "@/components/landing/trust";
import { Faq } from "@/components/landing/faq";
import { CtaBand } from "@/components/landing/cta-band";
import { Footer } from "@/components/landing/footer";

/**
 * Marketing landing page for "Blind Date at Bona Ventura Skybar".
 *
 * Server Component (no "use client") — the page needs no interactivity beyond
 * links and scroll. Sections are composed from small presentational modules
 * under src/components/landing/.
 *
 * Built on the "Warm Connection" design system (Google Stitch):
 *   berry hero → cream (why) → surface-alt (how) → cream (evening)
 *   → berry (trust) → cream (faq) → berry (cta) → surface-high (footer)
 *
 * Bilingual: every visible string is selected via `useLang()` (en | id) inside
 * each client leaf component. The LanguageProvider is mounted globally in
 * layout.tsx; the nav renders the LanguageToggle.
 */
export default function Home() {
  return (
    <>
      <NavBar />
      <main className="flex flex-col">
        <Hero />
        <WhyNew />
        <HowItWorks />
        <Evening />
        <TrustSafety />
        <Faq />
        <CtaBand />
      </main>
      <Footer />
    </>
  );
}
