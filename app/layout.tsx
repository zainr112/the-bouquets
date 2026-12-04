import type { Metadata } from "next";
import { Cormorant_Garamond, Jost, Sacramento } from "next/font/google";
import "./globals.css";

const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-serif" });
const sans = Jost({ subsets: ["latin"], variable: "--font-sans-family" });
const script = Sacramento({ subsets: ["latin"], weight: "400", variable: "--font-script-family" });

export const metadata: Metadata = {
  title: { default: "The Bouquets | Flowers, cakes & gifts in Lahore", template: "%s | The Bouquets" },
  description: "Hand-tied bouquets, cakes, gift baskets and boxes, made to order and delivered across Lahore.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${script.variable}`}>
      <body>{children}</body>
    </html>
  );
}
