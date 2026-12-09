/**
 * Layout racine : enveloppe TOUTES les pages de l'application.
 * C'est un Server Component (pas de "use client") : il est rendu côté serveur.
 */
import type { Metadata, Viewport } from "next";
import { Geist_Mono, Inter, Inter_Tight } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const interTight = Inter_Tight({ variable: "--font-inter-tight", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SBR Trading — Journal de trading",
  description: "Journal de trading Forex gratuit pour suivre ta performance et ta discipline",
};

// Adapte l'affichage au mobile (et à l'encoche des iPhone grâce à viewportFit).
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${inter.variable} ${interTight.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-neutral-50 font-sans text-neutral-900">
        {children}
      </body>
    </html>
  );
}
