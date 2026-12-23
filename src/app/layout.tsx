import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ThemeProvider from "@/providers/theme-provider";
import ThemedToaster from "@/components/feedback/themed-toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "EcoCycle | Smart Waste Collection & Recycling",
    template: "%s | EcoCycle",
  },
  description:
    "EcoCycle is a smart waste collection and recycling platform that connects customers, collection operators, and administrators for sustainable waste management.",
  applicationName: "EcoCycle",
  keywords: [
    "EcoCycle",
    "Waste Management",
    "Waste Collection",
    "Recycling",
    "Smart Waste Management",
  ],
  authors: [{ name: "EcoCycle" }],
  robots: {
    index: true,
    follow: true,
  },
};

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col font-sans">
        <ThemeProvider>
          {children}
          <ThemedToaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
