import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Clipper Bot - AI-Powered Video Clipping Platform",
  description: "Create viral clips from YouTube and TikTok videos with AI-powered face detection, viral hook analysis, and auto subtitles.",
  keywords: ["video clipper", "AI", "YouTube", "TikTok", "viral clips", "face detection", "auto subtitle"],
  authors: [{ name: "Clipper Bot Team" }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "Clipper Bot",
    description: "AI-Powered Video Clipping Platform",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
