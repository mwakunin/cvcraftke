// app/api/auth/forgot-password/route.ts
import { NextRequest, NextResponse } from "next/server";
import { passwordResetRateLimiter, publicAj } from "@/lib/arcjet";
import { auth } from "@/lib/auth/auth";
import { forgotPasswordSchema } from "@/lib/validations/auth";
import { z } from "zod";

export async function POST(req: NextRequest) {
  try {
    // Better Auth's own limit covers its endpoints, not calls made from here.
    // Without this one, anybody could flood any user's inbox.
    const decision = await publicAj
      .withRule(passwordResetRateLimiter)
      .protect(req, { requested: 1 });
    if (decision.isDenied()) {
      return NextResponse.json(
        { message: "Too many requests. Try again in an hour." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { email } = forgotPasswordSchema.parse(body);

    // Without redirectTo, the link in the email has nowhere to land and shows
    // an "invalid token" error instead of the reset form.
    await auth.api.requestPasswordReset({
      body: { email, redirectTo: "/reset-password" },
    });

    return NextResponse.json({
      success: true,
      message: "Password reset email sent",
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { message: error.issues[0].message },
        { status: 400 }
      );
    }

    console.error("Forgot password error:", error);
    return NextResponse.json(
      { message: "Failed to send reset email" },
      { status: 500 }
    );
  }
}
