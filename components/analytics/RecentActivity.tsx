// components/analytics/RecentActivity.tsx
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Icons } from "@/components/ui/icons";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";

interface RecentActivityProps {
  activities: Array<{
    id: string;
    title: string;
    updatedAt: Date;
    createdAt: Date;
    atsScore: number | null;
  }>;
}

export function RecentActivity({ activities }: RecentActivityProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>Your latest actions and updates</CardDescription>
      </CardHeader>
      <CardContent>
        {activities.length > 0 ? (
          <div className="space-y-4">
            {activities.map((activity) => (
              <div
                key={activity.id}
                className="flex items-center gap-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Icons.fileText className="h-5 w-5 text-primary" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Link
                      href={`/dashboard/cvs/${activity.id}`}
                      className="font-medium hover:text-primary transition-colors"
                    >
                      {activity.title}
                    </Link>
                    {activity.atsScore && activity.atsScore >= 80 && (
                      <Badge variant="secondary" className="text-xs">
                        <Icons.check className="mr-1 h-3 w-3" />
                        ATS {activity.atsScore}%
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Created{" "}
                    {formatDistanceToNow(new Date(activity.createdAt), {
                      addSuffix: true,
                    })}
                  </p>
                </div>

                <Link href={`/dashboard/cvs/${activity.id}/edit`}>
                  <Icons.arrowRight className="h-5 w-5 text-muted-foreground hover:text-primary transition-colors" />
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <Icons.inbox className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No recent activity</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
