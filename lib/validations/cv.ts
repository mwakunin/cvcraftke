// lib/validations/cv.ts
import { z } from "zod";

export const personalInfoSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Invalid phone number"),
  location: z.string().min(2, "Location is required"),
  linkedIn: z.string().url().optional().or(z.literal("")),
  website: z.string().url().optional().or(z.literal("")),
  github: z.string().url().optional().or(z.literal("")),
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

export const cvSchema = z.object({
  title: z.string().min(1, "Title is required"),
  templateId: z.string().min(1, "Template is required"),
  accentColor: z.string(),
  personalInfo: personalInfoSchema,
  summary: z.string().optional(),
  summaryEnhanced: z.string().optional(),
  experience: z.array(experienceSchema).optional(),
  education: z.array(educationSchema).optional(),
  skills: skillsSchema.optional(),
  certifications: z.array(z.any()).optional(),
  projects: z.array(z.any()).optional(),
});

/**
 * Edits. `.strict()` so a client cannot smuggle in `userId`, `atsScore`, or
 * anything else the update path spreads straight into the row.
 */
export const cvUpdateSchema = cvSchema.partial().strict();
