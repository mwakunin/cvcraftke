// app/layout.tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { PostHogProvider } from "@/lib/analytics/posthog";
import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  // The sharing picture needs a full address, or WhatsApp can't fetch it.
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  ),
  title: {
    default: "CVCraft Kenya - AI-Powered CV & Portfolio Builder",
    template: "%s | CVCraft Kenya",
  },
  description:
    "Create professional, ATS-friendly CVs, cover letters, and portfolio websites with AI. Built for job seekers in Kenya, with payment by M-Pesa.",
  keywords: [
    "CV builder",
    "resume maker",
    "cover letter generator",
    "portfolio website",
    "ATS-friendly",
    "Kenya jobs",
    "AI CV writer",
  ],
  authors: [{ name: "CVCraft Kenya" }],
  creator: "CVCraft Kenya",
  openGraph: {
    type: "website",
    locale: "en_KE",
    url: "https://cvcraft.co.ke",
    title: "CVCraft Kenya - AI-Powered CV & Portfolio Builder",
    description:
      "Create professional, ATS-friendly CVs, cover letters, and portfolio websites with AI.",
    siteName: "CVCraft Kenya",
  },
  twitter: {
    card: "summary_large_image",
    title: "CVCraft Kenya - AI-Powered CV & Portfolio Builder",
    description:
      "Create professional, ATS-friendly CVs, cover letters, and portfolio websites with AI.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <PostHogProvider>
          <Providers>
            {children}
            <Toaster richColors closeButton position="top-right" />
          </Providers>
        </PostHogProvider>
      </body>
    </html>
  );
}
