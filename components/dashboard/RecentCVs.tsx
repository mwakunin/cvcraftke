// components/dashboard/RecentCVs.tsx
"use client";

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Icons } from "@/components/ui/icons";
import { formatDistanceToNow } from "date-fns";

interface CV {
  id: string;
  title: string;
  templateId: string;
  updatedAt: Date;
  atsScore: number | null;
}

interface RecentCVsProps {
  cvs: CV[];
}

export function RecentCVs({ cvs }: RecentCVsProps) {
  if (cvs.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Your CVs</CardTitle>
          <CardDescription>
            You haven&apos;t created any CVs yet
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mb-4">
              <Icons.fileText className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-lg mb-2">No CVs yet</h3>
            <p className="text-sm text-muted-foreground mb-6 max-w-sm">
              Create your first professional CV in minutes with our AI-powered builder
            </p>
            <Link href="/dashboard/cvs/new">
              <Button>
                <Icons.plus className="mr-2 h-4 w-4" />
                Create Your First CV
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Recent CVs</CardTitle>
          <CardDescription>
            Your most recently updated CVs
          </CardDescription>
        </div>
        <Link href="/dashboard/cvs">
          <Button variant="ghost" size="sm">
            View All
            <Icons.arrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {cvs.map((cv) => (
            <div
              key={cv.id}
              className="flex items-center justify-between gap-2 p-4 border rounded-lg hover:bg-muted/50 transition-colors"
            >
              <div className="flex min-w-0 flex-1 items-center gap-4">
                <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 sm:flex">
                  <Icons.fileText className="h-6 w-6 text-primary" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Link
                      href={`/dashboard/cvs/${cv.id}`}
                      className="truncate font-semibold hover:underline"
                    >
                      {cv.title}
                    </Link>
                    {cv.atsScore && cv.atsScore >= 80 && (
                      <Badge variant="secondary" className="shrink-0 text-xs">
                        <Icons.check className="mr-1 h-3 w-3" />
                        ATS {cv.atsScore}%
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Updated {formatDistanceToNow(new Date(cv.updatedAt), { addSuffix: true })}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button asChild variant="ghost" size="sm">
                  <Link href={`/dashboard/cvs/${cv.id}/edit`}>Edit</Link>
                </Button>
                <Button asChild variant="ghost" size="icon">
                  <a
                    href={`/api/cv/${cv.id}/download`}
                    download
                    aria-label={`Download ${cv.title}`}
                  >
                    <Icons.download className="h-4 w-4" />
                  </a>
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
