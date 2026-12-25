// lib/types/cover-letter.ts
export interface CoverLetterFormData {
  cvId?: string;
  jobTitle: string;
  companyName: string;
  jobDescription?: string;
  hiringManagerName?: string;
  tone: "professional" | "enthusiastic" | "creative" | "formal";
  includeContactInfo: boolean;
}

export interface CoverLetter {
  id: string;
  userId: string;
  cvId?: string;
  jobTitle: string;
  companyName: string;
  content: string;
  tone: string;
  createdAt: Date;
  updatedAt: Date;
}
