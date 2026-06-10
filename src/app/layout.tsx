import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Providers from "./providers";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "College Discovery Platform",
  description: "Search, compare, and bookmark colleges across India with real-time statistics.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
      data-scroll-behavior="smooth"
    >
      <body className="min-h-full flex flex-col bg-[#FAFCFF] text-text-primary relative overflow-x-hidden">
        {/* Floating animated ambient background glows */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none">
          <div className="glow-blob glow-blob-1" />
          <div className="glow-blob glow-blob-2" />
          <div className="glow-blob glow-blob-3" />
        </div>
        <div className="relative z-10 flex flex-col min-h-screen w-full">
          <Providers>
            {children}
          </Providers>
        </div>
      </body>
    </html>
  );
}

