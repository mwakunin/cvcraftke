// components/dashboard/QuickActions.tsx
"use client";

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icons";

export function QuickActions() {
  const actions = [
    {
      title: "Create New CV",
      description: "Start from scratch or import data",
      icon: Icons.filePlus,
      href: "/dashboard/cvs/new",
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
    },
    {
      title: "Generate Cover Letter",
      description: "AI-powered personalized letters",
      icon: Icons.mailPlus,
      href: "/dashboard/cover-letters/new",
      color: "text-green-500",
      bgColor: "bg-green-500/10",
    },
    {
      title: "Browse Templates",
      description: "Choose from 15+ designs",
      icon: Icons.layout,
      href: "/dashboard/templates",
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
    },
    {
      title: "Create Portfolio",
      description: "Build your online presence",
      icon: Icons.globe,
      href: "/dashboard/portfolios/new",
      color: "text-orange-500",
      bgColor: "bg-orange-500/10",
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
        <CardDescription>
          Get started with your job search essentials
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid sm:grid-cols-2 gap-4">
          {actions.map((action) => (
            <Link key={action.title} href={action.href}>
              <Button
                variant="outline"
                className="w-full h-auto p-4 flex flex-col items-start gap-3 hover:border-primary"
              >
                <div className={`${action.bgColor} p-2 rounded-lg`}>
                  <action.icon className={`h-5 w-5 ${action.color}`} />
                </div>
                <div className="text-left">
                  <p className="font-semibold">{action.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {action.description}
                  </p>
                </div>
              </Button>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
