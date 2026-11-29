import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import PortfolioShell from "@/components/PortfolioShell";
import StructuredData from "@/components/seo/StructuredData";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.thasz.dev"),
  title: {
    default: "Selvananthan Thasmilan (THASZ) — Full-Stack Developer & AI Specialist",
    template: "%s | THASZ",
  },
  description:
    "Official portfolio of Selvananthan Thasmilan (THASZ) — Full-Stack Developer, AI Researcher & Hardware Specialist based in Sri Lanka. Crafting high-performance web applications, intelligent automation, and bespoke digital systems.",
  keywords: [
    "Selvananthan Thasmilan",
    "Thasmilan",
    "THASZ",
    "TheThas",
    "TheThas007",
    "Full-Stack Developer Sri Lanka",
    "Software Developer Sri Lanka",
    "Next.js Developer",
    "React Developer",
    "AI Specialist",
    "Hardware Specialist",
    "Web Developer Portfolio",
    "Creative Developer",
    "TypeScript Developer",
  ],
  authors: [{ name: "Selvananthan Thasmilan", url: "https://www.thasz.dev" }],
  creator: "Selvananthan Thasmilan",
  publisher: "Selvananthan Thasmilan",
  alternates: {
    canonical: "https://www.thasz.dev",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://www.thasz.dev",
    siteName: "THASZ — Selvananthan Thasmilan Portfolio",
    title: "Selvananthan Thasmilan (THASZ) — Full-Stack Developer & AI Specialist",
    description:
      "Official portfolio of Selvananthan Thasmilan (THASZ) — Full-Stack Developer, AI Researcher & Hardware Specialist based in Sri Lanka. Crafting high-performance web applications, intelligent automation, and bespoke digital systems.",
    images: [
      {
        url: "/hero-person.png",
        width: 1200,
        height: 630,
        alt: "Selvananthan Thasmilan (THASZ) — Full-Stack Developer & AI Specialist",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Selvananthan Thasmilan (THASZ) — Full-Stack Developer & AI Specialist",
    description:
      "Official portfolio of Selvananthan Thasmilan (THASZ) — Full-Stack Developer, AI Researcher & Hardware Specialist based in Sri Lanka.",
    images: ["/hero-person.png"],
    creator: "@TheThas007",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION && {
    verification: {
      google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    },
  }),
  other: {
    "codex-preview": "development",
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/icon.png" type="image/png" sizes="512x512" />
        <link rel="apple-touch-icon" href="/apple-icon.png" />
        <link rel="preload" as="image" href="/hero-person.png" type="image/png" />
      </head>
      <body
        suppressHydrationWarning
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <StructuredData />
        <PortfolioShell>{children}</PortfolioShell>
      </body>
    </html>
  );
}
