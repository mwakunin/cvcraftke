// lib/types/portfolio.ts
export interface PortfolioConfig {
  subdomain: string; // username.cvcraftsite.com
  customDomain?: string;
  theme: "minimal" | "modern" | "creative" | "professional";
  primaryColor: string;
  fontFamily: string;
  showContactForm: boolean;
  showSocialLinks: boolean;
  showResume: boolean;
}

export interface Portfolio {
  id: string;
  userId: string;
  cvId: string;
  subdomain: string;
  customDomain?: string;
  config: PortfolioConfig;
  isPublished: boolean;
  views: number;
  createdAt: Date;
  updatedAt: Date;
}
