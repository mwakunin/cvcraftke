// lib/mpesa/callback-url.ts

/**
 * Safaricom does not sign its callbacks, so the endpoint is an unauthenticated
 * public POST. A secret path segment makes it unguessable, which is the cheapest
 * of the three defences (the others — never trusting the payload, and being
 * idempotent — live in the callback handler itself).
 *
 * MPESA_CALLBACK_URL is the public origin + path that Safaricom can reach; in
 * local development that is a tunnel (cloudflared / ngrok), never localhost.
 */
export function callbackSecret(): string {
  const secret = process.env.MPESA_CALLBACK_SECRET;
  if (!secret) throw new Error("MPESA_CALLBACK_SECRET is not set");
  return secret;
}

/**
 * The payment's own id goes in the path so a result can always be matched to
 * its row, even if we never learned the CheckoutRequestID (the push timed out,
 * or the write after it failed).
 */
export function callbackUrl(paymentId: string): string {
  const base = process.env.MPESA_CALLBACK_URL;
  if (!base) throw new Error("MPESA_CALLBACK_URL is not set");

  return `${base.replace(/\/$/, "")}/${callbackSecret()}/${paymentId}`;
}

/** Constant-time-ish comparison so the secret can't be probed byte by byte. */
export function isValidCallbackSecret(candidate: string): boolean {
  const expected = callbackSecret();

  if (candidate.length !== expected.length) return false;

  let mismatch = 0;
  for (let i = 0; i < expected.length; i++) {
    mismatch |= candidate.charCodeAt(i) ^ expected.charCodeAt(i);
  }

  return mismatch === 0;
}
