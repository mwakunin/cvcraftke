// components/cv-builder/steps/TemplateStep.tsx
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { formatKes, PRODUCTS } from "@/lib/plans";
import { TEMPLATES, templatePreviewPath } from "@/lib/templates";
import type { CVFormData } from "@/lib/types/cv";

interface TemplateStepProps {
  data: Partial<CVFormData>;
  onChange: (data: Partial<CVFormData>) => void;
  userTier: string;
  /** Unspent single-CV unlocks that saving this CV could use. */
  cvCredits: number;
}

const CATEGORIES = [
  "all",
  ...new Set(TEMPLATES.map((template) => template.category)),
];

const ACCENT_COLOURS = [
  { hex: "#3b82f6", name: "Blue" },
  { hex: "#10b981", name: "Green" },
  { hex: "#8b5cf6", name: "Purple" },
  { hex: "#f59e0b", name: "Orange" },
  { hex: "#ef4444", name: "Red" },
  { hex: "#06b6d4", name: "Cyan" },
  { hex: "#ec4899", name: "Pink" },
  { hex: "#6366f1", name: "Indigo" },
];

export function TemplateStep({
  data,
  onChange,
  userTier,
  cvCredits,
}: TemplateStepProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const isFree = userTier === "free";
  const willSpendCredit =
    isFree &&
    cvCredits > 0 &&
    TEMPLATES.some(
      (template) => template.id === data.templateId && template.isPremium
    );

  const visible = TEMPLATES.filter(
    (template) =>
      selectedCategory === "all" || template.category === selectedCategory
  );

  return (
    <div className="space-y-6">
      {/* Category filter */}
      <div className="flex gap-2 flex-wrap">
        {CATEGORIES.map((category) => (
          <Button
            key={category}
            variant={selectedCategory === category ? "default" : "outline"}
            size="sm"
            className="capitalize"
            onClick={() => setSelectedCategory(category)}
          >
            {category}
          </Button>
        ))}
      </div>

      {willSpendCredit && (
        <p className="rounded-lg border bg-muted/50 p-4 text-sm">
          Saving with this template uses 1 of your {cvCredits} CV unlock
          {cvCredits === 1 ? "" : "s"}. This CV then stays unlocked for good.
        </p>
      )}

      {/* Templates grid. The server makes the real decision on save. */}
      <div className="grid grid-cols-2 gap-3 sm:gap-6">
        {visible.map((template) => {
          const isLocked = template.isPremium && isFree && cvCredits === 0;
          const isSelected = data.templateId === template.id;

          return (
            <Card
              key={template.id}
              className={cn(
                "transition-all hover:shadow-lg",
                isSelected && "ring-2 ring-primary"
              )}
            >
              <CardContent className="p-2 sm:p-4">
                <button
                  type="button"
                  disabled={isLocked}
                  aria-pressed={isSelected}
                  aria-label={`Use the ${template.name} template`}
                  onClick={() => onChange({ templateId: template.id })}
                  className="relative mb-2 block aspect-[1/1.414] w-full overflow-hidden rounded-lg border bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Image
                    src={templatePreviewPath(template.id)}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 360px, 50vw"
                    className={cn("object-cover", isLocked && "opacity-60")}
                  />

                  {template.isPremium && (
                    <Badge className="absolute top-2 right-2">
                      <Icons.crown className="mr-1 h-3 w-3" />
                      Premium
                    </Badge>
                  )}

                  {isLocked && (
                    <span className="absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white">
                      <Icons.lock className="h-4 w-4" />
                    </span>
                  )}

                  {isSelected && (
                    <span className="absolute top-2 left-2 flex h-8 w-8 items-center justify-center rounded-full bg-primary">
                      <Icons.check className="h-5 w-5 text-primary-foreground" />
                    </span>
                  )}
                </button>

                <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:gap-3">
                  <div>
                    <h3 className="text-sm font-semibold sm:text-base">
                      {template.name}
                    </h3>
                    <p className="hidden text-sm text-muted-foreground sm:block">
                      {template.description}
                    </p>
                  </div>

                  {isLocked && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="shrink-0"
                      asChild
                    >
                      <Link href="/dashboard/subscription">
                        From KES {formatKes(PRODUCTS.single_cv.amountKes)}
                      </Link>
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
            {ACCENT_COLOURS.map(({ hex, name }) => (
              <button
                key={hex}
                type="button"
                aria-label={name}
                aria-pressed={data.accentColor === hex}
                className={cn(
                  "h-12 w-12 rounded-lg border-2 transition-all hover:scale-110",
                  data.accentColor === hex
                    ? "border-primary ring-2 ring-primary ring-offset-2"
                    : "border-transparent"
                )}
                style={{ backgroundColor: hex }}
                onClick={() => onChange({ accentColor: hex })}
              />
            ))}

            {/* Custom color input */}
            <div className="relative">
              <input
                type="color"
                aria-label="Custom colour"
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
