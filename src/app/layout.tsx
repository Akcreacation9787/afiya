import type { Metadata, Viewport } from "next";
import { DM_Sans, Fraunces, Noto_Sans_Tamil } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const notoTamil = Noto_Sans_Tamil({
  subsets: ["tamil"],
  variable: "--font-noto-tamil",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Aafiya Snacks | Spin & Win Game",
    template: "%s | Aafiya Snacks",
  },
  description:
    "Spin the Aafiya Snacks wheel and win instant discounts, free snacks and surprise gifts. One customer, one spin. Redeem your coupon at our Sayalgudi store.",
  keywords: [
    "Aafiya Snacks",
    "Spin and Win",
    "Sayalgudi snacks",
    "snack shop offers",
    "spin wheel game",
  ],
  openGraph: {
    title: "Aafiya Snacks | Spin & Win Game",
    description: "Spin once, win a tasty reward. Fresh & Tasty — Sayalgudi Main Bazaar.",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b3224",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${dmSans.variable} ${fraunces.variable} ${notoTamil.variable} font-sans antialiased`}>
        {children}
        <Toaster
          position="top-center"
          richColors
          toastOptions={{
            style: { fontFamily: "var(--font-dm-sans), sans-serif" },
          }}
        />
      </body>
    </html>
  );
}
