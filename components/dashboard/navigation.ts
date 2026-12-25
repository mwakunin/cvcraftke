import { Icons } from "@/components/ui/icons";

/** Used by the sidebar and by the menu that replaces it on small screens. */
export const PRIMARY_NAVIGATION = [
  { name: "Dashboard", href: "/dashboard", icon: Icons.layoutDashboard },
  { name: "My CVs", href: "/dashboard/cvs", icon: Icons.fileText },
  { name: "Cover letters", href: "/dashboard/cover-letters", icon: Icons.mail },
  { name: "Portfolio sites", href: "/dashboard/portfolios", icon: Icons.globe },
  { name: "Analytics", href: "/dashboard/analytics", icon: Icons.trendingUp },
];

export const SECONDARY_NAVIGATION = [
  { name: "Settings", href: "/settings", icon: Icons.settings },
  {
    name: "Subscription",
    href: "/dashboard/subscription",
    icon: Icons.creditCard,
  },
];

/** `/dashboard` is a prefix of everything, so it only matches itself. */
export function isCurrent(href: string, pathname: string): boolean {
  return (
    pathname === href ||
    (href !== "/dashboard" && pathname.startsWith(`${href}/`))
  );
}
