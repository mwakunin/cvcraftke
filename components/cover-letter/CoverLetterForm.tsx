// components/cover-letter/CoverLetterForm.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Icons } from "@/components/ui/icons";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { AILoadingAnimation } from "@/components/ui/AILoadingAnimation";
import type { CoverLetterFormData } from "@/lib/types/cover-letter";

interface CoverLetterFormProps {
  userId: string;
  userCVs: Array<{ id: string; title: string }>;
  userTier: string;
}

export function CoverLetterForm({
  userId,
  userCVs,
  userTier,
}: CoverLetterFormProps) {
  const router = useRouter();
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<string | null>(null);
  const [formData, setFormData] = useState<CoverLetterFormData>({
    cvId: userCVs[0]?.id || "",
    jobTitle: "",
    companyName: "",
    jobDescription: "",
    hiringManagerName: "",
    tone: "professional",
    includeContactInfo: true,
  });

  const handleGenerate = async () => {
    if (!formData.jobTitle || !formData.companyName) {
      toast.error("Please fill in required fields");
      return;
    }

    setIsGenerating(true);
    setGeneratedContent(null);

    try {
      const response = await fetch("/api/ai/generate-cover-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          userId,
        }),
      });

      if (response.ok) {
        const { content } = await response.json();
        setGeneratedContent(content);
        toast.success("Cover letter generated!");
      } else {
        const error = await response.json();
        toast.error(error.message || "Failed to generate cover letter");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!generatedContent) return;

    try {
      const response = await fetch("/api/cover-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          content: generatedContent,
          userId,
        }),
      });

      if (response.ok) {
        const { id } = await response.json();
        toast.success("Cover letter saved!");
        router.push(`/dashboard/cover-letters/${id}`);
      } else {
        toast.error("Failed to save cover letter");
      }
    } catch {
      toast.error("An error occurred");
    }
  };

  const handleRegenerate = () => {
    setGeneratedContent(null);
    handleGenerate();
  };

  return (
    <div className="space-y-6">
      {/* Form */}
      <Card>
        <CardContent className="p-6 space-y-6">
          {/* Select CV (optional) */}
          {userCVs.length > 0 && (
            <div>
              <Label htmlFor="cvId">
                Based on CV (Optional)
              </Label>
              <Select
                value={formData.cvId}
                onValueChange={(value) =>
                  setFormData({ ...formData, cvId: value })
                }
              >
                <SelectTrigger id="cvId">
                  <SelectValue placeholder="Select a CV" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">None</SelectItem>
                  {userCVs.map((cv) => (
                    <SelectItem key={cv.id} value={cv.id}>
                      {cv.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground mt-2">
                We&apos;ll use details from your CV to personalize the letter
              </p>
            </div>
          )}

          {/* Job Title */}
          <div>
            <Label htmlFor="jobTitle">
              Job Title <span className="text-destructive">*</span>
            </Label>
            <Input
              id="jobTitle"
              placeholder="e.g., Senior Software Engineer"
              value={formData.jobTitle}
              onChange={(e) =>
                setFormData({ ...formData, jobTitle: e.target.value })
              }
            />
          </div>

          {/* Company Name */}
          <div>
            <Label htmlFor="companyName">
              Company Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="companyName"
              placeholder="e.g., Safaricom PLC"
              value={formData.companyName}
              onChange={(e) =>
                setFormData({ ...formData, companyName: e.target.value })
              }
            />
          </div>

          {/* Hiring Manager Name */}
          <div>
            <Label htmlFor="hiringManagerName">Hiring Manager Name (Optional)</Label>
            <Input
              id="hiringManagerName"
              placeholder="e.g., Jane Doe"
              value={formData.hiringManagerName}
              onChange={(e) =>
                setFormData({ ...formData, hiringManagerName: e.target.value })
              }
            />
          </div>

          {/* Job Description */}
          <div>
            <Label htmlFor="jobDescription">Job Description (Optional)</Label>
            <Textarea
              id="jobDescription"
              placeholder="Paste the job description here for a more tailored cover letter..."
              rows={8}
              value={formData.jobDescription}
              onChange={(e) =>
                setFormData({ ...formData, jobDescription: e.target.value })
              }
            />
            <p className="text-sm text-muted-foreground mt-2">
              💡 Adding the job description helps create a more targeted letter
            </p>
          </div>

          {/* Tone */}
          <div>
            <Label htmlFor="tone">Tone</Label>
            <Select
              value={formData.tone}
              onValueChange={(value) =>
                setFormData({
                  ...formData,
                  tone: value as CoverLetterFormData["tone"],
                })
              }
            >
              <SelectTrigger id="tone">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="professional">
                  Professional - Traditional and formal
                </SelectItem>
                <SelectItem value="enthusiastic">
                  Enthusiastic - Energetic and passionate
                </SelectItem>
                <SelectItem value="creative">
                  Creative - Unique and memorable
                </SelectItem>
                <SelectItem value="formal">
                  Formal - Very traditional and conservative
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Include Contact Info */}
          <div className="flex items-center space-x-2">
            <Checkbox
              id="includeContactInfo"
              checked={formData.includeContactInfo}
              onCheckedChange={(checked) =>
                setFormData({
                  ...formData,
                  includeContactInfo: checked === true,
                })
              }
            />
            <label
              htmlFor="includeContactInfo"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              Include my contact information from CV
            </label>
          </div>

          {/* Generate button */}
          <Button
            onClick={handleGenerate}
            disabled={isGenerating || !formData.jobTitle || !formData.companyName}
            className="w-full"
            size="lg"
          >
            {isGenerating ? (
              <>
                <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Icons.sparkles className="mr-2 h-4 w-4" />
                Generate Cover Letter
              </>
            )}
          </Button>

          {userTier === "free" && (
            <div className="p-3 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">
                <Icons.info className="inline h-4 w-4 mr-1" />
                Free plan: 1 cover letter per week.{" "}
                <a
                  href="/dashboard/subscription"
                  className="text-primary hover:underline"
                >
                  Upgrade for unlimited
                </a>
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Loading State */}
      {isGenerating && (
        <Card>
          <CardContent className="p-8">
            <AILoadingAnimation message="Crafting your personalized cover letter..." />
          </CardContent>
        </Card>
      )}

      {/* Generated Content */}
      {generatedContent && (
        <Card className="border-primary">
          <CardContent className="p-6 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Badge variant="secondary">
                  <Icons.check className="mr-1 h-3 w-3" />
                  Generated
                </Badge>
                <Badge variant="outline">{formData.tone}</Badge>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleRegenerate}>
                  <Icons.refresh className="mr-2 h-4 w-4" />
                  Regenerate
                </Button>
                <Button size="sm" onClick={handleSave}>
                  <Icons.save className="mr-2 h-4 w-4" />
                  Save
                </Button>
              </div>
            </div>

            <div className="prose prose-sm max-w-none">
              <div className="whitespace-pre-wrap text-sm leading-relaxed bg-muted/50 p-6 rounded-lg">
                {generatedContent}
              </div>
            </div>

            <div className="flex gap-2 pt-4 border-t">
              <Button variant="outline" className="flex-1">
                <Icons.copy className="mr-2 h-4 w-4" />
                Copy to Clipboard
              </Button>
              <Button variant="outline" className="flex-1">
                <Icons.download className="mr-2 h-4 w-4" />
                Download PDF
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
