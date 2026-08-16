// lib/mpesa/phone.ts

/**
 * Normalise a Kenyan mobile number to the MSISDN format Safaricom requires:
 * `2547XXXXXXXX` or `2541XXXXXXXX`, digits only, no leading `+`.
 *
 * Users type these every which way — `0712…`, `+254712…`, `254 712 …`,
 * `0110…` — and the STK push silently fails on anything else.
 */
export function normalizeKenyanPhone(input: string): string | null {
  if (!input) return null;

  // Strip everything that isn't a digit (spaces, dashes, brackets, leading +).
  const digits = input.replace(/\D/g, "");

  let msisdn: string;

  if (/^254[17]\d{8}$/.test(digits)) {
    // Already correct: 2547XXXXXXXX / 2541XXXXXXXX
    msisdn = digits;
  } else if (/^0[17]\d{8}$/.test(digits)) {
    // Local format: 07XXXXXXXX / 01XXXXXXXX
    msisdn = `254${digits.slice(1)}`;
  } else if (/^[17]\d{8}$/.test(digits)) {
    // Bare subscriber number: 7XXXXXXXX / 1XXXXXXXX
    msisdn = `254${digits}`;
  } else {
    return null;
  }

  return msisdn;
}

export function isValidKenyanPhone(input: string): boolean {
  return normalizeKenyanPhone(input) !== null;
}

/** Mask for display/logging: 254712345678 -> 2547****5678 */
export function maskPhone(msisdn: string): string {
  if (msisdn.length < 8) return "****";
  return `${msisdn.slice(0, 4)}****${msisdn.slice(-4)}`;
}
