// app/(legal)/layout.tsx
import { Navigation } from "@/components/landing/Navigation";
import { Footer } from "@/components/landing/Footer";
import { SUPPORT_EMAIL } from "@/lib/support";

export default function LegalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Navigation />
      <main className="page-width py-[clamp(36px,6vw,72px)]">
        <article className="max-w-[68ch] space-y-5">{children}</article>
        <p className="mt-12 text-muted-foreground">
          Questions about this page? Email{" "}
          <a href={`mailto:${SUPPORT_EMAIL}`} className="text-primary underline">
            {SUPPORT_EMAIL}
          </a>
          .
        </p>
      </main>
      <Footer />
    </>
  );
}
