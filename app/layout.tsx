import type { Metadata } from "next";
import { Cormorant_Garamond, Jost, Sacramento } from "next/font/google";
import "./globals.css";
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION, SITE_KEYWORDS } from "@/lib/site";

const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-serif" });
const sans = Jost({ subsets: ["latin"], variable: "--font-sans-family" });
const script = Sacramento({ subsets: ["latin"], weight: "400", variable: "--font-script-family" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "The Bouquets | Flowers, Cakes & Gifts Delivered in Lahore", template: "%s | The Bouquets Lahore" },
  description: SITE_DESCRIPTION,
  keywords: SITE_KEYWORDS,
  applicationName: SITE_NAME,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website", locale: "en_PK", url: SITE_URL, siteName: SITE_NAME,
    title: "The Bouquets | Flowers, Cakes & Gifts Delivered in Lahore", description: SITE_DESCRIPTION,
    images: [{ url: "/icon.png", alt: "The Bouquets, Lahore" }],
  },
  twitter: { card: "summary_large_image", title: "The Bouquets | Flowers, Cakes & Gifts in Lahore", description: SITE_DESCRIPTION },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
  category: "shopping",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${script.variable}`}>
      <body>{children}</body>
    </html>
  );
}
