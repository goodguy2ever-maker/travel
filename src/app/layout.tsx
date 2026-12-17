import type { Metadata } from "next";
import { Inter, Manrope, Playfair_Display } from "next/font/google";
import { Toaster } from "sonner";
import { getSiteUrl } from "@/lib/utils";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "cyrillic"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Dilrabo Travel — Small-Group Tours & Uzbekistan Travel Operator",
    template: "%s | Dilrabo Travel",
  },
  description:
    "Dilrabo Travel (booking.dilrabo.com): small-group tours across Uzbekistan, Fergana Valley, and worldwide destinations with guaranteed departures.",
  openGraph: {
    type: "website",
    siteName: "Dilrabo Travel",
    url: getSiteUrl(),
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ru"
      className={`${inter.variable} ${manrope.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-[#222222] selection:bg-[#D94436]/20">
        {children}
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
