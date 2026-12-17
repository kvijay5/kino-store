import type { Metadata } from "next";
import { Archivo, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { FlowRail } from "@/components/layout/FlowRail";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { KinoShellProvider } from "@/components/layout/KinoShellProvider";
import { ThemeWrapper } from "@/components/layout/ThemeWrapper";
import { Ticker } from "@/components/layout/Ticker";
import { ToastRegion } from "@/components/layout/ToastRegion";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  weight: "variable",
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  variable: "--font-instrument-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "KINO · 35mm Cold-Stored Film Lab & Store",
  description:
    "35mm film stocks preserved in cold storage and shipped fresh from the KINO darkroom.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="darkroom"
      className={`${archivo.variable} ${jetbrainsMono.variable} ${instrumentSerif.variable} antialiased`}
    >
      <body>
        <KinoShellProvider>
          <ThemeWrapper>
            <Ticker />
            <Header />
            <div className="w-full max-w-7xl mx-auto flex-1 flex flex-col lg:flex-row">
              <FlowRail />
              <main
                id="main-content"
                className="flex-1 min-w-0 px-4 py-6 sm:px-6 lg:px-10 lg:py-10"
              >
                {children}
              </main>
            </div>
            <ToastRegion />
            <Footer />
          </ThemeWrapper>
        </KinoShellProvider>
      </body>
    </html>
  );
}
