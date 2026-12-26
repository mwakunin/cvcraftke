// lib/types/cv.ts
export interface PersonalInfo {
  fullName: string;
  /** The line under the name. Without one, the latest job is used. */
  headline?: string;
  email: string;
  phone: string;
  location: string;
  linkedIn?: string;
  website?: string;
  github?: string;
}

export interface Experience {
  id: string;
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  description: string;
  descriptionEnhanced?: string;
  achievements: string[];
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field: string;
  location: string;
  startDate: string;
  endDate?: string;
  grade?: string;
  achievements?: string[];
}

export interface Skills {
  technical: string[];
  soft: string[];
  languages: Array<{
    language: string;
    proficiency: "native" | "fluent" | "intermediate" | "basic";
  }>;
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  date: string;
  expiryDate?: string;
  credentialId?: string;
  url?: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  url?: string;
  github?: string;
}

export interface CVFormData {
  title: string;
  templateId: string;
  accentColor: string;
  personalInfo: PersonalInfo;
  summary: string;
  summaryEnhanced?: string;
  experience: Experience[];
  education: Education[];
  skills: Skills;
  certifications: Certification[];
  projects: Project[];
}
