// components/dashboard/StatsCards.tsx
"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Icons } from "@/components/ui/icons";
import { motion } from "framer-motion";

interface StatsCardsProps {
  stats: {
    cvs: number;
    coverLetters: number;
    aiUsage: number;
    portfolios: number;
  };
  userTier: string;
}

export function StatsCards({ stats, userTier }: StatsCardsProps) {
  const cards = [
    {
      title: "Total CVs",
      value: stats.cvs,
      icon: Icons.fileText,
      description: "CVs created",
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
    },
    {
      title: "Cover Letters",
      value: stats.coverLetters,
      icon: Icons.mail,
      description: "Letters generated",
      color: "text-green-500",
      bgColor: "bg-green-500/10",
    },
    {
      title: "AI Enhancements",
      value: stats.aiUsage,
      icon: Icons.sparkles,
      description: userTier === "free" ? "3 a day on the free plan" : "Used so far",
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
    },
    {
      title: "Portfolio Sites",
      value: stats.portfolios,
      icon: Icons.globe,
      description: userTier === "free" ? "Part of Premium" : "Sites created",
      color: "text-orange-500",
      bgColor: "bg-orange-500/10",
    },
  ];

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, index) => (
        <motion.div
          key={card.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.1 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">
                    {card.title}
                  </p>
                  <p className="text-3xl font-bold">{card.value}</p>
                  <p className="text-xs text-muted-foreground">
                    {card.description}
                  </p>
                </div>
                <div className={`${card.bgColor} p-3 rounded-lg`}>
                  <card.icon className={`h-5 w-5 ${card.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
