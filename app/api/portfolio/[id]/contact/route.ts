// app/api/portfolio/[id]/contact/route.ts
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { portfolios, portfolioAnalytics, cvs, users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { sendEmail } from "@/lib/email/resend";
import { ContactFormEmail } from "@/lib/email/templates/contact-form";
import { aj, contactFormRateLimiter } from "@/lib/arcjet";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email(),
  message: z.string().min(1).max(5000),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Unauthenticated endpoint that sends email — without a limit this is an
    // open spam relay pointed at the portfolio owner's inbox.
    const decision = await aj
      .withRule(contactFormRateLimiter)
      .protect(req, { userId: id, requested: 1 });

    if (decision.isDenied()) {
      return NextResponse.json(
        { error: "Too many messages. Please try again later." },
        { status: 429 }
      );
    }

    const parsed = contactSchema.safeParse(await req.json());

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid contact details", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const { name, email, message } = parsed.data;

    // Get portfolio and owner
    const [portfolio] = await db
      .select({
        portfolio: portfolios,
        cv: cvs,
        owner: users,
      })
      .from(portfolios)
      .innerJoin(cvs, eq(cvs.id, portfolios.cvId))
      .innerJoin(users, eq(users.id, portfolios.userId))
      .where(eq(portfolios.id, id));

    if (!portfolio) {
      return NextResponse.json(
        { error: "Portfolio not found" },
        { status: 404 }
      );
    }

    // Track contact form submission
    await db.insert(portfolioAnalytics).values({
      portfolioId: id,
      event: "contact_form",
      metadata: { name, email, message: message.substring(0, 100) },
    });

    // Send email to portfolio owner
    await sendEmail({
      to: portfolio.owner.email,
      subject: `New message from ${name} via your portfolio`,
      react: ContactFormEmail({
        ownerName: portfolio.cv.personalInfo.fullName,
        senderName: name,
        senderEmail: email,
        message,
        portfolioUrl: `https://${portfolio.portfolio.subdomain}.cvcraftsite.com`,
      }),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error handling contact form:", error);
    return NextResponse.json(
      { error: "Failed to send message" },
      { status: 500 }
    );
  }
}
