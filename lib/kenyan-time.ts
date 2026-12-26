/**
 * Dates as people in Kenya see them, whatever time zone the server runs in.
 *
 * Kenya is UTC+3 all year. Shifting by that and then reading UTC fields gives
 * the Kenyan calendar.
 */
const OFFSET_MS = 3 * 60 * 60 * 1000;
export const DAY_MS = 24 * 60 * 60 * 1000;

/** The Kenyan clock, to be read with the UTC methods. */
export const toKenyan = (date: Date) => new Date(date.getTime() + OFFSET_MS);
export const fromKenyan = (date: Date) => new Date(date.getTime() - OFFSET_MS);

/** Whole Kenyan days since 1970, so two dates can be compared by the calendar. */
const dayNumber = (date: Date) =>
  Math.floor(toKenyan(date).getTime() / DAY_MS);

/** The last midnight in Kenya. */
export const startOfDay = (date = new Date()) =>
  fromKenyan(new Date(dayNumber(date) * DAY_MS));

/** "3 December", with the year when it isn't this one. */
export function formatDay(
  date: Date,
  { month = "long", now = new Date() }: { month?: "long" | "short"; now?: Date } = {}
): string {
  const sameYear =
    toKenyan(date).getUTCFullYear() === toKenyan(now).getUTCFullYear();

  return date.toLocaleDateString("en-GB", {
    timeZone: "Africa/Nairobi",
    day: "numeric",
    month,
    ...(!sameYear && { year: "numeric" }),
  });
}

/** "today", "yesterday", "5 days ago", then the date. */
export function formatSince(date: Date, now = new Date()): string {
  const days = dayNumber(now) - dayNumber(date);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return `${days} days ago`;
  return formatDay(date, { now });
}
