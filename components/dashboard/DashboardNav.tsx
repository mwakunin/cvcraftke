// components/dashboard/DashboardNav.tsx
"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Icons } from "@/components/ui/icons";
import { handleSignOut } from "@/lib/auth/client";
import Link from "next/link";
import type { Session } from "@/lib/auth/auth";
import { Badge } from "@/components/ui/badge";
import { PRIMARY_NAVIGATION, SECONDARY_NAVIGATION } from "./navigation";

interface DashboardNavProps {
  user: Session["user"];
  /** Resolved from the subscriptions table — not present on the session. */
  userTier: string;
}

export function DashboardNav({ user, userTier }: DashboardNavProps) {
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center justify-between px-6 lg:px-8">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label="Menu"
            >
              <Icons.menu className="h-5 w-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            {PRIMARY_NAVIGATION.map((item) => (
              <NavigationItem key={item.href} {...item} />
            ))}
            <DropdownMenuSeparator />
            {SECONDARY_NAVIGATION.map((item) => (
              <NavigationItem key={item.href} {...item} />
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Right side */}
        <div className="ml-auto flex items-center gap-4">
          <Button asChild>
            <Link href="/dashboard/cvs/new">
              <Icons.plus className="mr-2 h-4 w-4" />
              New CV
            </Link>
          </Button>

          {/* User menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center gap-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user.image || undefined} />
                  <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                </Avatar>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-medium">{user.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {userTier === "free" ? "Free Plan" : "Premium"}
                  </p>
                </div>
                <Icons.chevronDown className="h-4 w-4 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium">{user.name}</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                  {userTier !== "free" && (
                    <Badge variant="secondary" className="w-fit mt-1">
                      <Icons.crown className="mr-1 h-3 w-3" />
                      Premium
                    </Badge>
                  )}
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/profile" className="cursor-pointer">
                  <Icons.user className="mr-2 h-4 w-4" />
                  Profile
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/settings" className="cursor-pointer">
                  <Icons.settings className="mr-2 h-4 w-4" />
                  Settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/dashboard/subscription" className="cursor-pointer">
                  <Icons.creditCard className="mr-2 h-4 w-4" />
                  Subscription
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <a href="mailto:support@cvcraft.co.ke" className="cursor-pointer">
                  <Icons.helpCircle className="mr-2 h-4 w-4" />
                  Help &amp; Support
                </a>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="cursor-pointer text-destructive focus:text-destructive"
                onClick={handleSignOut}
              >
                <Icons.logOut className="mr-2 h-4 w-4" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}

function NavigationItem({
  name,
  href,
  icon: Icon,
}: (typeof PRIMARY_NAVIGATION)[number]) {
  return (
    <DropdownMenuItem asChild>
      <Link href={href} className="cursor-pointer">
        <Icon className="mr-2 h-4 w-4" />
        {name}
      </Link>
    </DropdownMenuItem>
  );
}
