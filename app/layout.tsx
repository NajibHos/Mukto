"use client";

import { useEffect } from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/theme-provider";
import Header from "@/components/header";
import BottomNav from "@/components/bottom-nav";

const geistHeading = Geist({ subsets: ["latin"], variable: "--font-heading" });

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Mukto",
  description: "A step ahead to quit nicotine addiction.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {

  // Register service worker for offline support
  useEffect(() => {

    // Only register the service worker in production and if the browser supports it
    if (
      process.env.NODE_ENV !== "production" ||
      !("serviceWorker" in navigator)
    )
      return;

      // Register the service worker and cache the main pages and assets
    navigator.serviceWorker
      .register("/sw.js")
      .then(() => navigator.serviceWorker.ready)
      .then(() => {
        const urls = performance
          .getEntriesByType("resource")
          .map((r) => r.name)
          .filter((u) => u.includes("/_next/static"));
        return caches.open("mukto-v1").then((c) => c.addAll(urls));
      })
      .catch(() => {});
    navigator.storage?.persist?.();

  }, []);

  return (
    <html
      lang="en"
      className={cn(
        "h-full",
        "antialiased",
        geistSans.variable,
        geistMono.variable,
        "font-sans",
        inter.variable,
        geistHeading.variable,
      )}
    >
      <body className="min-h-full w-full flex flex-col relative">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <Header />
          <main className="h-auto w-full">
            {children}
            <Toaster position="top-center" />
          </main>
          <BottomNav />
        </ThemeProvider>
      </body>
    </html>
  );
}
