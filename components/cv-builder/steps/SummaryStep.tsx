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
import { FREE_TIER_LIMITS } from "@/lib/plans";
import { messageOf, request } from "@/lib/request";
import type { CVFormData } from "@/lib/types/cv";
import type { SummarySuggestions } from "@/lib/validations/ai";

interface SummaryStepProps {
  data: Partial<CVFormData>;
  onChange: (data: Partial<CVFormData>) => void;
  userTier: string;
}

export function SummaryStep({ data, onChange, userTier }: SummaryStepProps) {
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [suggestions, setSuggestions] = useState<SummarySuggestions | null>(
    null
  );

  const handleEnhance = async () => {
    setIsEnhancing(true);
    setSuggestions(null);

    try {
      setSuggestions(
        await request<SummarySuggestions>("/api/ai/enhance-summary", {
          body: {
            summary: data.summary ?? "",
            // The first job listed is usually the one they have now.
            role: data.experience?.[0]?.position,
          },
        })
      );
    } catch (error) {
      toast.error(messageOf(error));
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
                    <Icons.spinner className="animate-spin" />
                    Enhancing...
                  </>
                ) : (
                  <>
                    <Icons.sparkles />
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
                  The free plan includes {FREE_TIER_LIMITS.aiSuggestionsPerDay}{" "}
                  AI suggestions a day.{" "}
                  <a href="/dashboard/subscription" className="text-primary underline">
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
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={`Use the ${type} version`}
                  >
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
