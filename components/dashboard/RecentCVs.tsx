// components/dashboard/RecentCVs.tsx
"use client";

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
              className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-center gap-4 flex-1">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Icons.fileText className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-semibold truncate">{cv.title}</h4>
                    {cv.atsScore && cv.atsScore >= 80 && (
                      <Badge variant="secondary" className="text-xs">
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
                <Link href={`/dashboard/cvs/${cv.id}/edit`}>
                  <Button variant="ghost" size="sm">
                    <Icons.edit className="h-4 w-4" />
                  </Button>
                </Link>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <Icons.moreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem asChild>
                      <Link href={`/dashboard/cvs/${cv.id}`}>
                        <Icons.eye className="mr-2 h-4 w-4" />
                        View
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href={`/dashboard/cvs/${cv.id}/edit`}>
                        <Icons.edit className="mr-2 h-4 w-4" />
                        Edit
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Icons.download className="mr-2 h-4 w-4" />
                      Download PDF
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Icons.copy className="mr-2 h-4 w-4" />
                      Duplicate
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-destructive">
                      <Icons.trash className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
