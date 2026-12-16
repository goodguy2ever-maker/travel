import type { Metadata } from "next";
import { Inter, Manrope, Playfair_Display } from "next/font/google";
import { Toaster } from "sonner";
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
  title: {
    default: "SilkHorizon Travel — Curated Travel & Corporate Concierge",
    template: "%s | SilkHorizon Travel",
  },
  description:
    "Premium travel agency platform offering curated international & Silk Road tours, bespoke itineraries, and corporate B2B travel management.",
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
      <body className="min-h-full flex flex-col bg-[#F8F7F3] text-[#222831] selection:bg-[#C6A66B]/30">
        {children}
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
