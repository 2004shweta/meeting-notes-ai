import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "AI Meeting Notes Summarizer | Professional Transcript Analysis",
  description: "Transform lengthy meeting transcripts into concise, actionable summaries with AI-powered intelligence. Customize prompts, edit results, and share insights seamlessly.",
  keywords: ["AI", "meeting notes", "transcript", "summarizer", "productivity", "business tools"],
  authors: [{ name: "AI Meeting Notes Team" }],
  creator: "AI Meeting Notes Summarizer",
  publisher: "AI Meeting Notes Summarizer",
  robots: "index, follow",
  openGraph: {
    title: "AI Meeting Notes Summarizer",
    description: "Transform lengthy meeting transcripts into concise, actionable summaries with AI-powered intelligence.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Meeting Notes Summarizer",
    description: "Transform lengthy meeting transcripts into concise, actionable summaries with AI-powered intelligence.",
  },
  viewport: "width=device-width, initial-scale=1",
  themeColor: "#3b82f6",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/favicon.svg" />
        <meta name="theme-color" content="#3b82f6" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased font-sans`}
      >
        {children}
      </body>
    </html>
  );
}
