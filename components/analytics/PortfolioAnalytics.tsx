// components/analytics/PortfolioAnalytics.tsx
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Icons } from "@/components/ui/icons";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import Link from "next/link";

type PortfolioRow = typeof import("@/lib/db/schema").portfolios.$inferSelect;

interface AnalyticsData {
  summary: {
    totalViews: number;
    contactFormSubmissions: number;
    resumeDownloads: number;
    conversionRate: string | number;
  };
  charts: { viewsByDay: Array<{ date: string; count: number }> };
  topReferrers: Array<{ referrer: string | null; count: number }>;
  recentEvents: Array<{
    id: string;
    event: string;
    referrer: string | null;
    createdAt: string;
  }>;
}

interface PortfolioAnalyticsProps {
  timeRange: string;
}

export function PortfolioAnalytics({ timeRange }: PortfolioAnalyticsProps) {
  const [portfolios, setPortfolios] = useState<PortfolioRow[]>([]);
  const [selectedPortfolio, setSelectedPortfolio] = useState<string | null>(null);
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    async function loadPortfolios() {
      try {
        const response = await fetch("/api/portfolio");
        if (response.ok) {
          const data = await response.json();
          if (ignore) return;
          setPortfolios(data);
          if (data.length > 0) {
            setSelectedPortfolio(data[0].id);
          }
        }
      } catch (error) {
        console.error("Error fetching portfolios:", error);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadPortfolios();
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (!selectedPortfolio) return;
    let ignore = false;

    async function loadAnalytics() {
      try {
        const response = await fetch(
          `/api/analytics/portfolio/${selectedPortfolio}?days=${timeRange}`
        );
        if (response.ok) {
          const data = await response.json();
          if (!ignore) setAnalyticsData(data);
        }
      } catch (error) {
        console.error("Error fetching analytics:", error);
      }
    }

    loadAnalytics();
    return () => {
      ignore = true;
    };
  }, [selectedPortfolio, timeRange]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Icons.spinner className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (portfolios.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Icons.globe className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="font-semibold text-lg mb-2">No Portfolios Yet</h3>
          <p className="text-muted-foreground text-center mb-6">
            Create a portfolio website to start tracking visitor analytics
          </p>
          <Link
            href="/dashboard/portfolios/new"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <Icons.plus className="mr-2 h-4 w-4" />
            Create Portfolio
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Portfolio Selector */}
      <div className="flex items-center gap-4 overflow-x-auto pb-2">
        {portfolios.map((portfolio) => (
          <button
            key={portfolio.id}
            onClick={() => setSelectedPortfolio(portfolio.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-all whitespace-nowrap ${
              selectedPortfolio === portfolio.id
                ? "border-primary bg-primary/10"
                : "hover:border-primary/50"
            }`}
          >
            <Icons.globe className="h-4 w-4" />
            <span className="font-medium">{portfolio.subdomain}</span>
            {portfolio.isPublished && (
              <Badge variant="secondary" className="text-xs">
                Live
              </Badge>
            )}
          </button>
        ))}
      </div>

      {analyticsData && (
        <>
          {/* Summary Cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Total Views
                    </p>
                    <p className="text-3xl font-bold mt-2">
                      {analyticsData.summary.totalViews}
                    </p>
                  </div>
                  <Icons.eye className="h-8 w-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Contact Forms
                    </p>
                    <p className="text-3xl font-bold mt-2">
                      {analyticsData.summary.contactFormSubmissions}
                    </p>
                  </div>
                  <Icons.mail className="h-8 w-8 text-green-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Resume Downloads
                    </p>
                    <p className="text-3xl font-bold mt-2">
                      {analyticsData.summary.resumeDownloads}
                    </p>
                  </div>
                  <Icons.download className="h-8 w-8 text-purple-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Conversion Rate
                    </p>
                    <p className="text-3xl font-bold mt-2">
                      {analyticsData.summary.conversionRate}%
                    </p>
                  </div>
                  <Icons.trendingUp className="h-8 w-8 text-orange-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Views Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Views Over Time</CardTitle>
              <CardDescription>
                Daily portfolio views for the last {timeRange} days
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={analyticsData.charts.viewsByDay}>
                  <defs>
                    <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor="hsl(var(--primary))"
                        stopOpacity={0.3}
                      />
                      <stop
                        offset="95%"
                        stopColor="hsl(var(--primary))"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis
                    dataKey="date"
                    className="text-xs"
                    tick={{ fill: "hsl(var(--muted-foreground))" }}
                  />
                  <YAxis
                    className="text-xs"
                    tick={{ fill: "hsl(var(--muted-foreground))" }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--background))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="count"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorViews)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Top Referrers */}
          <Card>
            <CardHeader>
              <CardTitle>Top Referrers</CardTitle>
              <CardDescription>Where your visitors are coming from</CardDescription>
            </CardHeader>
            <CardContent>
              {analyticsData.topReferrers.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Source</TableHead>
                      <TableHead className="text-right">Visits</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {analyticsData.topReferrers.map((referrer, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">
                          {referrer.referrer || "Direct"}
                        </TableCell>
                        <TableCell className="text-right">{referrer.count}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No referrer data yet
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Events */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest visitor interactions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analyticsData.recentEvents.slice(0, 10).map((event) => (
                  <div
                    key={event.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      {event.event === "view" && (
                        <Icons.eye className="h-5 w-5 text-blue-500" />
                      )}
                      {event.event === "contact_form" && (
                        <Icons.mail className="h-5 w-5 text-green-500" />
                      )}
                      {event.event === "resume_download" && (
                        <Icons.download className="h-5 w-5 text-purple-500" />
                      )}
                      <div>
                        <p className="font-medium capitalize">
                          {event.event.replace("_", " ")}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(event.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    {event.referrer && (
                      <Badge variant="outline" className="text-xs">
                        From: {new URL(event.referrer).hostname}
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
