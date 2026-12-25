// components/cv/AtsPanel.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Icons } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface AtsResult {
  overallScore: number;
  categoryScores: Record<string, number>;
  recommendations: string[];
  strengths: string[];
}

interface AtsPanelProps {
  cvId: string;
  initialScore: number | null;
  lastChecked: Date | null;
  entitled: boolean;
}

const CATEGORY_LABELS: Record<string, string> = {
  format: "Format & structure",
  keywords: "Keywords & skills",
  contact: "Contact information",
  experience: "Experience & education",
  content: "Content quality",
};

function scoreTone(score: number): string {
  if (score >= 80) return "text-primary";
  if (score >= 60) return "text-amber-600";
  return "text-destructive";
}

export function AtsPanel({
  cvId,
  initialScore,
  lastChecked,
  entitled,
}: AtsPanelProps) {
  const router = useRouter();
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<AtsResult | null>(null);

  const score = result?.overallScore ?? initialScore;

  const runScan = async () => {
    setScanning(true);

    try {
      const res = await fetch(`/api/cv/${cvId}/ats`, { method: "POST" });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Could not analyse this CV.");
        return;
      }

      setResult(data);
      toast.success(`ATS score: ${data.overallScore}%`);
      router.refresh();
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setScanning(false);
    }
  };

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="text-lg">ATS score</CardTitle>
        {score !== null && (
          <span className={cn("text-3xl font-bold", scoreTone(score))}>
            {score}%
          </span>
        )}
      </CardHeader>

      <CardContent className="space-y-4">
        {!entitled ? (
          <>
            <p className="text-sm text-muted-foreground">
              See how this CV scores against applicant tracking systems, and what
              to change. Available on a premium plan, or unlock this CV on its own.
            </p>
            <Link href="/dashboard/subscription?upgrade=ats">
              <Button variant="outline" className="w-full">
                <Icons.lock className="mr-2 h-4 w-4" />
                Unlock ATS scanner
              </Button>
            </Link>
          </>
        ) : (
          <>
            {score === null && (
              <p className="text-sm text-muted-foreground">
                This CV hasn&apos;t been scanned yet.
              </p>
            )}

            {lastChecked && !result && (
              <p className="text-xs text-muted-foreground">
                Last scanned{" "}
                {lastChecked.toLocaleDateString("en-KE", { dateStyle: "medium" })}
              </p>
            )}

            {result && (
              <div className="space-y-4">
                <div className="space-y-2">
                  {Object.entries(result.categoryScores).map(([key, value]) => (
                    <div
                      key={key}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="text-muted-foreground">
                        {CATEGORY_LABELS[key] ?? key}
                      </span>
                      <span className="font-medium">{value}</span>
                    </div>
                  ))}
                </div>

                {result.strengths?.length > 0 && (
                  <div>
                    <p className="text-sm font-medium mb-2">Working well</p>
                    <ul className="space-y-1">
                      {result.strengths.map((item) => (
                        <li key={item} className="flex gap-2 text-sm">
                          <Icons.check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                          <span className="text-muted-foreground">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {result.recommendations?.length > 0 && (
                  <div>
                    <p className="text-sm font-medium mb-2">To improve</p>
                    <ul className="space-y-1">
                      {result.recommendations.map((item) => (
                        <li key={item} className="flex gap-2 text-sm">
                          <Icons.arrowRight className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                          <span className="text-muted-foreground">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            <Button
              variant="outline"
              className="w-full"
              onClick={runScan}
              disabled={scanning}
            >
              {scanning ? (
                <>
                  <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />
                  Analysing…
                </>
              ) : (
                <>
                  <Icons.target className="mr-2 h-4 w-4" />
                  {score === null ? "Run ATS scan" : "Re-scan"}
                </>
              )}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
