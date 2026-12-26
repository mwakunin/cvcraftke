// lib/mpesa/client.ts

/**
 * Safaricom Daraja client — STK Push (Lipa Na M-Pesa Online).
 *
 * Only the C2B STK flow is implemented. MPESA_INITIATOR_NAME and
 * MPESA_SECURITY_CREDENTIAL in .env.example belong to the B2C/reversal APIs and
 * are deliberately unused here.
 */

const SANDBOX_BASE = "https://sandbox.safaricom.co.ke";
const PRODUCTION_BASE = "https://api.safaricom.co.ke";

function baseUrl(): string {
  return process.env.MPESA_ENV === "production" ? PRODUCTION_BASE : SANDBOX_BASE;
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

export function isMpesaConfigured(): boolean {
  return Boolean(
    process.env.MPESA_CONSUMER_KEY &&
      process.env.MPESA_CONSUMER_SECRET &&
      process.env.MPESA_PASSKEY &&
      process.env.MPESA_SHORTCODE &&
      process.env.MPESA_CALLBACK_URL &&
      process.env.MPESA_CALLBACK_SECRET
  );
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

let cachedToken: { value: string; expiresAt: number } | null = null;

/**
 * Daraja access tokens last ~1h. Cache in-process and refresh a minute early;
 * on serverless this simply misses more often, which is harmless.
 */
export async function getAccessToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt) {
    return cachedToken.value;
  }

  const credentials = Buffer.from(
    `${requireEnv("MPESA_CONSUMER_KEY")}:${requireEnv("MPESA_CONSUMER_SECRET")}`
  ).toString("base64");

  const response = await fetch(
    `${baseUrl()}/oauth/v1/generate?grant_type=client_credentials`,
    { headers: { Authorization: `Basic ${credentials}` }, cache: "no-store" }
  );

  if (!response.ok) {
    throw new Error(
      `M-Pesa auth failed (${response.status}): ${await response.text()}`
    );
  }

  const data = (await response.json()) as {
    access_token: string;
    expires_in: string;
  };

  const ttlSeconds = Number(data.expires_in) || 3599;
  cachedToken = {
    value: data.access_token,
    expiresAt: Date.now() + (ttlSeconds - 60) * 1000,
  };

  return cachedToken.value;
}

// ---------------------------------------------------------------------------
// Request signing
// ---------------------------------------------------------------------------

/** Daraja wants the timestamp as local `yyyyMMddHHmmss`. */
function timestamp(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return [
    now.getFullYear(),
    pad(now.getMonth() + 1),
    pad(now.getDate()),
    pad(now.getHours()),
    pad(now.getMinutes()),
    pad(now.getSeconds()),
  ].join("");
}

function password(ts: string): string {
  return Buffer.from(
    `${requireEnv("MPESA_SHORTCODE")}${requireEnv("MPESA_PASSKEY")}${ts}`
  ).toString("base64");
}

// ---------------------------------------------------------------------------
// STK Push
// ---------------------------------------------------------------------------

export interface StkPushParams {
  /** Normalised MSISDN, e.g. 254712345678 */
  phone: string;
  /** Integer KES — Daraja rejects decimals. */
  amount: number;
  accountReference: string;
  description: string;
  callbackUrl: string;
}

export interface StkPushResult {
  merchantRequestId: string;
  checkoutRequestId: string;
  customerMessage: string;
}

/**
 * Thrown when no prompt can have reached the customer's phone: we could not
 * sign in to Daraja, or it refused the request. Any other error from `stkPush`
 * (a timeout, say) is ambiguous — the prompt may be ringing — so the payment
 * has to stay open for a callback.
 */
export class StkPushNotSentError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "StkPushNotSentError";
  }
}

/** Daraja caps these two fields; over-long values are rejected. */
const ACCOUNT_REFERENCE_MAX = 12;
const TRANSACTION_DESC_MAX = 13;

export async function stkPush(params: StkPushParams): Promise<StkPushResult> {
  const ts = timestamp();
  const shortcode = requireEnv("MPESA_SHORTCODE");

  let accessToken: string;
  try {
    accessToken = await getAccessToken();
  } catch (error) {
    throw new StkPushNotSentError("Could not sign in to M-Pesa", {
      cause: error,
    });
  }

  const response = await fetch(
    `${baseUrl()}/mpesa/stkpush/v1/processrequest`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
      body: JSON.stringify({
        BusinessShortCode: shortcode,
        Password: password(ts),
        Timestamp: ts,
        TransactionType: "CustomerPayBillOnline",
        Amount: Math.round(params.amount),
        PartyA: params.phone,
        PartyB: shortcode,
        PhoneNumber: params.phone,
        CallBackURL: params.callbackUrl,
        AccountReference: params.accountReference.slice(0, ACCOUNT_REFERENCE_MAX),
        TransactionDesc: params.description.slice(0, TRANSACTION_DESC_MAX),
      }),
    }
  );

  const data = (await response.json()) as Record<string, string>;

  // Daraja signals failure with ResponseCode !== "0", often on an HTTP 200.
  if (!response.ok || data.ResponseCode !== "0") {
    throw new StkPushNotSentError(
      `STK push rejected: ${data.errorMessage ?? data.ResponseDescription ?? JSON.stringify(data)}`
    );
  }

  return {
    merchantRequestId: data.MerchantRequestID,
    checkoutRequestId: data.CheckoutRequestID,
    customerMessage: data.CustomerMessage,
  };
}

// ---------------------------------------------------------------------------
// STK Query — the fallback when a callback never arrives
// ---------------------------------------------------------------------------

export interface StkQueryResult {
  resultCode: number;
  resultDesc: string;
}

/**
 * Ask Safaricom what happened to a push. Used by the status endpoint and the
 * reconciliation sweep so an abandoned prompt or a dropped callback still
 * resolves instead of sitting `pending` forever.
 */
export async function stkQuery(
  checkoutRequestId: string
): Promise<StkQueryResult> {
  const ts = timestamp();

  const response = await fetch(`${baseUrl()}/mpesa/stkpushquery/v1/query`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${await getAccessToken()}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
    body: JSON.stringify({
      BusinessShortCode: requireEnv("MPESA_SHORTCODE"),
      Password: password(ts),
      Timestamp: ts,
      CheckoutRequestID: checkoutRequestId,
    }),
  });

  const data = (await response.json()) as Record<string, string>;

  if (!response.ok) {
    throw new Error(
      `STK query failed: ${data.errorMessage ?? JSON.stringify(data)}`
    );
  }

  return {
    resultCode: Number(data.ResultCode),
    resultDesc: data.ResultDesc ?? "",
  };
}

/**
 * Result codes that mean a push is over. A query can also come back with "still
 * processing" answers, and Safaricom adds codes over time, so anything not
 * listed is treated as "don't know yet" rather than as a failure.
 */
const FINAL_RESULT_CODES: ReadonlySet<number> = new Set([
  0, // paid
  1, // insufficient balance
  1019, // transaction expired
  1025, // could not send the prompt
  1032, // cancelled by the customer
  1037, // no response from the phone
  2001, // wrong PIN
  9999, // could not send the prompt
]);

export function isConclusiveResultCode(code: number): boolean {
  return FINAL_RESULT_CODES.has(code);
}

/**
 * Map a Daraja ResultCode to our payment status.
 * 0 = success, 1032 = cancelled by user, 1037 = timeout / no response.
 */
export function resultCodeToStatus(
  code: number
): "success" | "cancelled" | "failed" {
  if (code === 0) return "success";
  if (code === 1032) return "cancelled";
  return "failed";
}
