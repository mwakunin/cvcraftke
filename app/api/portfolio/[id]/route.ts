// app/api/portfolio/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { db } from "@/lib/db";
import { portfolios } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { z } from "zod";

/**
 * Allowlist of client-editable portfolio fields. Without this, the raw body was
 * spread straight into the UPDATE, letting a client set `views`, `userId`, or
 * `customDomain` directly.
 */
const portfolioUpdateSchema = z
  .object({
    theme: z.string().min(1).max(50),
    primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Invalid hex colour"),
    fontFamily: z.string().min(1).max(100),
    showContactForm: z.boolean(),
    showSocialLinks: z.boolean(),
    showResume: z.boolean(),
    isPublished: z.boolean(),
    seoTitle: z.string().max(200).nullable(),
    seoDescription: z.string().max(500).nullable(),
  })
  .partial()
  .strict();

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const parsed = portfolioUpdateSchema.safeParse(await req.json());

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid update", details: parsed.error.issues },
        { status: 400 }
      );
    }

    // Update portfolio
    const [updated] = await db
      .update(portfolios)
      .set({
        ...parsed.data,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(portfolios.id, id),
          eq(portfolios.userId, session.user.id)
        )
      )
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Portfolio not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, portfolio: updated });
  } catch (error) {
    console.error("Error updating portfolio:", error);
    return NextResponse.json(
      { error: "Failed to update portfolio" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await db
      .delete(portfolios)
      .where(
        and(
          eq(portfolios.id, id),
          eq(portfolios.userId, session.user.id)
        )
      );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting portfolio:", error);
    return NextResponse.json(
      { error: "Failed to delete portfolio" },
      { status: 500 }
    );
  }
}
