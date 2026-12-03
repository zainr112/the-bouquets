import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-cormorant",
});
const dmsans = DM_Sans({ subsets: ["latin"], variable: "--font-dmsans" });

export const metadata: Metadata = {
  title: { default: "The Bouquets — Custom bouquets, cakes & gifts in Lahore", template: "%s · The Bouquets" },
  description:
    "Hand-tied bouquets, custom cakes, gift baskets and keepsake boxes, made to order and delivered across Lahore.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${dmsans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
