// components/cv-builder/steps/SkillsStep.tsx
"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Icons } from "@/components/ui/icons";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CVFormData, Skills } from "@/lib/types/cv";

interface SkillsStepProps {
  data: Partial<CVFormData>;
  onChange: (data: Partial<CVFormData>) => void;
}

export function SkillsStep({ data, onChange }: SkillsStepProps) {
  const [skills, setSkills] = useState<Skills>(
    data.skills || {
      technical: [],
      soft: [],
      languages: [],
    }
  );

  const [technicalInput, setTechnicalInput] = useState("");
  const [softInput, setSoftInput] = useState("");
  const [languageInput, setLanguageInput] = useState("");
  const [proficiency, setProficiency] = useState<
    "native" | "fluent" | "intermediate" | "basic"
  >("intermediate");

  const handleAddTechnical = () => {
    if (technicalInput.trim()) {
      const updated = {
        ...skills,
        technical: [...skills.technical, technicalInput.trim()],
      };
      setSkills(updated);
      onChange({ skills: updated });
      setTechnicalInput("");
    }
  };

  const handleAddSoft = () => {
    if (softInput.trim()) {
      const updated = {
        ...skills,
        soft: [...skills.soft, softInput.trim()],
      };
      setSkills(updated);
      onChange({ skills: updated });
      setSoftInput("");
    }
  };

  const handleAddLanguage = () => {
    if (languageInput.trim()) {
      const updated = {
        ...skills,
        languages: [
          ...skills.languages,
          { language: languageInput.trim(), proficiency },
        ],
      };
      setSkills(updated);
      onChange({ skills: updated });
      setLanguageInput("");
    }
  };

  const handleRemoveTechnical = (index: number) => {
    const updated = {
      ...skills,
      technical: skills.technical.filter((_, i) => i !== index),
    };
    setSkills(updated);
    onChange({ skills: updated });
  };

  const handleRemoveSoft = (index: number) => {
    const updated = {
      ...skills,
      soft: skills.soft.filter((_, i) => i !== index),
    };
    setSkills(updated);
    onChange({ skills: updated });
  };

  const handleRemoveLanguage = (index: number) => {
    const updated = {
      ...skills,
      languages: skills.languages.filter((_, i) => i !== index),
    };
    setSkills(updated);
    onChange({ skills: updated });
  };

  // Popular skills suggestions
  const popularTechnical = [
    "JavaScript",
    "Python",
    "React",
    "Node.js",
    "SQL",
    "AWS",
    "Git",
    "Docker",
  ];

  const popularSoft = [
    "Leadership",
    "Communication",
    "Problem Solving",
    "Team Collaboration",
    "Project Management",
    "Critical Thinking",
  ];

  return (
    <div className="space-y-6">
      {/* Technical Skills */}
      <Card>
        <CardContent className="p-6 space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Technical Skills</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Add your technical skills, tools, and technologies
            </p>
          </div>

          <div className="flex gap-2">
            <Input
              placeholder="e.g., JavaScript, Python, AWS..."
              value={technicalInput}
              onChange={(e) => setTechnicalInput(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleAddTechnical()}
            />
            <Button onClick={handleAddTechnical}>
              <Icons.plus className="h-4 w-4" />
            </Button>
          </div>

          {/* Popular suggestions */}
          <div className="flex flex-wrap gap-2">
            {popularTechnical.map((skill) => (
              <Badge
                key={skill}
                variant="outline"
                className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
                onClick={() => {
                  setTechnicalInput(skill);
                  handleAddTechnical();
                }}
              >
                + {skill}
              </Badge>
            ))}
          </div>

          {/* Added skills */}
          {skills.technical.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-4 border-t">
              {skills.technical.map((skill, index) => (
                <Badge key={index} variant="secondary" className="text-sm">
                  {skill}
                  <button
                    onClick={() => handleRemoveTechnical(index)}
                    className="ml-2 hover:text-destructive"
                  >
                    <Icons.x className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Soft Skills */}
      <Card>
        <CardContent className="p-6 space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Soft Skills</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Add your interpersonal and professional skills
            </p>
          </div>

          <div className="flex gap-2">
            <Input
              placeholder="e.g., Leadership, Communication..."
              value={softInput}
              onChange={(e) => setSoftInput(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleAddSoft()}
            />
            <Button onClick={handleAddSoft}>
              <Icons.plus className="h-4 w-4" />
            </Button>
          </div>

          {/* Popular suggestions */}
          <div className="flex flex-wrap gap-2">
            {popularSoft.map((skill) => (
              <Badge
                key={skill}
                variant="outline"
                className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
                onClick={() => {
                  setSoftInput(skill);
                  handleAddSoft();
                }}
              >
                + {skill}
              </Badge>
            ))}
          </div>

          {/* Added skills */}
          {skills.soft.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-4 border-t">
              {skills.soft.map((skill, index) => (
                <Badge key={index} variant="secondary" className="text-sm">
                  {skill}
                  <button
                    onClick={() => handleRemoveSoft(index)}
                    className="ml-2 hover:text-destructive"
                  >
                    <Icons.x className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Languages */}
      <Card>
        <CardContent className="p-6 space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Languages</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Add languages you speak and your proficiency level
            </p>
          </div>

          <div className="flex gap-2">
            <Input
              placeholder="e.g., English, Swahili..."
              value={languageInput}
              onChange={(e) => setLanguageInput(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleAddLanguage()}
              className="flex-1"
            />

            <Select
              value={proficiency}
              onValueChange={(value) =>
                    setProficiency(
                      value as "native" | "fluent" | "intermediate" | "basic"
                    )
                  }
            >
              <SelectTrigger className="w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="native">Native</SelectItem>
                <SelectItem value="fluent">Fluent</SelectItem>
                <SelectItem value="intermediate">Intermediate</SelectItem>
                <SelectItem value="basic">Basic</SelectItem>
              </SelectContent>
            </Select>

            <Button onClick={handleAddLanguage}>
              <Icons.plus className="h-4 w-4" />
            </Button>
          </div>

          {/* Added languages */}
          {skills.languages.length > 0 && (
            <div className="space-y-2 pt-4 border-t">
              {skills.languages.map((lang, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div>
                    <p className="font-medium">{lang.language}</p>
                    <p className="text-sm text-muted-foreground capitalize">
                      {lang.proficiency}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveLanguage(index)}
                  >
                    <Icons.trash className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
