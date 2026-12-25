import { z } from "zod";
import { requiredText } from "./text";

/**
 * Limits on what a suggestion may be asked about. The text is sent to a model
 * that charges by length, so without them one request could cost any amount.
 */
const draft = (max: number, label: string) =>
  requiredText(max, label).min(10, `Write a little more of the ${label} first`);

/** Something the user may not have filled in yet. */
const context = (label: string) =>
  z
    .string()
    .trim()
    .max(120, `Keep the ${label} under 120 characters`)
    .optional();

export const summarySuggestionSchema = z.strictObject({
  summary: draft(2_000, "summary"),
  role: context("job title"),
});

export const experienceSuggestionSchema = z.strictObject({
  description: draft(5_000, "description"),
  position: context("position"),
  company: context("company"),
});

export type SummarySuggestions = Record<
  "conservative" | "dynamic" | "balanced",
  string
>;

export type ExperienceSuggestions = Record<
  "results" | "responsibility" | "balanced",
  string[]
>;
