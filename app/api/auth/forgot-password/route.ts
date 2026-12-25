// app/api/auth/forgot-password/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { forgotPasswordSchema } from "@/lib/validations/auth";
import { z } from "zod";

export async function POST(req: NextRequest) {
  try {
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

    return NextResponse.json(
      { message: "Failed to send reset email" },
      { status: 500 }
    );
  }
}
