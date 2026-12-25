// app/api/portfolio/[id]/track/route.ts
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { portfolios, portfolioAnalytics } from "@/lib/db/schema";
import { eq, sql } from "drizzle-orm";
import { aj, publicRateLimiter } from "@/lib/arcjet";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Unauthenticated endpoint that increments a counter — rate limit by IP so
    // the view count cannot be inflated with a loop.
    const decision = await aj
      .withRule(publicRateLimiter)
      .protect(req, { userId: id, requested: 1 });

    if (decision.isDenied()) {
      return NextResponse.json(
        { error: "Too many requests" },
        { status: 429 }
      );
    }

    const { event, metadata } = await req.json();

    // Get IP and user agent
    const ipAddress =
      req.headers.get("x-forwarded-for")?.split(",")[0] ||
      req.headers.get("x-real-ip") ||
      "unknown";
    const userAgent = req.headers.get("user-agent") || "unknown";
    const referrer = req.headers.get("referer") || null;

    // Track event
    await db.insert(portfolioAnalytics).values({
      portfolioId: id,
      event,
      metadata: metadata || null,
      ipAddress,
      userAgent,
      referrer,
    });

    // Update view count if it's a view event
    if (event === "view") {
      await db
        .update(portfolios)
        .set({ views: sql`${portfolios.views} + 1` })
        .where(eq(portfolios.id, id));
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error tracking event:", error);
    return NextResponse.json(
      { error: "Failed to track event" },
      { status: 500 }
    );
  }
}
