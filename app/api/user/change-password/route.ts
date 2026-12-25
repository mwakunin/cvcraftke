// app/api/user/change-password/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { changePasswordSchema } from "@/lib/validations/auth";
import { z } from "zod";
import { EmailNotifications } from "@/lib/email/notifications";

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: req.headers,
    });

    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { currentPassword, newPassword } = changePasswordSchema.parse(body);

    // Delegate to Better Auth: it owns the password hashing scheme (scrypt).
    // Hashing here with bcrypt would write a hash Better Auth cannot verify,
    // silently locking the user out of their own account.
    const { headers } = await auth.api.changePassword({
      body: {
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      },
      headers: req.headers,
      returnHeaders: true,
    });

    // Best-effort notification — a failed email must not fail the change.
    try {
      await EmailNotifications.sendPasswordChanged(session.user.email, session.user.name);
    } catch (emailError) {
      console.error("Password changed, but notification email failed:", emailError);
    }

    // "Other sessions" includes this one: Better Auth replaces it with a new
    // session, and without the new cookie the user is signed out too.
    const response = NextResponse.json({
      success: true,
      message: "Password changed successfully",
    });
    for (const cookie of headers.getSetCookie()) {
      response.headers.append("set-cookie", cookie);
    }
    return response;
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { message: error.issues[0].message },
        { status: 400 }
      );
    }

    // Better Auth throws APIError for a wrong current password.
    if (
      error instanceof Error &&
      /invalid|incorrect|password/i.test(error.message)
    ) {
      return NextResponse.json(
        { message: "Current password is incorrect" },
        { status: 400 }
      );
    }

    console.error("Change password error:", error);
    return NextResponse.json(
      { message: "Failed to change password" },
      { status: 500 }
    );
  }
}
