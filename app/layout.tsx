import type { Metadata } from "next";
import { Bricolage_Grotesque, Inter, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { HauptNavigation } from "@/components/nav/HauptNavigation";
import { EbbeProvider } from "@/context/EbbeContext";

// Nur die im UI tatsächlich verwendeten Schriftschnitte laden (statt der vollen
// Variable-Font-Bandbreite) — spart Transfergröße ohne sichtbaren Unterschied.
const bricolageGrotesque = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["500", "600"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400"],
});

export const metadata: Metadata = {
  title: "Ebbe",
  description: "Am Monatsende weißt du, warum.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="de"
      className={`${bricolageGrotesque.variable} ${inter.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-screen bg-offwhite pb-16 font-body text-petrol antialiased md:pb-0">
        <EbbeProvider>
          <HauptNavigation />
          <main className="mx-auto max-w-5xl px-4 py-6 md:py-10">
            {children}
          </main>
        </EbbeProvider>
      </body>
    </html>
  );
}
