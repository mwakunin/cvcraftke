// lib/storage.ts
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

/**
 * Object storage for user uploads.
 *
 * Avatars used to be written to `public/avatars/` with fs.writeFile. That
 * cannot work in any serverless deployment (read-only filesystem) and the
 * directory did not exist, so uploads failed in every environment.
 *
 * S3-compatible: set S3_ENDPOINT to point at Cloudflare R2, MinIO, etc.
 */
const S3_BUCKET = process.env.S3_BUCKET;
const S3_PUBLIC_URL = process.env.S3_PUBLIC_URL;

const s3 = new S3Client({
  region: process.env.AWS_REGION ?? "us-east-1",
  ...(process.env.S3_ENDPOINT
    ? { endpoint: process.env.S3_ENDPOINT, forcePathStyle: true }
    : {}),
});

export function isStorageConfigured(): boolean {
  return Boolean(S3_BUCKET && S3_PUBLIC_URL);
}

export async function uploadPublicObject(
  key: string,
  body: Buffer,
  contentType: string
): Promise<string> {
  if (!S3_BUCKET || !S3_PUBLIC_URL) {
    throw new Error(
      "Object storage is not configured — set S3_BUCKET and S3_PUBLIC_URL"
    );
  }

  await s3.send(
    new PutObjectCommand({
      Bucket: S3_BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: "public, max-age=31536000, immutable",
    })
  );

  return `${S3_PUBLIC_URL.replace(/\/$/, "")}/${key}`;
}
