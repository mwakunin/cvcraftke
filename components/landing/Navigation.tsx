// components/landing/Navigation.tsx
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { DESIGNS, PRICES, QUESTIONS } from "./sections";

/** Four links, and two on a phone: short enough not to need a menu. */
export function Navigation() {
  return (
    <div className="bg-highlight">
      <header className="page-width flex min-h-[68px] items-center justify-between gap-4">
        <Logo />
        <nav aria-label="Main" className="flex gap-6">
          <Link href={DESIGNS.href} className="quiet-link max-laptop:hidden">
            {DESIGNS.name}
          </Link>
          <Link href={PRICES.href} className="quiet-link">
            {PRICES.name}
          </Link>
          <Link href={QUESTIONS.href} className="quiet-link max-laptop:hidden">
            {QUESTIONS.name}
          </Link>
          <Link href="/login" className="quiet-link">
            Sign in
          </Link>
        </nav>
      </header>
    </div>
  );
}
