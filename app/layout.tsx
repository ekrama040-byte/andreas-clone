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
    "Making precise, joyful interfaces and the tools to build them, from first sketch to production.",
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