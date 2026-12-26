// app/page.tsx
import { FAQ } from "@/components/landing/FAQ";
import { Features } from "@/components/landing/Features";
import { Footer } from "@/components/landing/Footer";
import { Hero } from "@/components/landing/Hero";
import { Navigation } from "@/components/landing/Navigation";
import { Pricing } from "@/components/landing/Pricing";
import { Templates } from "@/components/landing/Templates";
import { Wording } from "@/components/landing/Wording";

export default function LandingPage() {
  return (
    <>
      <Navigation />
      <main>
        <Hero />
        <Wording />
        <Templates />
        <Pricing />
        <Features />
        <FAQ />
      </main>
      <Footer />
    </>
  );
}
