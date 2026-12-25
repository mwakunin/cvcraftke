// app/api/portfolio/route.ts
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { portfolios } from "@/lib/db/schema";
import {
  Errors,
  handleApiError,
  requireAuth,
  successResponse,
  validateBody,
} from "@/lib/api-error";
import { assertOwnsCv, saveWithUniqueName } from "@/lib/portfolio-access";
import { isPaidUser } from "@/lib/subscription";
import { portfolioSchema } from "@/lib/validations/portfolio";

/** Create a portfolio and put it online. */
export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth(req.headers);
    const values = await validateBody(req, portfolioSchema);

    if (!(await isPaidUser(session.user.id))) {
      throw Errors.Forbidden("Portfolio websites are part of Premium");
    }
    await assertOwnsCv(session.user.id, values.cvId);

    const [created] = await saveWithUniqueName(() =>
      db
        .insert(portfolios)
        .values({ ...values, userId: session.user.id, isPublished: true })
        .returning({ id: portfolios.id })
    );

    return successResponse({ id: created.id }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
