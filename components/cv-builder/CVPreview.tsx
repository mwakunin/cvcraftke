// components/cv-builder/CVPreview.tsx
"use client";

import { Card } from "@/components/ui/card";
import type { CVFormData } from "@/lib/types/cv";

interface CVPreviewProps {
  data: Partial<CVFormData>;
}

export function CVPreview({ data }: CVPreviewProps) {
  const accentColor = data.accentColor || "#3b82f6";

  return (
    <Card className="overflow-hidden">
      <div className="aspect-[1/1.4] bg-white dark:bg-gray-900 p-8 overflow-y-auto text-xs">
        {/* Header */}
        <div className="mb-6">
          <h1
            className="text-2xl font-bold mb-1"
            style={{ color: accentColor }}
          >
            {data.personalInfo?.fullName || "Your Name"}
          </h1>
          <div className="text-gray-600 dark:text-gray-400 space-y-1">
            <p>{data.personalInfo?.email || "your.email@example.com"}</p>
            <p>{data.personalInfo?.phone || "+254 XXX XXX XXX"}</p>
            <p>{data.personalInfo?.location || "Nairobi, Kenya"}</p>
            {data.personalInfo?.linkedIn && (
              <p className="text-blue-600">LinkedIn Profile</p>
            )}
          </div>
        </div>

        {/* Summary */}
        {data.summary && (
          <div className="mb-6">
            <h2
              className="text-sm font-bold mb-2 uppercase"
              style={{ color: accentColor }}
            >
              Professional Summary
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
              {data.summary}
            </p>
          </div>
        )}

        {/* Experience */}
        {data.experience && data.experience.length > 0 && (
          <div className="mb-6">
            <h2
              className="text-sm font-bold mb-3 uppercase"
              style={{ color: accentColor }}
            >
              Work Experience
            </h2>
            <div className="space-y-4">
              {data.experience.map((exp) => (
                <div key={exp.id}>
                  <div className="flex justify-between items-start mb-1">
                    <div>
                      <h3 className="font-bold">{exp.position}</h3>
                      <p className="text-gray-600 dark:text-gray-400">
                        {exp.company}
                        {exp.location && ` • ${exp.location}`}
                      </p>
                    </div>
                    <span className="text-gray-500 text-xs whitespace-nowrap ml-2">
                      {exp.startDate && formatDate(exp.startDate)} -{" "}
                      {exp.current ? "Present" : formatDate(exp.endDate)}
                    </span>
                  </div>
                  {exp.achievements && exp.achievements.length > 0 && (
                    <ul className="list-disc list-inside space-y-1 text-gray-700 dark:text-gray-300">
                      {exp.achievements.map((achievement, i) => (
                        <li key={i} className="leading-relaxed">
                          {achievement}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Education */}
        {data.education && data.education.length > 0 && (
          <div className="mb-6">
            <h2
              className="text-sm font-bold mb-3 uppercase"
              style={{ color: accentColor }}
            >
              Education
            </h2>
            <div className="space-y-3">
              {data.education.map((edu) => (
                <div key={edu.id}>
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold">
                        {edu.degree} in {edu.field}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400">
                        {edu.institution}
                        {edu.location && ` • ${edu.location}`}
                      </p>
                      {edu.grade && (
                        <p className="text-gray-500 text-xs">{edu.grade}</p>
                      )}
                    </div>
                    <span className="text-gray-500 text-xs whitespace-nowrap ml-2">
                      {edu.startDate} - {edu.endDate || "Present"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Skills */}
        {data.skills &&
          (data.skills.technical?.length || data.skills.soft?.length) && (
            <div className="mb-6">
              <h2
                className="text-sm font-bold mb-3 uppercase"
                style={{ color: accentColor }}
              >
                Skills
              </h2>
              <div className="space-y-2">
                {data.skills.technical && data.skills.technical.length > 0 && (
                  <div>
                    <span className="font-semibold">Technical: </span>
                    <span className="text-gray-700 dark:text-gray-300">
                      {data.skills.technical.join(", ")}
                    </span>
                  </div>
                )}
                {data.skills.soft && data.skills.soft.length > 0 && (
                  <div>
                    <span className="font-semibold">Soft Skills: </span>
                    <span className="text-gray-700 dark:text-gray-300">
                      {data.skills.soft.join(", ")}
                    </span>
                  </div>
                )}
                {data.skills.languages && data.skills.languages.length > 0 && (
                  <div>
                    <span className="font-semibold">Languages: </span>
                    <span className="text-gray-700 dark:text-gray-300">
                      {data.skills.languages
                        .map(
                          (lang) =>
                            `${lang.language} (${lang.proficiency})`
                        )
                        .join(", ")}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

        {/* Watermark for preview */}
        <div className="text-center text-gray-400 text-xs mt-8">
          Preview Only • Created with CVCraft
        </div>
      </div>
    </Card>
  );
}

function formatDate(date?: string): string {
  if (!date) return "";
  try {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });
  } catch {
    return date;
  }
}
