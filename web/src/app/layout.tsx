import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import SessionControls from "@/components/SessionControls";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Prepwise | Interview preparation",
  description: "Organize interview questions, study focused topics, and practice with confidence.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="app-body">
        <header className="site-header">
          <div className="site-header-inner">
            <Link href="/" className="brand" aria-label="Prepwise home">
              <span className="brand-mark" aria-hidden="true">P</span>
              <span>
                Prepwise
                <span className="brand-caption block">Interview preparation, made focused</span>
              </span>
            </Link>
            <nav className="header-actions" aria-label="Account and library">
              <Link href="/" className="header-link">Browse library</Link>
              <Link href="/experiences" className="header-link">Experiences</Link>
              <Suspense fallback={null}>
                <SessionControls />
              </Suspense>
            </nav>
          </div>
        </header>
        <div className="site-main">{children}</div>
        <footer className="site-footer">
          <div className="site-footer-inner">A little practice today can make a big difference tomorrow.</div>
        </footer>
      </body>
    </html>
  );
}
