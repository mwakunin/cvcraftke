// components/dashboard/ActivityFeed.tsx
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Icons } from "@/components/ui/icons";
import { formatDistanceToNow } from "date-fns";

interface Activity {
  id: string;
  type: "cv_created" | "cv_updated" | "cover_letter" | "ai_enhancement" | "download";
  title: string;
  description: string;
  timestamp: Date;
  icon: keyof typeof Icons;
  color: string;
}

interface ActivityFeedProps {
  activities: Activity[];
}

export function ActivityFeed({ activities }: ActivityFeedProps) {

  const getIcon = (iconName: keyof typeof Icons) => {
    const IconComponent = Icons[iconName];
    return IconComponent;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>
          Your latest actions and updates
        </CardDescription>
      </CardHeader>
      <CardContent>
        {activities.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4">
            Nothing yet. Create a CV and your activity will show up here.
          </p>
        ) : (
        <div className="space-y-4">
          {activities.map((activity, index) => {
            const Icon = getIcon(activity.icon);
            return (
              <div
                key={activity.id}
                className="flex gap-4"
              >
                <div className="relative">
                  <div className={`h-10 w-10 rounded-full bg-muted flex items-center justify-center`}>
                    <Icon className={`h-5 w-5 ${activity.color}`} />
                  </div>
                  {index < activities.length - 1 && (
                    <div className="absolute top-10 left-1/2 -translate-x-1/2 w-px h-6 bg-border" />
                  )}
                </div>

                <div className="flex-1 pb-6">
                  <p className="font-medium text-sm">{activity.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {activity.description}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {formatDistanceToNow(activity.timestamp, { addSuffix: true })}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
        )}
      </CardContent>
    </Card>
  );
}
