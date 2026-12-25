// components/dashboard/DashboardSidebar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icons } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import type { Session } from "@/lib/auth/auth";
import { Button } from "../ui/button";

interface DashboardSidebarProps {
  user: Session["user"];
  /** Resolved from the subscriptions table — not present on the session. */
  userTier: string;
}

const navigation = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: Icons.layoutDashboard,
  },
  {
    name: "My CVs",
    href: "/dashboard/cvs",
    icon: Icons.fileText,
  },
  {
    name: "Cover Letters",
    href: "/dashboard/cover-letters/new",
    icon: Icons.mail,
  },
  {
    name: "Portfolio Sites",
    href: "/dashboard/portfolios/new",
    icon: Icons.globe,
    badge: "Premium",
  },
];

const secondaryNavigation = [
  {
    name: "Settings",
    href: "/settings",
    icon: Icons.settings,
  },
  {
    name: "Subscription",
    href: "/dashboard/subscription",
    icon: Icons.creditCard,
  },
];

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
          {navigation.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted"
                )}
              >
                <item.icon className="h-5 w-5" />
                <span className="flex-1">{item.name}</span>
                {item.badge && (
                  <Badge variant="secondary" className="text-xs">
                    {item.badge}
                  </Badge>
                )}
              </Link>
            );
          })}
        </div>

        <div className="pt-6 mt-6 border-t space-y-1">
          {secondaryNavigation.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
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
              Unlock all templates, unlimited AI, and portfolio websites
            </p>
            <Link href="/dashboard/subscription">
              <Button size="sm" variant="secondary" className="w-full">
                Upgrade Now
              </Button>
            </Link>
          </div>
        </div>
      )}
    </aside>
  );
}
