import type { Metadata } from "next";
import { Suspense } from "react";
import { Inter, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { SkyThemeProvider } from "@/components/SkyThemeContext";
import { PageMinimizeTransition } from "@/components/PageMinimizeTransition";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});
export const metadata: Metadata = {
  title: "Andreas Kruszakin, growth-focused design engineer in Europe",
  description:
    "I'm Andreas, a growth-focused design engineer who is design first and builds the system underneath. I make founders' products easy to get, so customers buy.",
  openGraph: {
    images: [{ url: "https://andreas.vision/og/home.png" }],
  },
  twitter: {
    card: "summary_large_image",
    images: [{ url: "https://andreas.vision/og/home.png" }],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${instrumentSerif.variable}`}>
      <body className="antialiased">
        <SkyThemeProvider>
          <Suspense fallback={null}>
            <PageMinimizeTransition>{children}</PageMinimizeTransition>
          </Suspense>
        </SkyThemeProvider>
      </body>
    </html>
  );
}
