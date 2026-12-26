import { z } from "zod";

/** A form field that may be left empty. Empty is stored as null. */
export const optionalText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `Keep the ${label} under ${max} characters`)
    .nullable()
    .transform((text) => text || null);

/** A form field that must be filled in. */
export const requiredText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .min(1, `Enter the ${label}`)
    .max(max, `Keep the ${label} under ${max} characters`);
