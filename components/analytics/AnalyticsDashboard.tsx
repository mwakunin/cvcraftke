// components/analytics/AnalyticsDashboard.tsx
"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Icons } from "@/components/ui/icons";
import { StatsCard } from "./StatsCard";
import { ActivityChart } from "./ActivityChart";
import { PortfolioAnalytics } from "./PortfolioAnalytics";
import { AIUsageChart } from "./AIUsageChart";
import { RecentActivity } from "./RecentActivity";

interface AnalyticsDashboardProps {
  stats: {
    cvs: number;
    coverLetters: number;
    portfolios: number;
    aiUsage: number;
    portfolioViews: number;
  };
  recentActivity: Array<{
    id: string;
    title: string;
    updatedAt: Date;
    createdAt: Date;
    atsScore: number | null;
  }>;
  aiUsageByDay: Array<{ date: string; count: number }>;
}

export function AnalyticsDashboard({
  stats,
  recentActivity,
  aiUsageByDay,
}: AnalyticsDashboardProps) {
  const [timeRange, setTimeRange] = useState("30");

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Analytics</h1>
          <p className="text-muted-foreground mt-2">
            Track your CV performance and engagement
          </p>
        </div>

        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">Last 7 days</SelectItem>
            <SelectItem value="30">Last 30 days</SelectItem>
            <SelectItem value="90">Last 90 days</SelectItem>
            <SelectItem value="365">Last year</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Stats Overview */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatsCard
          title="CVs Created"
          value={stats.cvs}
          icon={Icons.fileText}
          description="Total CVs"
          trend={null}
        />
        <StatsCard
          title="Cover Letters"
          value={stats.coverLetters}
          icon={Icons.mail}
          description="Generated"
          trend={null}
        />
        <StatsCard
          title="Portfolio Views"
          value={stats.portfolioViews}
          icon={Icons.eye}
          description="Total views"
          trend={{ value: 12, isPositive: true }}
        />
        <StatsCard
          title="AI Enhancements"
          value={stats.aiUsage}
          icon={Icons.sparkles}
          description="Used"
          trend={null}
        />
        <StatsCard
          title="Portfolios"
          value={stats.portfolios}
          icon={Icons.globe}
          description="Active sites"
          trend={null}
        />
      </div>

      {/* Main Content */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="portfolios">Portfolio Performance</TabsTrigger>
          <TabsTrigger value="ai-usage">AI Usage</TabsTrigger>
          <TabsTrigger value="activity">Recent Activity</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Activity Overview</CardTitle>
                <CardDescription>
                  Your content creation activity over time
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ActivityChart data={aiUsageByDay} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Stats</CardTitle>
                <CardDescription>Key metrics at a glance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-blue-500/10 flex items-center justify-center">
                        <Icons.trendingUp className="h-5 w-5 text-blue-500" />
                      </div>
                      <div>
                        <p className="font-medium">Average ATS Score</p>
                        <p className="text-sm text-muted-foreground">
                          Across all CVs
                        </p>
                      </div>
                    </div>
                    <span className="text-2xl font-bold">87%</span>
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-green-500/10 flex items-center justify-center">
                        <Icons.checkCircle className="h-5 w-5 text-green-500" />
                      </div>
                      <div>
                        <p className="font-medium">Completion Rate</p>
                        <p className="text-sm text-muted-foreground">
                          Profile completeness
                        </p>
                      </div>
                    </div>
                    <span className="text-2xl font-bold">94%</span>
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-purple-500/10 flex items-center justify-center">
                        <Icons.download className="h-5 w-5 text-purple-500" />
                      </div>
                      <div>
                        <p className="font-medium">Downloads</p>
                        <p className="text-sm text-muted-foreground">
                          This month
                        </p>
                      </div>
                    </div>
                    <span className="text-2xl font-bold">23</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Portfolio Performance Tab */}
        <TabsContent value="portfolios" className="space-y-6">
          <PortfolioAnalytics timeRange={timeRange} />
        </TabsContent>

        {/* AI Usage Tab */}
        <TabsContent value="ai-usage" className="space-y-6">
          <AIUsageChart data={aiUsageByDay} timeRange={timeRange} />
        </TabsContent>

        {/* Recent Activity Tab */}
        <TabsContent value="activity" className="space-y-6">
          <RecentActivity activities={recentActivity} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
