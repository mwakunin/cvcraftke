/** A refused or failed request. `message` is written for the user. */
export class RequestError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
    this.name = "RequestError";
  }
}

/**
 * Call one of our own route handlers from the browser. Returns the `data` that
 * `successResponse` wrapped, and throws the `error` that `handleApiError` sent.
 */
export async function request<T = unknown>(
  url: string,
  { method = "POST", body }: { method?: string; body?: unknown } = {}
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      ...(body !== undefined && {
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
    });
  } catch {
    throw new RequestError(
      "Couldn't connect. Check your internet and try again.",
      0
    );
  }

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new RequestError(
      // Better Auth, and our two routes beside it, call it `message`.
      payload?.error ||
        payload?.message ||
        "Something went wrong. Try again in a few minutes.",
      response.status
    );
  }
  return payload?.data as T;
}

export function messageOf(error: unknown): string {
  return error instanceof RequestError
    ? error.message
    : "Something went wrong. Try again in a few minutes.";
}
