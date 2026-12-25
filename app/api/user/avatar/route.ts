// app/api/user/avatar/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import sharp from "sharp";
import { nanoid } from "nanoid";
import {
  avatarFolder,
  isStorageConfigured,
  uploadPublicObject,
} from "@/lib/storage";

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: req.headers,
    });

    if (!session) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("avatar") as File;

    if (!file) {
      return NextResponse.json(
        { message: "No file uploaded" },
        { status: 400 }
      );
    }

    if (!isStorageConfigured()) {
      return NextResponse.json(
        { message: "Avatar uploads are not configured on this server" },
        { status: 503 }
      );
    }

    // Validate file type
    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { message: "File must be an image" },
        { status: 400 }
      );
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { message: "File must be less than 5MB" },
        { status: 400 }
      );
    }

    // Read file buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Re-encoding through sharp also validates that the bytes really are an
    // image — the client-supplied MIME type alone proves nothing.
    const processedImage = await sharp(buffer)
      .resize(400, 400, { fit: "cover" })
      .jpeg({ quality: 90 })
      .toBuffer();

    const key = `${avatarFolder(session.user.id)}${nanoid()}.jpg`;
    const imageUrl = await uploadPublicObject(key, processedImage, "image/jpeg");

    // Update user record
    await db
      .update(users)
      .set({
        image: imageUrl,
        updatedAt: new Date(),
      })
      .where(eq(users.id, session.user.id));

    return NextResponse.json({
      success: true,
      imageUrl,
    });
  } catch (error) {
    console.error("Avatar upload error:", error);
    return NextResponse.json(
      { message: "Failed to upload avatar" },
      { status: 500 }
    );
  }
}
