import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Schibsted_Grotesk } from "next/font/google";
import { MatrixTrail } from "@/components/site/MatrixTrail";
import { SmoothScroll } from "@/components/site/SmoothScroll";
import { profile } from "@/content/profile";
import { introBootScript } from "@/lib/intro";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const sans = Schibsted_Grotesk({
  variable: "--font-sans-face",
  subsets: ["latin"],
  display: "swap",
});

const mono = JetBrains_Mono({
  variable: "--font-mono-face",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Karan Bhandari | Freelance Web Developer (React & Next.js)",
    template: "%s | Karan Bhandari",
  },
  description:
    "Freelance web developer building fast, custom websites with React, Next.js and Node.js for small businesses and agencies. Book a free call.",
  keywords: [
    "freelance web developer",
    "React developer",
    "Next.js developer",
    "small business website",
    "website speed optimization",
    "Karan Bhandari",
  ],
  authors: [{ name: profile.name, url: SITE_URL }],
  creator: profile.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: profile.name,
    title: "Karan Bhandari | Freelance Web Developer",
    description: "Fast, custom websites for small businesses and agencies. React, Next.js, TypeScript and Node.js.",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Karan Bhandari | Freelance Web Developer",
    description: "Fast, custom websites for small businesses and agencies.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#050a07",
  colorScheme: "dark",
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.role,
  url: SITE_URL,
  email: `mailto:${profile.email}`,
  address: { "@type": "PostalAddress", addressCountry: "IN" },
  sameAs: [profile.github, profile.linkedin].filter(Boolean),
  knowsAbout: ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS", "Node.js", "Web performance"],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // the inline script sets data-intro on <html> before hydration
    <html lang="en" className={`${sans.variable} ${mono.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introBootScript }} />
      </head>
      <body className="min-h-dvh">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
        />
        <MatrixTrail />
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
