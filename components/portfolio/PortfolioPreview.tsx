// components/portfolio/PortfolioPreview.tsx
"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icons";
import { Badge } from "@/components/ui/badge";
export type CvRow = typeof import("@/lib/db/schema").cvs.$inferSelect;

export type PortfolioConfig = {
  theme: string;
  primaryColor: string;
  fontFamily: string;
  showContactForm: boolean;
  showSocialLinks: boolean;
  showResume: boolean;
};

interface PortfolioPreviewProps {
  cvData: CvRow;
  config: PortfolioConfig;
}

export function PortfolioPreview({ cvData, config }: PortfolioPreviewProps) {
  if (!cvData) {
    return (
      <Card className="aspect-[9/16] flex items-center justify-center">
        <p className="text-muted-foreground">Select a CV to preview</p>
      </Card>
    );
  }

  const { primaryColor, fontFamily } = config;

  return (
    <Card className="overflow-hidden">
      <div
        className="aspect-[9/16] bg-white dark:bg-gray-900 overflow-y-auto text-xs p-8"
        style={{ fontFamily }}
      >
        {/* Hero Section */}
        <div className="text-center mb-8">
          <div
            className="h-24 w-24 rounded-full mx-auto mb-4"
            style={{ backgroundColor: primaryColor }}
          />
          <h1
            className="text-2xl font-bold mb-2"
            style={{ color: primaryColor }}
          >
            {cvData.personalInfo?.fullName || "Your Name"}
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            {cvData.experience?.[0]?.position || "Your Title"}
          </p>

          {config.showSocialLinks && (
            <div className="flex justify-center gap-3">
              <button
                className="h-8 w-8 rounded-full flex items-center justify-center border"
                style={{ borderColor: primaryColor, color: primaryColor }}
              >
                <Icons.linkedin className="h-4 w-4" />
              </button>
              <button
                className="h-8 w-8 rounded-full flex items-center justify-center border"
                style={{ borderColor: primaryColor, color: primaryColor }}
              >
                <Icons.github className="h-4 w-4" />
              </button>
              <button
                className="h-8 w-8 rounded-full flex items-center justify-center border"
                style={{ borderColor: primaryColor, color: primaryColor }}
              >
                <Icons.mail className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Summary */}
        {cvData.summary && (
          <div className="mb-6">
            <h2
              className="text-sm font-bold mb-2 uppercase"
              style={{ color: primaryColor }}
            >
              About Me
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
              {cvData.summary}
            </p>
          </div>
        )}

        {/* Experience */}
        {cvData.experience && cvData.experience.length > 0 && (
          <div className="mb-6">
            <h2
              className="text-sm font-bold mb-3 uppercase"
              style={{ color: primaryColor }}
            >
              Experience
            </h2>
            <div className="space-y-4">
              {(cvData.experience ?? []).slice(0, 2).map((exp) => (
                <div key={exp.id} className="border-l-2 pl-4" style={{ borderColor: primaryColor }}>
                  <h3 className="font-bold text-sm">{exp.position}</h3>
                  <p className="text-gray-600 dark:text-gray-400 text-xs">
                    {exp.company}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Skills */}
        {cvData.skills?.technical && (
          <div className="mb-6">
            <h2
              className="text-sm font-bold mb-3 uppercase"
              style={{ color: primaryColor }}
            >
              Skills
            </h2>
            <div className="flex flex-wrap gap-2">
              {cvData.skills.technical.slice(0, 6).map((skill: string, i: number) => (
                <Badge
                  key={i}
                  variant="secondary"
                  style={{
                    backgroundColor: `${primaryColor}15`,
                    color: primaryColor,
                  }}
                >
                  {skill}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Contact CTA */}
        {config.showContactForm && (
          <div className="text-center mt-8">
            <Button
              style={{ backgroundColor: primaryColor }}
              className="w-full"
            >
              Get In Touch
            </Button>
          </div>
        )}

        {/* Resume Download */}
        {config.showResume && (
          <div className="text-center mt-4">
            <Button variant="outline" className="w-full">
              <Icons.download className="mr-2 h-4 w-4" />
              Download Resume
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}
