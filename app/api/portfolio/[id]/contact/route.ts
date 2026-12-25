// app/api/portfolio/[id]/contact/route.ts
import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { portfolios, portfolioAnalytics, users } from "@/lib/db/schema";
import {
  Errors,
  handleApiError,
  successResponse,
  validateBody,
} from "@/lib/api-error";
import { contactFormRateLimiter, publicAj } from "@/lib/arcjet";
import { EmailNotifications } from "@/lib/email/notifications";
import { portfolioUrl } from "@/lib/portfolio-url";
import { contactMessageSchema } from "@/lib/validations/portfolio";

/** Email a visitor's message to the portfolio's owner. */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Anyone can call this and it sends email — without a limit it is an open
    // spam relay pointed at the owner's inbox.
    const decision = await publicAj
      .withRule(contactFormRateLimiter)
      .protect(req, { requested: 1 });
    if (decision.isDenied()) throw Errors.TooManyRequests();

    const { name, email, message } = await validateBody(
      req,
      contactMessageSchema
    );

    const [portfolio] = await db
      .select({
        subdomain: portfolios.subdomain,
        ownerName: users.name,
        ownerEmail: users.email,
      })
      .from(portfolios)
      .innerJoin(users, eq(users.id, portfolios.userId))
      .where(
        and(
          eq(portfolios.id, id),
          eq(portfolios.isPublished, true),
          eq(portfolios.showContactForm, true)
        )
      );
    if (!portfolio) throw Errors.NotFound("Portfolio");

    // Send first, then count: a message that never left must not show up as one.
    await EmailNotifications.sendContactFormNotification(portfolio.ownerEmail, {
      ownerName: portfolio.ownerName,
      senderName: name,
      senderEmail: email,
      message,
      portfolioUrl: portfolioUrl(portfolio.subdomain),
    });

    // Only that it happened. The message itself is in the owner's inbox.
    await db
      .insert(portfolioAnalytics)
      .values({ portfolioId: id, event: "contact_form" });

    return successResponse({ sent: true });
  } catch (error) {
    return handleApiError(error);
  }
}
