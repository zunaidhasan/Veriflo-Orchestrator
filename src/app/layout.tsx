import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SaaSProvider } from "@/context/saas-context";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Veriflo Orchestrator | The AI Operating System for Home-Care Agencies",
  description: "Veriflo automates the intake pipeline while hard-locking compliance at the edge. Stop chasing signatures and secure billing before care begins.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-slate-50 text-slate-900 font-sans flex flex-col">
        <SaaSProvider>
          {children}
        </SaaSProvider>
      </body>
    </html>
  );
}

