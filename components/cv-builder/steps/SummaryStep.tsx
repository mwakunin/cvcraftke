// components/cv-builder/steps/SummaryStep.tsx
"use client";

import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Icons } from "@/components/ui/icons";
import { toast } from "sonner";
import { AILoadingAnimation } from "@/components/ui/AILoadingAnimation";
import type { CVFormData } from "@/lib/types/cv";

interface SummaryStepProps {
  data: Partial<CVFormData>;
  onChange: (data: Partial<CVFormData>) => void;
  userTier: string;
}

export function SummaryStep({ data, onChange, userTier }: SummaryStepProps) {
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [suggestions, setSuggestions] = useState<{
    conservative: string;
    dynamic: string;
    balanced: string;
  } | null>(null);

  const handleEnhance = async () => {
    if (!data.summary || data.summary.length < 10) {
      toast.error("Please write a summary first");
      return;
    }

    setIsEnhancing(true);
    setSuggestions(null);

    try {
      const response = await fetch("/api/ai/enhance-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          summary: data.summary,
          role: data.personalInfo?.fullName, // You can add a role field
        }),
      });

      if (response.ok) {
        const result = await response.json();
        setSuggestions(result.suggestions);
        toast.success("AI suggestions generated!");
      } else {
        const error = await response.json();
        toast.error(error.message || "Failed to enhance summary");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleSelectSuggestion = (suggestion: string) => {
    onChange({ summary: suggestion, summaryEnhanced: suggestion });
    setSuggestions(null);
    toast.success("Summary updated!");
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6 space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label htmlFor="summary">
                Professional Summary <span className="text-destructive">*</span>
              </Label>
              <Button
                variant="outline"
                size="sm"
                onClick={handleEnhance}
                disabled={isEnhancing || !data.summary}
              >
                {isEnhancing ? (
                  <>
                    <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />
                    Enhancing...
                  </>
                ) : (
                  <>
                    <Icons.sparkles className="mr-2 h-4 w-4" />
                    Enhance with AI
                  </>
                )}
              </Button>
            </div>

            <Textarea
              id="summary"
              placeholder="Write a brief summary of your professional background, key skills, and career goals..."
              rows={6}
              value={data.summary || ""}
              onChange={(e) => onChange({ summary: e.target.value })}
              className="resize-none"
            />

            <p className="text-sm text-muted-foreground mt-2">
              Aim for 50-150 words. Focus on your experience, skills, and what you bring to the role.
            </p>

            {userTier === "free" && (
              <div className="mt-4 p-3 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground">
                  <Icons.info className="inline h-4 w-4 mr-1" />
                  Free plan: 3 AI enhancements per day.{" "}
                  <a href="/dashboard/subscription" className="text-primary hover:underline">
                    Upgrade for unlimited
                  </a>
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* AI Suggestions */}
      {isEnhancing && (
        <Card>
          <CardContent className="p-6">
            <AILoadingAnimation />
          </CardContent>
        </Card>
      )}

      {suggestions && (
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">AI Suggestions</h3>
            <p className="text-sm text-muted-foreground">
              Choose the version that best fits your style
            </p>
          </div>

          {Object.entries(suggestions).map(([type, text]) => (
            <Card key={type} className="hover:border-primary transition-colors cursor-pointer">
              <CardContent className="p-4" onClick={() => handleSelectSuggestion(text)}>
                <div className="flex items-start justify-between mb-3">
                  <Badge variant="secondary" className="capitalize">
                    {type}
                  </Badge>
                  <Button size="sm" variant="ghost">
                    <Icons.check className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-sm leading-relaxed">{text}</p>
              </CardContent>
            </Card>
          ))}

          <Button
            variant="outline"
            className="w-full"
            onClick={() => setSuggestions(null)}
          >
            Keep Original
          </Button>
        </div>
      )}
    </div>
  );
}
