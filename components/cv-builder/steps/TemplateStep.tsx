// components/cv-builder/steps/TemplateStep.tsx
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import type { CVFormData } from "@/lib/types/cv";

interface Template {
  id: string;
  name: string;
  category: string;
  isPremium: boolean;
  previewImage: string;
}

interface TemplateStepProps {
  data: Partial<CVFormData>;
  onChange: (data: Partial<CVFormData>) => void;
  userTier: string;
}

export function TemplateStep({ data, onChange, userTier }: TemplateStepProps) {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  useEffect(() => {
    fetch("/api/templates")
      .then((res) => res.json())
      .then((data) => {
        setTemplates(data);
        setLoading(false);
      });
  }, []);

  const categories = [
    "all",
    "professional",
    "creative",
    "tech",
    "modern",
    "academic",
  ];

  const filteredTemplates =
    selectedCategory === "all"
      ? templates
      : templates.filter((t) => t.category === selectedCategory);

  const handleSelectTemplate = (templateId: string) => {
    onChange({ templateId });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Icons.spinner className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Category filter */}
      <div className="flex gap-2 flex-wrap">
        {categories.map((category) => (
          <Button
            key={category}
            variant={selectedCategory === category ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory(category)}
          >
            {category.charAt(0).toUpperCase() + category.slice(1)}
          </Button>
        ))}
      </div>

      {/* Templates grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {filteredTemplates.map((template) => {
          const isLocked = template.isPremium && userTier === "free";
          const isSelected = data.templateId === template.id;

          return (
            <Card
              key={template.id}
              className={cn(
                "cursor-pointer transition-all hover:shadow-lg",
                isSelected && "ring-2 ring-primary",
                isLocked && "opacity-60"
              )}
              onClick={() => !isLocked && handleSelectTemplate(template.id)}
            >
              <CardContent className="p-4">
                <div className="relative aspect-[3/4] rounded-lg overflow-hidden bg-muted mb-4">
                  {/* Mock preview */}
                  <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900" />

                  {template.isPremium && (
                    <Badge className="absolute top-2 right-2">
                      <Icons.crown className="mr-1 h-3 w-3" />
                      Premium
                    </Badge>
                  )}

                  {isLocked && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                      <div className="text-center text-white">
                        <Icons.lock className="h-8 w-8 mx-auto mb-2" />
                        <p className="text-sm font-medium">
                          Upgrade to unlock
                        </p>
                      </div>
                    </div>
                  )}

                  {isSelected && (
                    <div className="absolute top-2 left-2">
                      <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center">
                        <Icons.check className="h-5 w-5 text-primary-foreground" />
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">{template.name}</h3>
                    <p className="text-sm text-muted-foreground capitalize">
                      {template.category}
                    </p>
                  </div>

                  {isLocked && (
                    <Button size="sm" variant="outline" asChild>
                      <a href="/dashboard/subscription">Upgrade</a>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Color picker */}
      {data.templateId && (
        <div className="space-y-4 pt-6 border-t">
          <div>
            <h3 className="font-semibold mb-2">Accent Color</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Choose a color to personalize your CV
            </p>
          </div>

          <div className="flex gap-3 flex-wrap">
            {[
              "#3b82f6", // blue
              "#10b981", // green
              "#8b5cf6", // purple
              "#f59e0b", // orange
              "#ef4444", // red
              "#06b6d4", // cyan
              "#ec4899", // pink
              "#6366f1", // indigo
            ].map((color) => (
              <button
                key={color}
                className={cn(
                  "h-12 w-12 rounded-lg border-2 transition-all hover:scale-110",
                  data.accentColor === color
                    ? "border-primary ring-2 ring-primary ring-offset-2"
                    : "border-transparent"
                )}
                style={{ backgroundColor: color }}
                onClick={() => onChange({ accentColor: color })}
              />
            ))}

            {/* Custom color input */}
            <div className="relative">
              <input
                type="color"
                value={data.accentColor}
                onChange={(e) => onChange({ accentColor: e.target.value })}
                className="h-12 w-12 rounded-lg border-2 cursor-pointer"
              />
              <Icons.pipette className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-5 w-5 text-white pointer-events-none" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
