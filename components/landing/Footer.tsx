// components/landing/Footer.tsx
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PRICES, QUESTIONS } from "./sections";

const LINKS = [
  PRICES,
  QUESTIONS,
  { name: "Privacy", href: "/privacy" },
  { name: "Terms", href: "/terms" },
  { name: "Refunds", href: "/refund" },
];

export function Footer() {
  return (
    <footer className="bg-highlight">
      <div className="page-width flex flex-col gap-11 pt-[clamp(44px,6vw,76px)] pb-7">
        <div className="flex flex-wrap items-center justify-between gap-x-12 gap-y-6">
          <h2 className="text-[clamp(38px,5.6vw,72px)] leading-[0.95] font-bold tracking-[-0.03em] text-balance">
            Start with your name.
          </h2>
          <Button size="lg" className="w-full laptop:w-[260px]" asChild>
            <Link href="/register">Start my CV</Link>
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-x-[26px]">
          <span className="mr-auto font-bold">CVCraft Kenya</span>
          {LINKS.map(({ name, href }) => (
            <Link key={href} href={href} className="quiet-link">
              {name}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
