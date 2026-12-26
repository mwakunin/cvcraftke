// components/cv-builder/steps/ReviewStep.tsx
"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Icons } from "@/components/ui/icons";
import type { CVFormData } from "@/lib/types/cv";
import { personalInfoSchema } from "@/lib/validations/cv";

interface ReviewStepProps {
  data: Partial<CVFormData>;
  onChange: (data: Partial<CVFormData>) => void;
}

/** Each part is worth the same, so the list below always explains the figure. */
function partsOf(data: Partial<CVFormData>) {
  const { personalInfo, summary, experience, education, skills } = data;
  return [
    {
      done: personalInfoSchema.safeParse(personalInfo).success,
      advice: "Add your name, email, phone number, and location. You need these to save.",
    },
    { done: Boolean(summary), advice: "Write a professional summary" },
    {
      done: Boolean(experience?.length),
      advice: "Add a job, an internship, or volunteer work",
    },
    { done: Boolean(education?.length), advice: "Add your education" },
    {
      done: (skills?.technical?.length ?? 0) >= 3,
      advice: "Add at least 3 technical skills",
    },
    {
      done: Boolean(personalInfo?.linkedIn),
      advice: "Add your LinkedIn profile, if you have one",
    },
  ];
}

export function ReviewStep({ data, onChange }: ReviewStepProps) {
  const parts = partsOf(data);
  const canSave = parts[0].done;
  const missing = parts.filter((part) => !part.done);
  const completionPercentage = Math.round(
    (100 * (parts.length - missing.length)) / parts.length
  );

  return (
    <div className="space-y-6">
      {/* Completion progress */}
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">
                {missing.length === 0
                  ? "Every section is filled in"
                  : "Before you send this CV"}
              </h3>
              <div className="text-3xl font-bold text-primary">
                {completionPercentage}%
              </div>
            </div>

            <div className="relative h-3 bg-muted rounded-full overflow-hidden">
              <div
                className="absolute top-0 left-0 h-full bg-primary transition-all duration-300"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>

            {missing.length > 0 && (
              <ul className="space-y-2 pt-2 text-sm text-muted-foreground">
                {missing.map(({ advice }) => (
                  <li key={advice} className="flex gap-2">
                    <Icons.alertCircle className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
                    {advice}
                  </li>
                ))}
              </ul>
            )}

            {canSave && (
              <p className="text-sm">
                {missing.length === 0
                  ? "Read it once more for mistakes, then save it. You can download the PDF from the next page."
                  : "You can save it now and come back to finish it."}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* CV Title */}
      <Card>
        <CardContent className="p-6 space-y-4">
          <div>
            <Label htmlFor="title">CV Title</Label>
            <Input
              id="title"
              placeholder="e.g., Senior Software Engineer CV"
              value={data.title || ""}
              onChange={(e) => onChange({ title: e.target.value })}
            />
            <p className="text-sm text-muted-foreground mt-2">
              Give your CV a descriptive name for easy identification
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Summary */}
      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-semibold">Professional Summary</h3>
              <p className="text-sm text-muted-foreground mt-1">
                {data.summary ? `${data.summary.length} characters` : "Not added"}
              </p>
            </div>
            {data.summary ? (
              <Badge variant="secondary">
                <Icons.check className="mr-1 h-3 w-3" />
                Complete
              </Badge>
            ) : (
              <Badge variant="outline">
                <Icons.x className="mr-1 h-3 w-3" />
                Missing
              </Badge>
            )}
          </div>
          {data.summary && (
            <p className="text-sm text-muted-foreground border-l-2 border-primary pl-4">
              {data.summary}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Experience */}
      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-semibold">Work Experience</h3>
              <p className="text-sm text-muted-foreground mt-1">
                {data.experience?.length || 0} positions added
              </p>
            </div>
            {data.experience && data.experience.length > 0 ? (
              <Badge variant="secondary">
                <Icons.check className="mr-1 h-3 w-3" />
                Complete
              </Badge>
            ) : (
              <Badge variant="outline">
                <Icons.x className="mr-1 h-3 w-3" />
                Missing
              </Badge>
            )}
          </div>

          {data.experience && data.experience.length > 0 && (
            <div className="space-y-2">
              {data.experience.map((exp) => (
                <div key={exp.id} className="text-sm border-l-2 border-muted pl-4">
                  <p className="font-medium">{exp.position}</p>
                  <p className="text-muted-foreground">{exp.company}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Education */}
      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-semibold">Education</h3>
              <p className="text-sm text-muted-foreground mt-1">
                {data.education?.length || 0} entries added
              </p>
            </div>
            {data.education && data.education.length > 0 ? (
              <Badge variant="secondary">
                <Icons.check className="mr-1 h-3 w-3" />
                Complete
              </Badge>
            ) : (
              <Badge variant="outline">
                <Icons.x className="mr-1 h-3 w-3" />
                Missing
              </Badge>
            )}
          </div>

          {data.education && data.education.length > 0 && (
            <div className="space-y-2">
              {data.education.map((edu) => (
                <div key={edu.id} className="text-sm border-l-2 border-muted pl-4">
                  <p className="font-medium">
                    {edu.degree} in {edu.field}
                  </p>
                  <p className="text-muted-foreground">{edu.institution}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Skills */}
      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-semibold">Skills</h3>
              <p className="text-sm text-muted-foreground mt-1">
                {(data.skills?.technical?.length || 0) +
                  (data.skills?.soft?.length || 0)}{" "}
                skills added
              </p>
            </div>
            {data.skills &&
            (data.skills.technical?.length || data.skills.soft?.length) ? (
              <Badge variant="secondary">
                <Icons.check className="mr-1 h-3 w-3" />
                Complete
              </Badge>
            ) : (
              <Badge variant="outline">
                <Icons.x className="mr-1 h-3 w-3" />
                Missing
              </Badge>
            )}
          </div>

          {data.skills && (
            <div className="space-y-4">
              {data.skills.technical && data.skills.technical.length > 0 && (
                <div>
                  <p className="text-sm font-medium mb-2">Technical:</p>
                  <div className="flex flex-wrap gap-2">
                    {data.skills.technical.map((skill, i) => (
                      <Badge key={i} variant="secondary">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {data.skills.soft && data.skills.soft.length > 0 && (
                <div>
                  <p className="text-sm font-medium mb-2">Soft Skills:</p>
                  <div className="flex flex-wrap gap-2">
                    {data.skills.soft.map((skill, i) => (
                      <Badge key={i} variant="outline">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
