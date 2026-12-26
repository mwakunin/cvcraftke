// lib/validations/cv.ts
import { z } from "zod";

/** Shown as a link on public portfolios, so only web addresses are accepted. */
const webUrl = z
  .url({ protocol: /^https?$/, error: "Enter a full address, starting with https://" })
  .optional()
  .or(z.literal(""));

export const personalInfoSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  headline: z.string().max(100, "Keep this to 100 characters").optional(),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Invalid phone number"),
  location: z.string().min(2, "Location is required"),
  linkedIn: webUrl,
  website: webUrl,
  github: webUrl,
});

export const experienceSchema = z.object({
  id: z.string(),
  company: z.string().min(1, "Company name is required"),
  position: z.string().min(1, "Position is required"),
  location: z.string(),
  startDate: z.string(),
  endDate: z.string().optional(),
  current: z.boolean(),
  description: z.string(),
  descriptionEnhanced: z.string().optional(),
  achievements: z.array(z.string()),
});

export const educationSchema = z.object({
  id: z.string(),
  institution: z.string().min(1, "Institution is required"),
  degree: z.string().min(1, "Degree is required"),
  field: z.string().min(1, "Field of study is required"),
  location: z.string(),
  startDate: z.string(),
  endDate: z.string().optional(),
  grade: z.string().optional(),
  achievements: z.array(z.string()).optional(),
});

export const skillsSchema = z.object({
  technical: z.array(z.string()),
  soft: z.array(z.string()),
  languages: z.array(
    z.object({
      language: z.string(),
      proficiency: z.enum(["native", "fluent", "intermediate", "basic"]),
    })
  ),
});

export const certificationSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Certification name is required"),
  issuer: z.string(),
  date: z.string(),
  expiryDate: z.string().optional(),
  credentialId: z.string().optional(),
  url: webUrl,
});

export const projectSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Project name is required"),
  description: z.string(),
  technologies: z.array(z.string()),
  url: webUrl,
  github: webUrl,
});

export const cvSchema = z.object({
  title: z.string().min(1, "Title is required"),
  templateId: z.string().min(1, "Template is required"),
  accentColor: z.string().regex(/^#[0-9a-f]{6}$/i, "Invalid colour"),
  personalInfo: personalInfoSchema,
  summary: z.string().optional(),
  summaryEnhanced: z.string().optional(),
  experience: z.array(experienceSchema).optional(),
  education: z.array(educationSchema).optional(),
  skills: skillsSchema.optional(),
  certifications: z.array(certificationSchema).optional(),
  projects: z.array(projectSchema).optional(),
});

/**
 * Edits. `.strict()` so a client cannot smuggle in `userId`, `atsScore`, or
 * anything else the update path spreads straight into the row.
 */
export const cvUpdateSchema = cvSchema.partial().strict();
