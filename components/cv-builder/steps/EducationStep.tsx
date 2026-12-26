// components/cv-builder/steps/EducationStep.tsx
"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import type { CVFormData, Education } from "@/lib/types/cv";

interface EducationStepProps {
  data: Partial<CVFormData>;
  onChange: (data: Partial<CVFormData>) => void;
}

export function EducationStep({ data, onChange }: EducationStepProps) {
  const [educations, setEducations] = useState<Education[]>(
    data.education || []
  );
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleAdd = () => {
    const newEducation: Education = {
      id: nanoid(),
      institution: "",
      degree: "",
      field: "",
      location: "",
      startDate: "",
      endDate: "",
      grade: "",
      achievements: [],
    };
    setEducations([...educations, newEducation]);
    setEditingId(newEducation.id);
  };

  const handleUpdate = (id: string, updates: Partial<Education>) => {
    const updated = educations.map((edu) =>
      edu.id === id ? { ...edu, ...updates } : edu
    );
    setEducations(updated);
    onChange({ education: updated });
  };

  const handleDelete = (id: string) => {
    const updated = educations.filter((edu) => edu.id !== id);
    setEducations(updated);
    onChange({ education: updated });
    toast.success("Education deleted");
  };

  const editingEducation = educations.find((edu) => edu.id === editingId);

  return (
    <div className="space-y-6">
      {/* List of education */}
      {educations.map((edu) => (
        <Card key={edu.id}>
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="font-semibold">
                  {edu.degree || "Degree"} in {edu.field || "Field of Study"}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {edu.institution || "Institution"}
                  {edu.location && ` • ${edu.location}`}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {edu.startDate && (
                    <>
                      {edu.startDate} - {edu.endDate || "Present"}
                    </>
                  )}
                  {edu.grade && ` • ${edu.grade}`}
                </p>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={`Edit ${edu.degree || "this course"}`}
                  onClick={() => setEditingId(edu.id)}
                >
                  <Icons.edit className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={`Delete ${edu.degree || "this course"}`}
                  onClick={() => handleDelete(edu.id)}
                >
                  <Icons.trash className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}

      {/* Add button */}
      <Button variant="outline" onClick={handleAdd} className="w-full">
        <Icons.plus className="mr-2 h-4 w-4" />
        Add Education
      </Button>

      {/* Edit Dialog */}
      <Dialog open={!!editingId} onOpenChange={() => setEditingId(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Education</DialogTitle>
            <DialogDescription>
              Add details about your educational background
            </DialogDescription>
          </DialogHeader>

          {editingEducation && (
            <div className="space-y-6 pt-4">
              {/* Institution */}
              <div>
                <Label htmlFor="institution">
                  Institution <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="institution"
                  placeholder="University of Nairobi"
                  value={editingEducation.institution}
                  onChange={(e) =>
                    handleUpdate(editingEducation.id, {
                      institution: e.target.value,
                    })
                  }
                />
              </div>

              {/* Degree & Field */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="degree">
                    Degree <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="degree"
                    placeholder="Bachelor of Science"
                    value={editingEducation.degree}
                    onChange={(e) =>
                      handleUpdate(editingEducation.id, {
                        degree: e.target.value,
                      })
                    }
                  />
                </div>

                <div>
                  <Label htmlFor="field">
                    Field of Study <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="field"
                    placeholder="Computer Science"
                    value={editingEducation.field}
                    onChange={(e) =>
                      handleUpdate(editingEducation.id, {
                        field: e.target.value,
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
                  value={editingEducation.location}
                  onChange={(e) =>
                    handleUpdate(editingEducation.id, {
                      location: e.target.value,
                    })
                  }
                />
              </div>

              {/* Dates */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="startDate">
                    Start Year <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="startDate"
                    type="text"
                    placeholder="2018"
                    value={editingEducation.startDate}
                    onChange={(e) =>
                      handleUpdate(editingEducation.id, {
                        startDate: e.target.value,
                      })
                    }
                  />
                </div>

                <div>
                  <Label htmlFor="endDate">End Year (or Expected)</Label>
                  <Input
                    id="endDate"
                    type="text"
                    placeholder="2022"
                    value={editingEducation.endDate}
                    onChange={(e) =>
                      handleUpdate(editingEducation.id, {
                        endDate: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              {/* Grade */}
              <div>
                <Label htmlFor="grade">Grade/GPA (Optional)</Label>
                <Input
                  id="grade"
                  placeholder="First Class Honours / 3.8 GPA"
                  value={editingEducation.grade}
                  onChange={(e) =>
                    handleUpdate(editingEducation.id, {
                      grade: e.target.value,
                    })
                  }
                />
              </div>

              {/* Action buttons */}
              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button variant="outline" onClick={() => setEditingId(null)}>
                  Cancel
                </Button>
                <Button onClick={() => setEditingId(null)}>
                  Save Education
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
