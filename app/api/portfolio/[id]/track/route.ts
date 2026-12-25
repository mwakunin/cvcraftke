// app/api/portfolio/[id]/track/route.ts
import { NextRequest } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { portfolios, portfolioAnalytics } from "@/lib/db/schema";
import {
  Errors,
  handleApiError,
  successResponse,
  validateBody,
} from "@/lib/api-error";
import { portfolioViewRateLimiter, publicAj } from "@/lib/arcjet";

const viewSchema = z.object({ referrer: z.string().max(2000).optional() });

/** Just the site a visitor came from. The full address can hold private details. */
function referringSite(referrer: string | undefined, ownHost: string | null) {
  try {
    const { host, hostname, protocol } = new URL(referrer ?? "");
    const isWeb = protocol === "https:" || protocol === "http:";
    return isWeb && host !== ownHost ? hostname.replace(/^www\./, "") : null;
  } catch {
    return null; // Typed in, or opened from an app such as WhatsApp.
  }
}

/** Count one visit. Called by the page itself — see components/portfolio/ViewTracker.tsx. */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const decision = await publicAj
      .withRule(portfolioViewRateLimiter)
      .protect(req, { requested: 1 });
    if (decision.isDenied()) throw Errors.TooManyRequests();

    const { referrer } = await validateBody(req, viewSchema);

    const [counted] = await db
      .update(portfolios)
      // updatedAt is when the owner last changed the site, so keep it.
      .set({
        views: sql`${portfolios.views} + 1`,
        updatedAt: sql`${portfolios.updatedAt}`,
      })
      .where(and(eq(portfolios.id, id), eq(portfolios.isPublished, true)))
      .returning({ id: portfolios.id });
    if (!counted) throw Errors.NotFound("Portfolio");

    await db.insert(portfolioAnalytics).values({
      portfolioId: id,
      event: "view",
      referrer: referringSite(referrer, req.headers.get("host")),
    });

    return successResponse({ counted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
