import { z } from "zod";
import { PORTFOLIO_FONTS, PORTFOLIO_THEMES } from "@/lib/portfolio";
import { isReservedName, PORTFOLIO_NAME } from "@/lib/portfolio-url";

export const SEO_TITLE_MAX = 60;
export const SEO_DESCRIPTION_MAX = 160;

const optionalText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `Keep the ${label} under ${max} characters`)
    .nullable()
    .transform((text) => text || null);

export const portfolioSchema = z.strictObject({
  cvId: z.uuid("Choose a CV"),
  subdomain: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      PORTFOLIO_NAME,
      "Use 3 to 40 letters, numbers or hyphens for the address"
    )
    .refine((name) => !isReservedName(name), "That address isn't available"),
  theme: z.enum(PORTFOLIO_THEMES.map((theme) => theme.id)),
  primaryColor: z.string().regex(/^#[0-9a-f]{6}$/i, "Invalid colour"),
  fontFamily: z.enum(PORTFOLIO_FONTS.map((font) => font.id)),
  showContactForm: z.boolean(),
  showSocialLinks: z.boolean(),
  showResume: z.boolean(),
  seoTitle: optionalText(SEO_TITLE_MAX, "page title"),
  seoDescription: optionalText(SEO_DESCRIPTION_MAX, "description"),
});

/**
 * Edits. Only the fields listed can change: `views` and `userId` can't be sent
 * in, because the parsed result goes straight into the UPDATE.
 */
export const portfolioUpdateSchema = portfolioSchema
  .extend({ isPublished: z.boolean() })
  .partial();

export const contactMessageSchema = z.object({
  name: z.string().trim().min(1, "Enter your name").max(100),
  email: z.email("Enter a valid email address"),
  message: z.string().trim().min(1, "Write a message").max(5000),
});
