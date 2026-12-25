// components/dashboard/cvs/CVsList.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Icons } from "@/components/ui/icons";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";

interface CV {
  id: string;
  title: string;
  templateId: string;
  accentColor: string;
  updatedAt: Date;
  atsScore: number | null;
}

interface CVsListProps {
  cvs: CV[];
}

export function CVsList({ cvs: initialCVs }: CVsListProps) {
  const [cvs, setCVs] = useState(initialCVs);
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filteredCVs = cvs.filter((cv) =>
    cv.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/cv/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setCVs(cvs.filter((cv) => cv.id !== id));
        toast.success("CV deleted successfully");
      } else {
        toast.error("Failed to delete CV");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setDeleteId(null);
    }
  };

  const handleDuplicate = async (id: string) => {
    try {
      const response = await fetch(`/api/cv/${id}/duplicate`, {
        method: "POST",
      });

      if (response.ok) {
        const newCV = await response.json();
        setCVs([newCV, ...cvs]);
        toast.success("CV duplicated successfully");
      } else {
        toast.error("Failed to duplicate CV");
      }
    } catch {
      toast.error("An error occurred");
    }
  };

  if (cvs.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16">
          <div className="h-24 w-24 rounded-full bg-muted flex items-center justify-center mb-4">
            <Icons.fileText className="h-12 w-12 text-muted-foreground" />
          </div>
          <h3 className="font-semibold text-xl mb-2">No CVs yet</h3>
          <p className="text-muted-foreground text-center mb-6 max-w-sm">
            Create your first professional CV in minutes with our AI-powered builder
          </p>
          <Link href="/dashboard/cvs/new">
            <Button size="lg">
              <Icons.plus className="mr-2 h-4 w-4" />
              Create Your First CV
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Icons.search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search CVs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <Icons.filter className="mr-2 h-4 w-4" />
              Filter
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>All CVs</DropdownMenuItem>
            <DropdownMenuItem>Recently Updated</DropdownMenuItem>
            <DropdownMenuItem>High ATS Score</DropdownMenuItem>
            <DropdownMenuItem>Favorites</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* CVs Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCVs.map((cv) => (
          <Card key={cv.id} className="group hover:shadow-lg transition-all">
            <CardContent className="p-6 space-y-4">
              {/* Preview */}
              <Link href={`/dashboard/cvs/${cv.id}`}>
                <div className="relative aspect-[3/4] rounded-lg overflow-hidden bg-muted cursor-pointer">
                  {/* Mock CV preview */}
                  <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900" />
                  
                  {/* Overlay on hover */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <Button size="sm" variant="secondary">
                      <Icons.eye className="mr-2 h-4 w-4" />
                      View
                    </Button>
                  </div>

                  {/* ATS Score badge */}
                  {cv.atsScore && (
                    <Badge
                      className="absolute top-2 right-2"
                      variant={cv.atsScore >= 80 ? "default" : "secondary"}
                    >
                      ATS {cv.atsScore}%
                    </Badge>
                  )}
                </div>
              </Link>

              {/* Info */}
              <div className="space-y-2">
                <h3 className="font-semibold truncate">{cv.title}</h3>
                <p className="text-sm text-muted-foreground">
                  Updated {formatDistanceToNow(new Date(cv.updatedAt), { addSuffix: true })}
                </p>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <Link href={`/dashboard/cvs/${cv.id}/edit`} className="flex-1">
                  <Button variant="outline" size="sm" className="w-full">
                    <Icons.edit className="mr-2 h-4 w-4" />
                    Edit
                  </Button>
                </Link>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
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
                    <DropdownMenuItem>
                      <Icons.download className="mr-2 h-4 w-4" />
                      Download PDF
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleDuplicate(cv.id)}>
                      <Icons.copy className="mr-2 h-4 w-4" />
                      Duplicate
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Icons.share className="mr-2 h-4 w-4" />
                      Share
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="text-destructive"
                      onClick={() => setDeleteId(cv.id)}
                    >
                      <Icons.trash className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Delete confirmation dialog */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your CV
              and remove it from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && handleDelete(deleteId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Empty state for search */}
      {filteredCVs.length === 0 && searchQuery && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Icons.search className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="font-semibold text-xl mb-2">No CVs found</h3>
            <p className="text-muted-foreground text-center">
              Try adjusting your search query
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
