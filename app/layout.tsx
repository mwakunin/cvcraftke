// app/layout.tsx
import type { Metadata } from "next";
import { Familjen_Grotesk } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { PostHogProvider } from "@/lib/analytics/posthog";
import { PRODUCTS, formatKes } from "@/lib/plans";
import { Providers } from "./providers";

// `subsets` only says what to load ahead. The files for letters like ĩ and ũ are
// fetched when a page has one.
const familjen = Familjen_Grotesk({
  subsets: ["latin"],
  variable: "--font-familjen",
});

const TITLE = "CVCraft Kenya: make your CV on your phone";
const DESCRIPTION = `Write your CV straight onto the page. CVCraft lays it out and helps with the wording. Free to make and download, and KES ${formatKes(PRODUCTS.single_cv.amountKes)} by M-Pesa takes the watermark off.`;

export const metadata: Metadata = {
  // The sharing picture needs a full address, or WhatsApp can't fetch it.
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  ),
  title: {
    default: TITLE,
    template: "%s | CVCraft Kenya",
  },
  description: DESCRIPTION,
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
    title: TITLE,
    description: DESCRIPTION,
    siteName: "CVCraft Kenya",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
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
    <html lang="en" className={familjen.variable}>
      <body>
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
