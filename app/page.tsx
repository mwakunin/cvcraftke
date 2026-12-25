// app/page.tsx
import { Metadata } from "next";
import { Hero } from "@/components/landing/Hero";
import { Features } from "@/components/landing/Features";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Templates } from "@/components/landing/Templates";
import { Testimonials } from "@/components/landing/Testimonials";
import { Pricing } from "@/components/landing/Pricing";
import { FAQ } from "@/components/landing/FAQ";
import { CTA } from "@/components/landing/CTA";
import { Footer } from "@/components/landing/Footer";
import { Navigation } from "@/components/landing/Navigation";

export const metadata: Metadata = {
  title: "CVCraft Kenya - AI-Powered CV & Portfolio Builder",
  description:
    "Create professional, ATS-friendly CVs in minutes. AI-powered content enhancement, beautiful templates, and instant portfolio websites. Join 10,000+ Kenyan job seekers.",
};

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navigation />
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <Templates />
        <Testimonials />
        <Pricing />
        <FAQ />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
