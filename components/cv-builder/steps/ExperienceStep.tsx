// components/cv-builder/steps/ExperienceStep.tsx
"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Icons } from "@/components/ui/icons";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { nanoid } from "nanoid";
import type { CVFormData, Experience } from "@/lib/types/cv";

interface ExperienceStepProps {
  data: Partial<CVFormData>;
  onChange: (data: Partial<CVFormData>) => void;
  userTier: string;
}

export function ExperienceStep({ data, onChange }: ExperienceStepProps) {
  const [experiences, setExperiences] = useState<Experience[]>(
    data.experience || []
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [enhanceSuggestions, setEnhanceSuggestions] = useState<{
    results: string[];
    responsibility: string[];
    balanced: string[];
  } | null>(null);

  const handleAdd = () => {
    const newExperience: Experience = {
      id: nanoid(),
      company: "",
      position: "",
      location: "",
      startDate: "",
      endDate: "",
      current: false,
      description: "",
      achievements: [],
    };
    setExperiences([...experiences, newExperience]);
    setEditingId(newExperience.id);
  };

  const handleUpdate = (id: string, updates: Partial<Experience>) => {
    const updated = experiences.map((exp) =>
      exp.id === id ? { ...exp, ...updates } : exp
    );
    setExperiences(updated);
    onChange({ experience: updated });
  };

  const handleDelete = (id: string) => {
    const updated = experiences.filter((exp) => exp.id !== id);
    setExperiences(updated);
    onChange({ experience: updated });
    toast.success("Experience deleted");
  };

  const handleEnhance = async (exp: Experience) => {
    if (!exp.description || exp.description.length < 10) {
      toast.error("Please write a description first");
      return;
    }

    setIsEnhancing(true);
    setEnhanceSuggestions(null);

    try {
      const response = await fetch("/api/ai/enhance-experience", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description: exp.description,
          position: exp.position,
          company: exp.company,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        setEnhanceSuggestions(result.suggestions);
        toast.success("AI suggestions generated!");
      } else {
        toast.error("Failed to enhance description");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleSelectSuggestion = (expId: string, bullets: string[]) => {
    handleUpdate(expId, {
      achievements: bullets,
      descriptionEnhanced: bullets.join("\n"),
    });
    setEnhanceSuggestions(null);
    setEditingId(null);
    toast.success("Experience enhanced!");
  };

  const editingExperience = experiences.find((exp) => exp.id === editingId);

  return (
    <div className="space-y-6">
      {/* List of experiences */}
      {experiences.map((exp) => (
        <Card key={exp.id}>
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="font-semibold">
                  {exp.position || "Position Title"}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {exp.company || "Company Name"}
                  {exp.location && ` • ${exp.location}`}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {exp.startDate && (
                    <>
                      {new Date(exp.startDate).toLocaleDateString("en-US", {
                        month: "short",
                        year: "numeric",
                      })}{" "}
                      -{" "}
                      {exp.current
                        ? "Present"
                        : exp.endDate
                        ? new Date(exp.endDate).toLocaleDateString("en-US", {
                            month: "short",
                            year: "numeric",
                          })
                        : ""}
                    </>
                  )}
                </p>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditingId(exp.id)}
                >
                  <Icons.edit className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(exp.id)}
                >
                  <Icons.trash className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>

            {exp.achievements && exp.achievements.length > 0 && (
              <ul className="space-y-2 text-sm">
                {exp.achievements.map((achievement, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-muted-foreground mt-1">•</span>
                    <span>{achievement}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      ))}

      {/* Add button */}
      <Button variant="outline" onClick={handleAdd} className="w-full">
        <Icons.plus className="mr-2 h-4 w-4" />
        Add Experience
      </Button>

      {/* Edit Dialog */}
      <Dialog open={!!editingId} onOpenChange={() => setEditingId(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Work Experience</DialogTitle>
            <DialogDescription>
              Add details about your work experience
            </DialogDescription>
          </DialogHeader>

          {editingExperience && (
            <div className="space-y-6 pt-4">
              {/* Position & Company */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="position">
                    Position <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="position"
                    placeholder="Software Engineer"
                    value={editingExperience.position}
                    onChange={(e) =>
                      handleUpdate(editingExperience.id, {
                        position: e.target.value,
                      })
                    }
                  />
                </div>

                <div>
                  <Label htmlFor="company">
                    Company <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="company"
                    placeholder="Safaricom PLC"
                    value={editingExperience.company}
                    onChange={(e) =>
                      handleUpdate(editingExperience.id, {
                        company: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              {/* Location */}
              <div>
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  placeholder="Nairobi, Kenya"
                  value={editingExperience.location}
                  onChange={(e) =>
                    handleUpdate(editingExperience.id, {
                      location: e.target.value,
                    })
                  }
                />
              </div>

              {/* Dates */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="startDate">
                    Start Date <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="startDate"
                    type="month"
                    value={editingExperience.startDate}
                    onChange={(e) =>
                      handleUpdate(editingExperience.id, {
                        startDate: e.target.value,
                      })
                    }
                  />
                </div>

                <div>
                  <Label htmlFor="endDate">End Date</Label>
                  <Input
                    id="endDate"
                    type="month"
                    value={editingExperience.endDate}
                    disabled={editingExperience.current}
                    onChange={(e) =>
                      handleUpdate(editingExperience.id, {
                        endDate: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="current"
                  checked={editingExperience.current}
                  onCheckedChange={(checked) =>
                    handleUpdate(editingExperience.id, {
                      current: checked === true,
                      endDate: checked ? "" : editingExperience.endDate,
                    })
                  }
                />
                <label
                  htmlFor="current"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  I currently work here
                </label>
              </div>

              {/* Description */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label htmlFor="description">
                    Description <span className="text-destructive">*</span>
                  </Label>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEnhance(editingExperience)}
                    disabled={isEnhancing}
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
                  id="description"
                  placeholder="Describe your responsibilities and achievements. Be specific about what you did and the impact you made..."
                  rows={6}
                  value={editingExperience.description}
                  onChange={(e) =>
                    handleUpdate(editingExperience.id, {
                      description: e.target.value,
                      // Written from the old text, and a CV prints them in its
                      // place, so keeping them would hide this edit.
                      achievements: [],
                      descriptionEnhanced: undefined,
                    })
                  }
                />

                {editingExperience.achievements.length > 0 && (
                  <p className="mt-2 text-sm">
                    Your CV shows the bullet points made from this text. Changing
                    it removes them.
                  </p>
                )}

                <p className="text-sm text-muted-foreground mt-2">
                  💡 Tip: Use action verbs (Led, Managed, Developed) and include numbers/metrics when possible.
                </p>
              </div>

              {/* AI Suggestions */}
              {enhanceSuggestions && (
                <div className="space-y-4 pt-4 border-t">
                  <div>
                    <h4 className="font-semibold mb-2">AI Suggestions</h4>
                    <p className="text-sm text-muted-foreground">
                      Choose the style that best fits your experience
                    </p>
                  </div>

                  {Object.entries(enhanceSuggestions).map(([type, bullets]) => (
                    <Card
                      key={type}
                      className="hover:border-primary transition-colors cursor-pointer"
                      onClick={() =>
                        handleSelectSuggestion(editingExperience.id, bullets)
                      }
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-3">
                          <Badge variant="secondary" className="capitalize">
                            {type.replace("_", " ")}
                          </Badge>
                          <Button size="sm" variant="ghost">
                            <Icons.check className="h-4 w-4" />
                          </Button>
                        </div>
                        <ul className="space-y-2 text-sm">
                          {bullets.map((bullet, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="text-muted-foreground mt-1">
                                •
                              </span>
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {/* Action buttons */}
              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button variant="outline" onClick={() => setEditingId(null)}>
                  Cancel
                </Button>
                <Button onClick={() => setEditingId(null)}>
                  Save Experience
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
