// app/(legal)/layout.tsx
import Link from "next/link";
import { Navigation } from "@/components/landing/Navigation";
import { Footer } from "@/components/landing/Footer";

export default function LegalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Navigation />
      <main className="container max-w-3xl py-16">
        <article className="prose-legal space-y-6">{children}</article>
        <p className="mt-12 text-sm text-muted-foreground">
          Questions about this page? Email{" "}
          <Link href="mailto:support@cvcraft.co.ke" className="underline">
            support@cvcraft.co.ke
          </Link>
          .
        </p>
      </main>
      <Footer />
    </>
  );
}
