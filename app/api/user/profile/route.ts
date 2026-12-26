// app/api/user/profile/route.ts
import { NextRequest } from "next/server";
import { auth } from "@/lib/auth/auth";
import { updateProfileSchema } from "@/lib/validations/auth";
import {
  handleApiError,
  requireAuth,
  successResponse,
  validateBody,
  withCookies,
} from "@/lib/api-error";

export async function PATCH(req: NextRequest) {
  try {
    await requireAuth(req.headers);
    const data = await validateBody(req, updateProfileSchema);

    // Better Auth keeps a copy of the user in a cookie for five minutes. Writing
    // to the table directly would leave the old details on screen until then.
    const { headers } = await auth.api.updateUser({
      body: {
        name: data.name,
        phone: data.phone || null,
        location: data.location || null,
        bio: data.bio || null,
        website: data.website || null,
      },
      headers: req.headers,
      returnHeaders: true,
    });

    return withCookies(successResponse({ saved: true }), headers);
  } catch (error) {
    return handleApiError(error);
  }
}
