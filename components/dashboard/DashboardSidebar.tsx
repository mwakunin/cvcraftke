// components/dashboard/DashboardSidebar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icons } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  isCurrent,
  PRIMARY_NAVIGATION,
  SECONDARY_NAVIGATION,
} from "./navigation";

interface DashboardSidebarProps {
  /** Resolved from the subscriptions table — not present on the session. */
  userTier: string;
}

export function DashboardSidebar({ userTier }: DashboardSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:border-r bg-muted/50">
      {/* Logo */}
      <div className="p-6 border-b">
        <Link href="/dashboard" className="flex items-center space-x-2">
          <Icons.logo className="h-8 w-8" />
          <span className="text-xl font-bold">CVCraft</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        <div className="space-y-1">
          {PRIMARY_NAVIGATION.map((item) => {
            const isActive = isCurrent(item.href, pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted"
                )}
              >
                <item.icon className="h-5 w-5" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </div>

        <div className="pt-6 mt-6 border-t space-y-1">
          {SECONDARY_NAVIGATION.map((item) => {
            const isActive = isCurrent(item.href, pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted"
                )}
              >
                <item.icon className="h-5 w-5" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Upgrade CTA */}
      {userTier === "free" && (
        <div className="p-4 border-t">
          <div className="bg-gradient-to-br from-primary to-blue-600 text-primary-foreground rounded-lg p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Icons.crown className="h-5 w-5" />
              <span className="font-semibold">Upgrade to Premium</span>
            </div>
            <p className="text-sm opacity-90">
              All templates, more AI, and portfolio websites
            </p>
            <Button asChild size="sm" variant="secondary" className="w-full">
              <Link href="/dashboard/subscription">See plans</Link>
            </Button>
          </div>
        </div>
      )}
    </aside>
  );
}
