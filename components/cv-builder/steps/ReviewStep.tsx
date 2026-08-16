// components/cv-builder/steps/ReviewStep.tsx
"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Icons } from "@/components/ui/icons";
import type { CVFormData } from "@/lib/types/cv";

interface ReviewStepProps {
  data: Partial<CVFormData>;
  onChange: (data: Partial<CVFormData>) => void;
}

export function ReviewStep({ data, onChange }: ReviewStepProps) {
  const completionPercentage = calculateCompletion(data);

  return (
    <div className="space-y-6">
      {/* Completion progress */}
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold">Profile Completion</h3>
                <p className="text-sm text-muted-foreground">
                  {completionPercentage}% complete
                </p>
              </div>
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

            {completionPercentage < 100 && (
              <div className="space-y-2 pt-2">
                <p className="text-sm font-medium">To improve your CV:</p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  {!data.personalInfo?.linkedIn && (
                    <li className="flex items-center gap-2">
                      <Icons.alertCircle className="h-4 w-4 text-orange-500" />
                      Add your LinkedIn profile
                    </li>
                  )}
                  {!data.summary && (
                    <li className="flex items-center gap-2">
                      <Icons.alertCircle className="h-4 w-4 text-orange-500" />
                      Write a professional summary
                    </li>
                  )}
                  {(!data.skills?.technical || data.skills.technical.length < 3) && (
                    <li className="flex items-center gap-2">
                      <Icons.alertCircle className="h-4 w-4 text-orange-500" />
                      Add at least 3 technical skills
                    </li>
                  )}
                </ul>
              </div>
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

      {/* Final checks */}
      <Card className="border-primary">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <Icons.rocket className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold mb-2">Ready to publish?</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Your CV looks great! Click &quot;Publish CV&quot; to save and start
                downloading or sharing it with employers.
              </p>
              <ul className="text-sm space-y-2">
                <li className="flex items-center gap-2">
                  <Icons.check className="h-4 w-4 text-green-500" />
                  <span>ATS-friendly format</span>
                </li>
                <li className="flex items-center gap-2">
                  <Icons.check className="h-4 w-4 text-green-500" />
                  <span>Professional design</span>
                </li>
                <li className="flex items-center gap-2">
                  <Icons.check className="h-4 w-4 text-green-500" />
                  <span>Ready to download</span>
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function calculateCompletion(data: Partial<CVFormData>): number {
  let score = 0;
  const checks = [
    data.personalInfo?.fullName,
    data.personalInfo?.email,
    data.personalInfo?.phone,
    data.personalInfo?.location,
    data.personalInfo?.linkedIn,
    data.summary,
    data.experience && data.experience.length > 0,
    data.education && data.education.length > 0,
    data.skills?.technical && data.skills.technical.length >= 3,
    data.templateId,
  ];

  checks.forEach((check) => {
    if (check) score += 10;
  });

  return score;
}
