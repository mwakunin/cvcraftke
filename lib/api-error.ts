// lib/api-error.ts
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import * as Sentry from "@sentry/nextjs";

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code?: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function handleApiError(error: unknown): NextResponse {
  // Log error to console
  console.error("API Error:", error);

  // Validation errors (Zod)
  if (error instanceof ZodError) {
    const formattedErrors = error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));

    return NextResponse.json(
      {
        error: "Validation failed",
        code: "VALIDATION_ERROR",
        details: formattedErrors,
      },
      { status: 400 }
    );
  }

  // Custom API errors
  if (error instanceof ApiError) {
    Sentry.captureException(error, {
      level: error.statusCode >= 500 ? "error" : "warning",
    });

    return NextResponse.json(
      {
        error: error.message,
        code: error.code,
      },
      { status: error.statusCode }
    );
  }

  // Database errors
  if (error instanceof Error && error.message.includes("unique constraint")) {
    return NextResponse.json(
      {
        error: "Resource already exists",
        code: "DUPLICATE_RESOURCE",
      },
      { status: 409 }
    );
  }

  // Generic errors
  if (error instanceof Error) {
    Sentry.captureException(error);

    // Don't expose internal error messages in production
    const isDev = process.env.NODE_ENV === "development";
    const message = isDev ? error.message : "Internal server error";

    return NextResponse.json(
      {
        error: message,
        code: "INTERNAL_ERROR",
      },
      { status: 500 }
    );
  }

  // Unknown errors
  Sentry.captureException(error);
  return NextResponse.json(
    {
      error: "An unexpected error occurred",
      code: "UNKNOWN_ERROR",
    },
    { status: 500 }
  );
}

// Helper function to require authentication
export async function requireAuth(headers: Headers) {
  const { auth } = await import("@/lib/auth/auth");
  const session = await auth.api.getSession({ headers });

  if (!session) {
    throw new ApiError(401, "Unauthorized", "UNAUTHORIZED");
  }

  return session;
}

// Helper to validate request body
export async function validateBody<T>(
  req: Request,
  schema: { parse: (data: unknown) => T }
): Promise<T> {
  const body = await req.json();
  return schema.parse(body);
}

// Rate limiting lives in lib/arcjet.ts. An in-memory Map cannot rate-limit on
// serverless — it is per-instance and resets on every cold start.

// Standard success response
export function successResponse<T>(data: T, status: number = 200): NextResponse {
  return NextResponse.json({ success: true, data }, { status });
}

// Standard error responses
export const Errors = {
  Unauthorized: () => new ApiError(401, "Unauthorized", "UNAUTHORIZED"),
  Forbidden: (message = "Forbidden") => new ApiError(403, message, "FORBIDDEN"),
  NotFound: (resource = "Resource") =>
    new ApiError(404, `${resource} not found`, "NOT_FOUND"),
  BadRequest: (message = "Bad request") =>
    new ApiError(400, message, "BAD_REQUEST"),
  TooManyRequests: () =>
    new ApiError(429, "Too many requests", "RATE_LIMIT_EXCEEDED"),
  InternalError: (message = "Internal server error") =>
    new ApiError(500, message, "INTERNAL_ERROR"),
};

