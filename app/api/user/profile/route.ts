// app/api/user/profile/route.ts
import { NextRequest } from "next/server";
import { auth } from "@/lib/auth/auth";
import { updateProfileSchema } from "@/lib/validations/auth";
import {
  handleApiError,
  requireAuth,
  successResponse,
  validateBody,
} from "@/lib/api-error";

export async function PATCH(req: NextRequest) {
  try {
    await requireAuth(req.headers);
    const data = await validateBody(req, updateProfileSchema);

    await auth.api.updateUser({
      body: {
        name: data.name,
        phone: data.phone || null,
        location: data.location || null,
        bio: data.bio || null,
        website: data.website || null,
      },
      headers: req.headers,
    });

    return successResponse({ saved: true });
  } catch (error) {
    return handleApiError(error);
  }
}
