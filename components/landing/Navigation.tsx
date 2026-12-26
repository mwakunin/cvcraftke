// components/landing/Navigation.tsx
"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icons";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { SECTIONS } from "./sections";

export function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-colors duration-300",
        isMenuOpen
          ? "bg-background border-b"
          : scrolled
            ? "bg-background/80 backdrop-blur-lg border-b"
            : "bg-transparent"
      )}
      onKeyDown={(event) => event.key === "Escape" && closeMenu()}
    >
      <div className="container flex h-16 items-center justify-between gap-2">
        <Link href="/" className="flex items-center space-x-2">
          <Icons.logo className="h-8 w-8" />
          <span className="text-xl font-bold">CVCraft</span>
        </Link>

        <nav aria-label="Main" className="hidden md:flex items-center space-x-6">
          {SECTIONS.map(({ name, href }) => (
            <Link
              key={href}
              href={href}
              className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              {name}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 md:gap-4">
          <Button asChild variant="ghost" className="hidden md:inline-flex">
            <Link href="/login">Sign In</Link>
          </Button>
          <Button asChild>
            <Link href="/register">Get Started Free</Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label="Menu"
            aria-expanded={isMenuOpen}
            aria-controls="phone-menu"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <Icons.x /> : <Icons.menu />}
          </Button>
        </div>
      </div>

      <nav
        id="phone-menu"
        aria-label="Menu"
        hidden={!isMenuOpen}
        className="container border-t py-2 md:hidden"
      >
        {[...SECTIONS, { name: "Sign In", href: "/login" }].map(
          ({ name, href }) => (
            <Link
              key={href}
              href={href}
              onClick={closeMenu}
              className="block py-3 font-medium"
            >
              {name}
            </Link>
          )
        )}
      </nav>
    </header>
  );
}
