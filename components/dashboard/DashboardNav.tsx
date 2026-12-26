"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/Logo";
import { cn } from "@/lib/utils";

interface Section {
  name: string;
  /** For the tab bar, where there is room for one word. */
  short?: string;
  href: string;
  /** Pages that belong here without being under `href`. */
  also?: string[];
  icon: ReactNode;
}

const SECTIONS: Section[] = [
  {
    name: "CVs",
    href: "/dashboard",
    also: ["/dashboard/cvs"],
    icon: <path d="M5 2h9l5 5v15H5zM9 12h6M9 16h6" />,
  },
  {
    name: "Cover letters",
    short: "Letters",
    href: "/dashboard/cover-letters",
    icon: <path d="M3 5h18v14H3zM3 6l9 7 9-7" />,
  },
  {
    name: "Website",
    href: "/dashboard/portfolios",
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18" />
      </>
    ),
  },
  {
    name: "Account",
    href: "/account",
    also: [
      "/profile",
      "/settings",
      "/dashboard/subscription",
      "/dashboard/analytics",
    ],
    icon: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c1-5 4-7 8-7s7 2 8 7" />
      </>
    ),
  },
];

const isUnder = (pathname: string, path: string) =>
  pathname === path || pathname.startsWith(`${path}/`);

function currentOf({ href, also = [] }: Section, pathname: string) {
  if (pathname === href) return "page";
  // Everything is under /dashboard, so that one only matches itself.
  const paths = href === "/dashboard" ? also : [href, ...also];
  return paths.some((path) => isUnder(pathname, path)) || undefined;
}

export function DashboardHeader() {
  const pathname = usePathname();

  return (
    <header className="border-b bg-background">
      <div className="page-width flex min-h-17 items-center gap-10">
        <Logo href="/dashboard" />
        <nav aria-label="Main" className="flex flex-1 gap-7 max-laptop:hidden">
          {SECTIONS.map((section) => (
            <Link
              key={section.href}
              href={section.href}
              aria-current={currentOf(section, pathname)}
              className="quiet-link last:ml-auto aria-[current]:text-primary aria-[current]:shadow-[inset_0_-3px_0_var(--primary)]"
            >
              {section.name}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

/** Not in the wizard, which has its own buttons down there. */
const WIZARD = /^\/dashboard\/cvs\/(new|[^/]+\/edit)$/;

export function DashboardTabs() {
  const pathname = usePathname();
  if (WIZARD.test(pathname)) return null;

  return (
    <nav
      aria-label="Main"
      data-tab-bar
      className="sticky bottom-0 z-40 grid grid-cols-4 border-t bg-background pb-[env(safe-area-inset-bottom)] laptop:hidden"
    >
      {SECTIONS.map((section) => (
        <Link
          key={section.href}
          href={section.href}
          aria-current={currentOf(section, pathname)}
          className={cn(
            "flex min-h-[62px] flex-col items-center justify-center gap-[3px] text-[15px] leading-tight font-medium text-muted-foreground",
            "-outline-offset-3 aria-[current]:text-primary aria-[current]:shadow-[inset_0_3px_0_var(--primary)]"
          )}
        >
          <svg
            aria-hidden="true"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          >
            {section.icon}
          </svg>
          {section.short ?? section.name}
        </Link>
      ))}
    </nav>
  );
}
