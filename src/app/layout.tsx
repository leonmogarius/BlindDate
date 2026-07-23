import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/components/LanguageProvider";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Blind Date at Bona Ventura — A New Way to Meet",
  description:
    "A warm, curated evening at Bona Ventura Skybar, Tanjung Pinang. Meet new people over beautiful food and good conversation. Safe, wholesome, and unforgettable.",
  keywords: [
    "Bona Ventura",
    "Tanjung Pinang",
    "blind date",
    "meet new people",
    "skybar",
  ],
  openGraph: {
    title: "Blind Date at Bona Ventura — A New Way to Meet",
    description:
      "A warm, curated evening at Bona Ventura Skybar. Meet new people over beautiful food and good conversation.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#6f152f",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jakarta.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-cream text-ink font-sans">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
